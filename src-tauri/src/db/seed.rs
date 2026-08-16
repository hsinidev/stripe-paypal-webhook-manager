use rusqlite::{params, Connection, Result};

pub fn seed_initial_fintech(conn: &Connection) -> Result<()> {
    let count: i64 = conn.query_row("SELECT COUNT(*) FROM webhook_events", [], |row| row.get(0))?;
    if count == 0 {
        conn.execute(
            "INSERT INTO webhook_events (id, provider, event_type, customer_email, customer_name, amount_total, currency, signature_valid, raw_payload_json) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
            params![
                "evt_1P8s9918231",
                "stripe",
                "checkout.session.completed",
                "alex.dev@enterprise.io",
                "Alex Turner",
                199.00,
                "USD",
                1,
                "{\"id\":\"evt_1P8s9918231\",\"object\":\"event\",\"type\":\"checkout.session.completed\",\"data\":{\"object\":{\"amount_total\":19900,\"currency\":\"usd\",\"customer_details\":{\"email\":\"alex.dev@enterprise.io\",\"name\":\"Alex Turner\"}}}}"
            ],
        )?;

        conn.execute(
            "INSERT INTO webhook_events (id, provider, event_type, customer_email, customer_name, amount_total, currency, signature_valid, raw_payload_json) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
            params![
                "WH-88192-PAYPAL",
                "paypal",
                "PAYMENT.CAPTURE.COMPLETED",
                "sarah.miller@cloudops.com",
                "Sarah Miller",
                49.00,
                "USD",
                1,
                "{\"id\":\"WH-88192-PAYPAL\",\"event_type\":\"PAYMENT.CAPTURE.COMPLETED\",\"resource\":{\"amount\":{\"value\":\"49.00\",\"currency_code\":\"USD\"},\"payer\":{\"email_address\":\"sarah.miller@cloudops.com\"}}}"
            ],
        )?;

        conn.execute(
            "INSERT INTO issued_licenses (id, customer_email, product_tier, license_key, ed25519_signature, max_devices, status) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
            params![
                "LIC-UUID-01",
                "alex.dev@enterprise.io",
                "enterprise",
                "ENT-2026-X991-ZZ88-ABCD-HSINI",
                "ed25519:sig:99fe88ac213901bcda991244e8",
                5,
                "active"
            ],
        )?;
    }

    Ok(())
}
