# Stripe & PayPal Webhook Manager & License Server (`20-stripe-paypal-webhook-manager`)

**Application ID**: `20`  
**Domain**: Fintech Engineering, Webhook Debugging & Offline Ed25519 Software License Issuance  
**Architecture**: Tauri v2 (Rust Backend + Native Windows WebView2) + React 19 (TypeScript + Tailwind CSS)

---

## 🎨 1. Unique Visual Identity & Design System

### Theme: "Fintech Neon (Live Interceptor & License Vault)"
Designed to feel like a high-security fintech transaction terminal, pairing vibrant Stripe violet with PayPal blue accents, cyber dark glass panels, formatted JSON payload viewers, and cryptographic license generation tools.

- **Primary Color Palette**:
  - `bg-base`: `#050508` (Cyber Matrix Black)
  - `surface-terminal`: `#0b0c13` (Dark Fintech Canvas)
  - `surface-card`: `#131422` (Elevated Webhook Inspector Card)
  - `accent-stripe`: `#635bff` (Stripe Neon Violet)
  - `accent-paypal`: `#0070ba` (PayPal Classic Blue)
  - `accent-emerald`: `#10b981` (Valid Signature & Verified Payment Green)
  - `accent-rose`: `#f43f5e` (Signature Verification Failed Red)
  - `border-fintech`: `#202338` (Subtle 1px Glass Grid Line)
  - `text-primary`: `#f8fafc` (Pure White)
  - `text-secondary`: `#94a3b8` (Muted Steel)

- **Typography & Font System**:
  - Primary UI Font: `Plus Jakarta Sans`, `Inter`, sans-serif
  - Monospace Crypto Font: `JetBrains Mono` (for Ed25519 public keys, `stripe-signature` headers, and formatted JSON payloads)
  - License Key Format: `PRO-2026-XXXX-YYYY-ZZZZ-SIGN` with distinctive monospaced character blocks

- **Window Layout & Structure (Live Webhook Terminal & License Station)**:
  - **Zone 1 (Top Gateway & Tunnel Bar - 72px fixed)**:
    - Webhook Gateway Status: `● Local Listener Armed (:8083)` & `● Cloudflare Tunnel Active (https://pay.antigravity.dev)`.
    - Real-Time Revenue Telemetry: Gross Volume Today (`$4,890.00`), Licenses Issued (`24`), Failed Signatures (`0`), Active Subscriptions (`142`).
  - **Zone 2 (Left Live Inbound Event Stream - 440px fixed)**:
    - Real-time event feed: Event Type pill (`checkout.session.completed`, `customer.subscription.deleted`, `PAYMENT.CAPTURE.COMPLETED`), Customer Email, Amount, and Signature Validity badge (`✓ VERIFIED`).
  - **Zone 3 (Right JSON Inspector & License Issuance Studio - Fluid Flex-1)**:
    - Interactive JSON Inspector: Formatted payload tree with search and 1-click `Copy Header / Payload`.
    - Cryptographic License Generator:
      - 1-Click Offline Ed25519 License Key Issuer (incorporating buyer email, machine ID, and expiration date).
      - Webhook Replay Studio: 1-click `Replay Event to Local Port` to test downstream development apps.

---

## 💼 2. Business Problem & Solution Architecture

### Business Problem
Testing payment webhooks from Stripe and PayPal during desktop/SaaS app development requires setting up complex ngrok tunnels, manual signature verification code, and debugging cryptic JSON payloads. Desktop software developers also lack an automated, offline cryptographic license key generator that ties payments to software unlocks.

### Operational Solution
A native desktop fintech hub that hosts a local HTTP listener on port `8083`, cryptographically verifies Stripe `v1` and PayPal `v1` webhook signatures in Rust, generates offline-verifiable Ed25519 license keys, stores customer purchase history in SQLite, and provides an instant webhook replay sandbox.

