pub const CREATE_SCHEMA_SQL: &str = r#"
PRAGMA journal_mode = WAL;
PRAGMA synchronous = NORMAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS webhook_events (
    id TEXT PRIMARY KEY,
    provider TEXT CHECK(provider IN ('stripe', 'paypal', 'custom')) NOT NULL,
    event_type TEXT NOT NULL,
    customer_email TEXT,
    customer_name TEXT,
    amount_total REAL DEFAULT 0.0,
    currency TEXT DEFAULT 'USD',
    signature_valid INTEGER NOT NULL,
    raw_payload_json TEXT NOT NULL,
    received_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS issued_licenses (
    id TEXT PRIMARY KEY,
    event_id TEXT REFERENCES webhook_events(id) ON DELETE SET NULL,
    customer_email TEXT NOT NULL,
    product_tier TEXT CHECK(product_tier IN ('starter', 'pro', 'enterprise', 'lifetime')) NOT NULL,
    license_key TEXT NOT NULL UNIQUE,
    ed25519_signature TEXT NOT NULL,
    max_devices INTEGER DEFAULT 3,
    expires_at DATETIME,
    status TEXT CHECK(status IN ('active', 'revoked', 'expired')) DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS replay_targets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    target_name TEXT NOT NULL,
    target_url TEXT NOT NULL,
    forward_headers INTEGER DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_events_type ON webhook_events(event_type, received_at DESC);
CREATE INDEX IF NOT EXISTS idx_licenses_email ON issued_licenses(customer_email);
"#;
