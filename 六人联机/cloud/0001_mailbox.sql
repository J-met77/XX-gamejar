CREATE TABLE IF NOT EXISTS room_messages (
  id INTEGER PRIMARY KEY,
  code TEXT NOT NULL,
  recipient TEXT NOT NULL,
  expires INTEGER NOT NULL,
  packet TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS room_messages_recipient ON room_messages (code, recipient, id);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS room_messages_expiration ON room_messages (expires);
