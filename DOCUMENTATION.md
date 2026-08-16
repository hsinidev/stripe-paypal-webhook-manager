# Comprehensive User Guide & Technical Manual: Stripe & PayPal Webhook Manager (`Fintech Neon`)

Welcome to the comprehensive documentation manual for **Fintech Neon** (High-Performance Payment Webhook Ingestion, HMAC-SHA256 Cryptographic Signature Verification, Sub-Millisecond Event Replay, and Dead-Letter Queue Auditing Workstation).

---

## 1. Executive Overview & Problem Solved

Payment webhooks from Stripe, PayPal, and Adyen power subscription activations, refund processing, and invoice generation. Webhook failures—due to network timeouts, database deadlocks, or unverified signatures—cause silent revenue leaks and customer service disputes.

**Fintech Neon** guarantees payment webhook reliability with:
1. **Embedded Ingestion Gateway**: High-throughput HTTP listener capturing thousands of payment events per second.
2. **Cryptographic HMAC-SHA256 Signature Verification**: Validates Stripe `Stripe-Signature` and PayPal webhook signatures to prevent spoofing attacks.
3. **Dead-Letter Queue (DLQ) & Exponential Backoff Replay**: Captures failed webhook dispatches and enables safe, idempotency-key-protected replay.
4. **Interactive Financial Event Timeline**: Real-time visualization of subscription lifecycle transitions (`customer.subscription.created`, `invoice.payment_succeeded`, `charge.refunded`).

---

## 2. System Architecture & Processing Pipeline

```mermaid
graph TD
    A["Payment Gateways (Stripe / PayPal / Adyen)"] -->|POST Webhook Event| B["Embedded Axum Webhook Gateway"]
    B --> C["HMAC-SHA256 Signature Validator"]
    C -->|Valid| D["Idempotency Checker & Event Storage (SQLite WAL)"]
    C -->|Invalid| E["Security Warning & Audit Log"]
    D --> F{"Target API Healthy?"}
    F -->|Yes| G["Downstream Application Dispatch"]
    F -->|No / 500 Error| H["Dead-Letter Queue (DLQ) & Retry Scheduler"]
    H -->|Manual / Auto Replay| G
```

---

## 3. Tri-Zone UI Command Center Breakdown

```
+------------------------------------------------------------------------------------------------+
|  FINTECH NEON v2.0  [🟢 Gateway: Listening on :9090] [💳 Events Today: 1,480] [⚠️ DLQ: 2]     |
+----------------------+---------------------------------------+---------------------------------+
|  ZONE 1: EVENT STREAM|  ZONE 2: WEBHOOK PAYLOAD & DIFF       |  ZONE 3: REPLAY & AUDIT CONTROLS|
|                      |                                       |                                 |
|  💳 [Live Events]    |  Event: `invoice.payment_succeeded`   |  [Cryptographic Verification]   |
|  • evt_10928 (Stripe)|  ID: evt_3N92kL2eZvKYlo2C             |  • Status: ✅ HMAC-SHA256 Valid |
|    `charge.succeeded`|  Amount: $120.00 USD                   |  • Timestamp: 2026-08-16 14:02  |
|  • evt_10925 (PayPal)|  Customer: cus_Q88912 (Alex M.)       |                                 |
|    `PAYMENT.COMPLETED|                                       |  [Dead-Letter Queue Actions]    |
|  • evt_10920 (Stripe)|  Payload JSON:                        |  • Target: http://localhost:3000|
|    [🔴 DLQ: 502 Bad] |  ```json                              |  • Retries: 3 / 5               |
|                      |  { "object": "event", ... }           |                                 |
|  [ Filter DLQ Only ] |  ```                                  |  [⚡ 1-Click Safe Replay]       |
|  [ Filter By Gateway]|  [ Copy Raw JSON ] [ Inspect Headers ]|  [ Mark as Resolved ]          |
+----------------------+---------------------------------------+---------------------------------+
```

---

## 4. Database Schema & Data Models

```sql
CREATE TABLE IF NOT EXISTS payment_webhooks (
    id TEXT PRIMARY KEY,
    gateway TEXT NOT NULL, -- 'stripe', 'paypal', 'adyen'
    event_id TEXT NOT NULL UNIQUE,
    event_type TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    signature_header TEXT NOT NULL,
    is_signature_valid BOOLEAN NOT NULL,
    dispatch_status TEXT NOT NULL DEFAULT 'received', -- 'received', 'dispatched', 'failed_dlq'
    retry_count INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_webhooks_type ON payment_webhooks(event_type);
CREATE INDEX IF NOT EXISTS idx_webhooks_status ON payment_webhooks(dispatch_status);
```

---

## 5. Tauri Native IPC Command API

| Command | Request Payload | Return Type |
| :--- | :--- | :--- |
| `get_webhook_events` | `{ filter_status: String }` | `Vec<PaymentWebhook>` |
| `replay_failed_webhook` | `{ event_id: String }` | `ReplayResult` |
| `verify_custom_signature`| `{ payload: String, signature: String, secret: String }` | `bool` |
| `export_financial_audit`| `{ start_date: String, end_date: String }` | `String` |
