const ROOM_TTL = 60 * 60 * 1000;
const LIVE_WINDOW = 12_000;
const HEARTBEAT_WRITE_INTERVAL = 2_300;
const MAILBOX_TTL = 45_000;
const MAX_QUEUE = 24;
const PUBLIC_KEY = /^[A-Za-z0-9+/]{43}=$/;
const CODE = /^\d{6}$/;
const SIGNAL_TYPES = new Set(['offer', 'answer', 'candidate', 'retry', 'fallback', 'box']);
const unavailable = () => ({ error: '座位已失效，请重新入场。' });
const isLive = (person, now) => person && now - person.last < LIVE_WINDOW;
const random = bytes => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), byte => byte.toString(16).padStart(2, '0')).join('');

function newPlayer(request, now) {
  return {
    token: random(24), gen: random(24), pk: request.pk, rtc: request.rtc === true,
    name: (typeof request.name === 'string' ? request.name.trim().slice(0, 12) : '') || '同学',
    ready: false, last: now, rev: -1,
  };
}

function updateRoom(room, request, now, sharePath) {
  if (request.op === 'join') {
    if (room.started) return { data: { error: '已开演，请用原来的浏览器回到座位。' } };
    const id = room.people.findIndex((person, i) => !person || (i !== room.host && now - person.last > 60_000));
    if (id === -1) return { data: { error: '六个座位都有人了。' } };
    room.people[id] = newPlayer(request, now);
    return { changed: true, data: { code: request.code, id, token: room.people[id].token } };
  }

  const me = Number.isInteger(request.id) && room.people[request.id];
  if (!me || me.token !== request.token) return { data: unavailable() };
  let changed = false;
  if (now - me.last >= HEARTBEAT_WRITE_INTERVAL || request.op !== 'poll') {
    me.last = now;
    changed = true;
  }
  if (request.op === 'resume') {
    me.pk = request.pk;
    me.rtc = request.rtc === true;
    me.gen = random(24);
    if (request.id !== room.host) me.rev = -1;
  }
  if (request.op === 'leave' && !room.started) {
    if (request.id === room.host) return { remove: true, data: { ok: true } };
    room.people[request.id] = null;
    return { changed: true, data: { ok: true } };
  }
  if (request.op === 'ready' && !room.started) me.ready = request.ready === true;
  if (request.op === 'start' && request.id === room.host && !room.started &&
      room.people.every(person => isLive(person, now) && person.ready)) room.started = true;

  if (Number.isInteger(request.rev) && request.rev > me.rev && request.epoch === room.epoch) {
    me.rev = request.rev;
    changed = true;
  }
  const handoff = request.id === room.host && ['transfer', 'recover'].includes(request.op);
  if (room.started && (handoff || !isLive(room.people[room.host], now))) {
    const oldHostRevision = room.people[room.host].rev;
    let next = -1;
    for (let i = 0; i < room.people.length; i++) {
      const candidate = room.people[i];
      if (i !== room.host && isLive(candidate, now) && candidate.rev >= 0 &&
          candidate.rev >= oldHostRevision && (next < 0 || candidate.rev > room.people[next].rev)) next = i;
    }
    if (next >= 0) {
      room.host = next;
      room.epoch++;
      for (const person of room.people) if (person) person.rev = -1;
      changed = true;
    }
  }
  return { changed, data: {
    quick: room.quick, host: room.host, epoch: room.epoch, started: room.started,
    people: room.people.map(person => person && {
      name: person.name, pk: person.pk, rtc: person.rtc, ready: person.ready,
      live: !!isLive(person, now), gen: person.gen, rev: person.rev,
    }),
    signals: [], ice: [], sharePath,
  } };
}

