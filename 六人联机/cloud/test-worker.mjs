import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';

const assetDir = process.argv[2];
const { default: worker } = await import(pathToFileURL(assetDir + '/dist/server/index.js'));
const sqlite = new DatabaseSync(':memory:');
sqlite.exec(readFileSync(new URL('0000_rooms.sql', import.meta.url), 'utf8'));
sqlite.exec(readFileSync(new URL('0001_mailbox.sql', import.meta.url), 'utf8'));
const env = {
  JG_SHARE_TOKEN: 'a'.repeat(48),
  DB: {
    prepare(sql) {
      return { bind(...args) {
        return {
          first: async () => sqlite.prepare(sql).get(...args),
          run: async () => ({ meta: sqlite.prepare(sql).run(...args) }),
          all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
        };
      } };
    },
  },
};
const base = 'https://example.test';
const invite = '/play/' + env.JG_SHARE_TOKEN;
const entry = await worker.fetch(new Request(base + invite + '?room=123456'), env);
assert.equal(entry.status, 303);
assert.equal(entry.headers.get('Location'), '/?room=123456');
const cookie = entry.headers.get('Set-Cookie').split(';')[0];
assert.equal((await worker.fetch(new Request(base + '/story.js'), env)).status, 404);
assert.equal((await worker.fetch(new Request(base + '/story.js', { headers: { cookie } }), env)).status, 200);
const launch = await worker.fetch(new Request(base + '/app'), env);
assert.match(await launch.text(), /粘贴朋友发来的完整邀请/);
assert.equal((await worker.fetch(new Request(base + '/app', { headers: { cookie } }), env)).headers.get('Location'), '/');
const manifest = await (await worker.fetch(new Request(base + '/app.webmanifest'), env)).json();
assert.equal(manifest.start_url, '/app');
assert.equal(manifest.display, 'standalone');
for (const icon of manifest.icons) {
  assert.equal((await worker.fetch(new Request(base + icon.src), env)).headers.get('Content-Type'), 'image/png');
}

async function api(op, data = {}, cookieValue = cookie) {
  const result = await worker.fetch(new Request(base + '/api', {
    method: 'POST',
    headers: { cookie: cookieValue, 'Content-Type': 'application/json', 'Sec-Fetch-Site': 'same-origin' },
    body: JSON.stringify({ ...data, op, pk: 'A'.repeat(43) + '=', rtc: true }),
  }), env);
  assert.equal(result.status, 200);
  return result.json();
}
const created = await api('create');
const guests = await Promise.all(Array.from({ length: 5 }, (_, i) => api('join', { code: created.code, name: '同学' + i })));
assert.equal(new Set(guests.map(guest => guest.id)).size, 5);
assert.ok((await api('join', { code: created.code })).error);
const all = [created, ...guests];
await Promise.all(all.map(seat => api('ready', { ...seat, ready: true })));
let current = await api('start', created);
assert.equal(current.host, created.id);
assert.equal(current.started, true);
assert.equal(current.sharePath, invite);
assert.equal(current.people.length, 6);
assert.ok(current.people.every(person => !person.token));
const receiver = guests[0];
const receivedLink = current.people[receiver.id];
assert.deepEqual(await api('signal', { ...created, to: receiver.id, kind: 'box', value: ['test envelope'], gen: receivedLink.gen }), { ok: true });
assert.equal((await api('poll', guests[1])).signals.length, 0);
assert.deepEqual((await api('poll', receiver)).signals.map(message => message.value), [['test envelope']]);
await api('poll', { ...receiver, rev: 2, epoch: 1 });
await api('poll', { ...created, rev: 2, epoch: 1 });
current = await api('transfer', created);
assert.equal(current.host, receiver.id);
assert.equal(current.epoch, 2);
assert.equal((await api('poll', created)).host, receiver.id);
console.log('PASS cloud invite gate, SQLite room state, six concurrent seats, encrypted relay routing and host transfer');
