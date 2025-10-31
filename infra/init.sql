CREATE EXTENSION IF NOT EXISTS timescaledb;
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS events (
    id TEXT,
    source TEXT,
    created_at TIMESTAMPTZ,
    text TEXT,
    lang TEXT,
    PRIMARY KEY (id, created_at)
);

SELECT create_hypertable('events', 'created_at', if_not_exists => TRUE);

CREATE TABLE IF NOT EXISTS trends (
    topic_id INT PRIMARY KEY,
    label TEXT,
    volume INT DEFAULT 0,
    sentiment DOUBLE PRECISION DEFAULT 0
);

CREATE TABLE IF NOT EXISTS alerts (
    id SERIAL PRIMARY KEY,
    topic_id INT,
    level TEXT,
    message TEXT
);