async function signal(database, room, request, now) {
  const sender = Number.isInteger(request.id) && room.people[request.id];
  if (!sender || sender.token !== request.token) return { data: unavailable() };
  const recipient = Number.isInteger(request.to) && room.people[request.to];
  if (request.to === request.id || !recipient || recipient.gen !== request.gen ||
      !SIGNAL_TYPES.has(request.kind)) return { data: { ok: false } };
  const packet = JSON.stringify({ from: request.id, gen: sender.gen, kind: request.kind, value: request.value });
  const inserted = await database.prepare(
    'INSERT INTO room_messages (code, recipient, expires, packet) SELECT ?, ?, ?, ? ' +
    'WHERE (SELECT COUNT(*) FROM room_messages WHERE code = ? AND recipient = ? AND expires > ?) < ?'
  ).bind(request.code, recipient.gen, now + MAILBOX_TTL, packet,
    request.code, recipient.gen, now, MAX_QUEUE).run();
  return inserted.meta.changes ? { data: { ok: true } } : { busy: true };
}

async function receive(database, room, request, next, now) {
  if (!next.data.people) return next;
  const recipient = room.people[request.id].gen;
  const { results } = await database.prepare(
    'SELECT id, packet FROM room_messages WHERE code = ? AND recipient = ? AND expires > ? ORDER BY id LIMIT 8'
  ).bind(request.code, recipient, now).all();
  if (!results.length) return next;
  const parameters = results.map(() => '?').join(', ');
  const claimed = await database.prepare(
    'DELETE FROM room_messages WHERE id IN (' + parameters + ') RETURNING id, packet'
  ).bind(...results.map(row => row.id)).all();
  next.data.signals = claimed.results.sort((a, b) => a.id - b.id).map(row => JSON.parse(row.packet));
  return next;
}

export async function roomApi(database, request, sharePath) {
  if (!request || !PUBLIC_KEY.test(request.pk)) return { data: { error: '设备密钥无效。' } };
  if (!['create','join','poll','ready','resume','leave','start','signal','transfer','recover'].includes(request.op))
    return { data: { error: '未知房间操作。' } };
  if (request.op === 'create') {
    const now = Date.now();
    await database.prepare('DELETE FROM rooms WHERE expires <= ?').bind(now).run();
    await database.prepare('DELETE FROM room_messages WHERE expires <= ?').bind(now).run();
    const player = newPlayer(request, now);
    const room = { people: [player, null, null, null, null, null], quick: request.quick === true, host: 0, epoch: 1, started: false };
    for (let attempt = 0; attempt < 12; attempt++) {
      const code = String(100_000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900_000);
      const inserted = await database.prepare('INSERT OR IGNORE INTO rooms (code, state, expires) VALUES (?, ?, ?)')
        .bind(code, JSON.stringify(room), now + ROOM_TTL).run();
      if (inserted.meta.changes) return { data: { code, id: 0, token: player.token } };
    }
    return { busy: true };
  }
  if (!CODE.test(request.code)) return { data: request.op === 'join' ? { error: '请输入六位房间码。' } : unavailable() };
  for (let attempt = 0; attempt < 14; attempt++) {
    const now = Date.now();
    const row = await database.prepare('SELECT version, state FROM rooms WHERE code = ? AND expires > ?')
      .bind(request.code, now).first();
    if (!row) return { data: request.op === 'join' ? { error: '房间不存在或已结束。' } : unavailable() };
    const room = JSON.parse(row.state);
    if (request.op === 'signal') return signal(database, room, request, now);
    const next = updateRoom(room, request, now, sharePath);
    if (!next.changed && !next.remove) return receive(database, room, request, next, now);
    const written = next.remove
      ? await database.prepare('DELETE FROM rooms WHERE code = ? AND version = ?').bind(request.code, row.version).run()
      : await database.prepare('UPDATE rooms SET state = ?, expires = ?, version = version + 1 WHERE code = ? AND version = ?')
        .bind(JSON.stringify(room), now + ROOM_TTL, request.code, row.version).run();
    if (written.meta.changes) return receive(database, room, request, next, now);
  }
  return { busy: true };
}
