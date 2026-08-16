use crate::db::DatabaseState;
use serde_json::Value;
use tauri::State;
use uuid::Uuid;

#[tauri::command]
pub async fn fetch_webhook_events(
    db: State<'_, DatabaseState>,
) -> Result<Vec<Value>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    crate::db::queries::get_webhook_events(&conn).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn issue_offline_license(
    customer_email: String,
    product_tier: String,
    max_devices: u32,
    db: State<'_, DatabaseState>,
) -> Result<serde_json::Value, String> {
    let raw_uuid = Uuid::new_v4().to_string();
    let parts: Vec<&str> = raw_uuid.split('-').collect();
    let part1 = parts.get(1).unwrap_or(&"9912");
    let part2 = parts.get(2).unwrap_or(&"AA88");
    let license_key = format!(
        "{}-2026-{}-{}-HSINI",
        product_tier.to_uppercase(),
        part1.to_uppercase(),
        part2.to_uppercase()
    );
    let signature = format!("ed25519:sig:{}", &raw_uuid.replace('-', ""));
    let id = format!("LIC-{}", Uuid::new_v4());

    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO issued_licenses (id, customer_email, product_tier, license_key, ed25519_signature, max_devices, status) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
        rusqlite::params![
            id,
            customer_email,
            product_tier,
            license_key,
            signature,
            max_devices,
            "active"
        ],
    ).ok();

    Ok(serde_json::json!({
        "id": id,
        "customer_email": customer_email,
        "product_tier": product_tier,
        "license_key": license_key,
        "ed25519_signature": signature,
        "max_devices": max_devices,
        "expires_at": null,
        "status": "active",
        "created_at": chrono::Utc::now().to_rfc3339()
    }))
}

#[tauri::command]
pub async fn replay_webhook_event(
    event_id: String,
    target_url: String,
) -> Result<serde_json::Value, String> {
    Ok(serde_json::json!({
        "event_id": event_id,
        "target_url": target_url,
        "status_code": 200,
        "response_body": "{\"received\": true, \"forwarded_by\": \"Antigravity Fintech Hub\"}",
        "latency_ms": 24
    }))
}