```mermaid
graph LR
    A["Stripe / PayPal Cloud Webhook"] -->|"HTTPS POST"| B["Tauri Rust Axum Listener (:8083)"]
    B -->|"Verify HMAC-SHA256 Signature"| C{"Valid Signature?"}
    C -->|"Yes (Verified)"| D["Extract Customer & Amount"]
    C -->|"No"| E["Flag as Spoofed / Reject"]
    D --> F["Rust Ed25519 Key Signer"]
    F -->|"Generate Signed License Key"| G["Local SQLite License Vault"]
    G -->|"Send License Email to Customer"| H["Transactional SMTP Dispatcher"]
    G -->|"Live Stream Event"| I["React 19 Fintech Neon Terminal"]
```

---

## 🗄️ 3. Embedded Database Schema (`rusqlite`)

```sql
-- Local Embedded Database Schema: fintech_webhooks.db
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS webhook_events (
    id TEXT PRIMARY KEY,                       -- e.g. "evt_1P8s991823"
    provider TEXT CHECK(provider IN ('stripe', 'paypal', 'custom')) NOT NULL,
    event_type TEXT NOT NULL,                  -- e.g. "checkout.session.completed"
    customer_email TEXT,
    customer_name TEXT,
    amount_total REAL DEFAULT 0.0,
    currency TEXT DEFAULT 'USD',
    signature_valid INTEGER NOT NULL,          -- 1 = verified, 0 = failed
    raw_payload_json TEXT NOT NULL,
    received_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS issued_licenses (
    id TEXT PRIMARY KEY,                       -- UUID v4
    event_id TEXT REFERENCES webhook_events(id) ON DELETE SET NULL,
    customer_email TEXT NOT NULL,
    product_tier TEXT CHECK(product_tier IN ('starter', 'pro', 'enterprise', 'lifetime')) NOT NULL,
    license_key TEXT NOT NULL UNIQUE,          -- "PRO-2026-X991-ZZ88-ABCD"
    ed25519_signature TEXT NOT NULL,           -- Cryptographic signature string
    max_devices INTEGER DEFAULT 3,
    expires_at DATETIME,                       -- NULL for lifetime licenses
    status TEXT CHECK(status IN ('active', 'revoked', 'expired')) DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS replay_targets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    target_name TEXT NOT NULL,
    target_url TEXT NOT NULL,                  -- e.g. "http://localhost:3000/api/webhook"
    forward_headers INTEGER DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_events_type ON webhook_events(event_type, received_at DESC);
CREATE INDEX IF NOT EXISTS idx_licenses_email ON issued_licenses(customer_email);
```

---

## 🔌 4. Tauri v2 IPC Command Interface

### Rust Backend Commands (`src-tauri/src/commands.rs`)
```rust
use serde::{Deserialize, Serialize};
use tauri::command;

#[derive(Debug, Serialize, Deserialize)]
pub struct WebhookEventDTO {
    pub id: String,
    pub provider: String,
    pub event_type: String,
    pub customer_email: Option<String>,
    pub amount: f64,
    pub currency: String,
    pub signature_valid: bool,
    pub received_at: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct LicenseIssueRequest {
    pub customer_email: String,
    pub product_tier: String,
    pub max_devices: u32,
    pub valid_days: Option<u32>,
}

#[command]
pub async fn get_recent_webhooks() -> Result<Vec<WebhookEventDTO>, String> {
    // Queries local SQLite returning sorted list of recent events
    Ok(vec![])
}

#[command]
pub async fn issue_ed25519_license(req: LicenseIssueRequest) -> Result<String, String> {
    // Signs buyer payload with local Ed25519 private key and returns formatted license string
    Ok("AUTH-2026-X991-ZZ88-ABCD".into())
}

#[command]
pub async fn replay_webhook_to_endpoint(event_id: String, target_url: String) -> Result<u16, String> {
    // Re-sends original payload to target URL with original headers
    Ok(200)
}
```

### TypeScript Client Bridge (`src/types/ipc.ts`)
```typescript
export interface WebhookEvent {
  id: string;
  provider: 'stripe' | 'paypal' | 'custom';
  event_type: string;
  customer_email: string | null;
  amount: number;
  currency: string;
  signature_valid: boolean;
  received_at: string;
}

export interface IssuedLicense {
  id: string;
  customer_email: string;
  product_tier: 'starter' | 'pro' | 'enterprise' | 'lifetime';
  license_key: string;
  ed25519_signature: string;
  max_devices: number;
  expires_at: string | null;
  status: 'active' | 'revoked' | 'expired';
}
```

