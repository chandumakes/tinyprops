CREATE TABLE requests (id INTEGER PRIMARY KEY, wish TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX requests_created_at ON requests (created_at);
