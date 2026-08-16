use rusqlite::{Connection, Result};
use serde_json::Value;

pub fn get_webhook_events(conn: &Connection) -> Result<Vec<Value>> {
    let mut stmt = conn.prepare(
        "SELECT id, provider, event_type, customer_email, customer_name, amount_total, currency, signature_valid, raw_payload_json, received_at FROM webhook_events ORDER BY received_at DESC"
    )?;

    let rows = stmt.query_map([], |row| {
        let id: String = row.get(0)?;
        let provider: String = row.get(1)?;
        let event_type: String = row.get(2)?;
        let email: Option<String> = row.get(3)?;
        let name: Option<String> = row.get(4)?;
        let amount: f64 = row.get(5)?;
        let currency: String = row.get(6)?;
        let sig_valid: i64 = row.get(7)?;
        let raw_json: String = row.get(8)?;
        let received_at: String = row.get(9)?;

        Ok(serde_json::json!({
            "id": id,
            "provider": provider,
            "event_type": event_type,
            "customer_email": email,
            "customer_name": name,
            "amount": amount,
            "currency": currency,
            "signature_valid": sig_valid == 1,
            "raw_payload_json": raw_json,
            "received_at": received_at
        }))
    })?;

    let mut result = Vec::new();
    for r in rows {
        if let Ok(val) = r {
            result.push(val);
        }
    }
    Ok(result)
}