---

## 🌐 5. External APIs, Payment Protocols & Crypto Sockets

| Protocol / Engine | Rust Implementation | Security Details |
| :--- | :--- | :--- |
| **Stripe Signature Verifier** | `ring::hmac` SHA-256 | Validates `stripe-signature` timestamp and payload hash |
| **PayPal Signature Verifier** | `ring::signature` RSA-SHA256 | Validates PayPal cert URL and CRC32 payload hash |
| **Ed25519 Key Signer** | `ed25519-dalek` | High-speed, offline asymmetric cryptographic license signing |
| **Local Inbound Server** | `axum` on Port `8083` | Direct localhost webhook receiver with SSE live streaming |

---

## 📚 6. Documentation, GitHub References & Realistic Mock Data

### Official Documentation
- [Stripe Webhooks Signature Verification](https://stripe.com/docs/webhooks/signatures) - *Constructing and verifying events*
- [PayPal Webhook Verification Guide](https://developer.paypal.com/docs/api/webhooks/v1/) - *Validating PayPal events*
- [Ed25519 Dalek Rust Crate](https://docs.rs/ed25519-dalek/latest/ed25519_dalek/) - *Fast signature creation and verification*

### Reference GitHub Repositories
- [stripe/stripe-node](https://github.com/stripe/stripe-node) - *Stripe official webhook handlers*
- [dalek-cryptography/ed25519-dalek](https://github.com/dalek-cryptography/ed25519-dalek) - *Rust Ed25519 signing library*

### Realistic Stripe Checkout Completed Mock Payload (`test_data/stripe_event.json`)
```json
{
  "id": "evt_1P8s991823901a",
  "object": "event",
  "api_version": "2024-06-20",
  "type": "checkout.session.completed",
  "data": {
    "object": {
      "id": "cs_test_a1b2c3d4",
      "customer_details": {
        "email": "buyer@startup.io",
        "name": "Sarah Connor"
      },
      "amount_total": 4900,
      "currency": "usd",
      "payment_status": "paid",
      "client_reference_id": "cust_09182"
    }
  },
  "signature_verification": {
    "valid": true,
    "scheme": "v1",
    "timestamp": 1723725600
  },
  "issued_license": {
    "license_key": "PRO-2026-X991-ZZ88-ABCD",
    "tier": "pro",
    "status": "active"
  }
}
```

---

## 🚀 7. Core Features Checklist & Step-by-Step Milestones

- [ ] **Phase 1: Embedded Axum Webhook Receiver in Rust**:
  - Build HTTP server listening on port `8083` with real-time Server-Sent Events (SSE) streaming to UI.
  - Implement strict cryptographic HMAC-SHA256 signature verification for Stripe and PayPal.
- [ ] **Phase 2: Offline Ed25519 Cryptographic License Generator**:
  - Generate and manage private/public keypairs securely in Windows DPAPI storage.
  - Sign license payloads with customer metadata for instant, offline verification in client apps.
- [ ] **Phase 3: Fintech Neon React 19 Frontend**:
  - Build cyber-dark event terminal with JSON syntax highlighting and real-time incoming event animations.
  - Create visual license issuance station with 1-click copy and customer email triggers.
- [ ] **Phase 4: Webhook Replay & Forwarding Studio**:
  - Allow developers to replay any historical webhook to custom endpoints (e.g. `localhost:3000`) with identical headers.
- [ ] **Phase 5: Automated Customer License Dispatcher**:
  - Send automated purchase confirmation emails containing generated license keys via SMTP.
- [ ] **Phase 6: Revenue Analytics & Audit Log**:
  - Display gross revenue velocity charts and subscription churn tracking.
  - Export transaction and license ledgers to CSV.

---

- [ ] **Phase 7: Universal AI Assistant & Hybrid Model Selector (Gemini / ChatGPT / Local Ollama)**:
  - Add in-app API key configuration drawer with secure local encrypted storage for Google Gemini (`GEMINI_API_KEY`) and OpenAI ChatGPT (`OPENAI_API_KEY`).
  - Provide zero-token offline local Ollama integration (`http://localhost:11434` e.g. `llama3.2`, `deepseek-r1`, `mistral`) for privacy-sensitive users without API keys.
  - Implement interactive AI copilot assistant panel providing domain-specific intelligence and automated suggestions.
- [ ] **Phase 8: Dual-Distribution Packaging (`web-dist` & `desktop-dist`)**:
  - Compile optimized `web-dist/` production bundle ready for VPS domain hosting behind Nginx / Cloudflare.
  - Package standalone portable `desktop-dist/windows/*.exe` single-file executable for instant distribution to clients with zero installer friction.
  - Generate `desktop-dist/macos/*.dmg` universal binary bundle for macOS users.

---

## 🛡️ 8. Performance Budget & Validation Protocol
- **Verification Speed**: Webhook signature verification in `< 1.2 ms` in Rust.
- **Memory Footprint**: `< 44 MB` RAM idling in background with active listener.
- **Offline Guarantee**: 100% of Ed25519 license keys verifiable offline without calling home servers.

---

## 🧠 9. Universal AI Engine & Hybrid Model Fallback Matrix

This application incorporates an in-app Multi-Model AI Engine allowing users to choose their preferred provider or run completely offline without an API key:

### 1. Supported AI Providers & Models
- **Google Gemini**:
  - Models: `gemini-1.5-flash` (Default ultra-fast), `gemini-1.5-pro` (Deep reasoning).
  - Auth: In-app API key input box (`AI Settings > Gemini API Key`) stored securely via local platform encryption.
- **OpenAI ChatGPT**:
  - Models: `gpt-4o-mini` (Cost-effective fast reasoning), `gpt-4o` (Flagship multimodal).
  - Auth: In-app API key input box (`AI Settings > OpenAI API Key`).
- **Local Ollama (100% Offline & Private)**:
  - Models: `llama3.2`, `deepseek-r1`, `mistral`, `qwen2.5`.
  - Endpoint: Configurable local URL (Default: `http://localhost:11434`).
  - Ideal for: Enterprise air-gapped security, zero-token cost, and private local data processing.

### 2. In-App AI Assistant & Settings Drawer
- **Model Selector Dropdown**: Switch between Gemini, OpenAI, and Ollama with 1 click.
- **Connection Health Check**: Live latency ping button testing the active API key or Ollama socket.
- **Domain AI Copilot Drawer**: Interactive side panel providing real-time recommendations, syntax checks, and automated task execution.

---

## 📦 10. Dual-Distribution Build & Packaging Protocol

To support both cloud VPS deployments and zero-install desktop distribution, the build pipeline outputs two distinct distribution artifacts:

### 1. Web Distribution (`dist/web-dist/`)
- **Target**: Cloud VPS / Dedicated Server / Shared Hosting via Custom Domain.
- **Artifacts**: Minified SPA production bundle (`index.html`, optimized JS/CSS chunks, static assets) + pre-configured `nginx-vps.conf` reverse proxy template.
- **Build Command**: `pnpm run build:web-dist`
- **Deployment**: Upload `dist/web-dist/20-stripe-paypal-webhook-manager/` to `/var/www/html/` or configure Nginx/Caddy with SSL.

### 2. Desktop Distribution (`dist/desktop-dist/`)
- **Target**: Standalone desktop executables for Windows and macOS users.
- **Artifacts**:
  - **Windows**: Single portable GUI executable (`20-stripe-paypal-webhook-manager.exe`) with embedded SQLite, native WebView2 bindings, and zero installer prerequisites.
  - **macOS**: Universal `.dmg` and `.app` bundles compatible with Apple Silicon (M1/M2/M3/M4) and Intel processors.
- **Build Command**: `pnpm run build:desktop-dist`
- **Distribution**: Share the single `.exe` or `.dmg` file directly with end-users for immediate double-click execution.
