# Fintech Neon — Stripe & PayPal Webhook Manager & License Server

<div align="center">

![Application ID](https://img.shields.io/badge/App%20ID-20-indigo?style=for-the-badge)
![Tauri v2](https://img.shields.io/badge/Tauri-v2.0-orange?style=for-the-badge&logo=tauri)
![Rust Engine](https://img.shields.io/badge/Rust-Ed25519%20License%20Signer-red?style=for-the-badge&logo=rust)
![React 19](https://img.shields.io/badge/React-19.0-blue?style=for-the-badge&logo=react)
![Fintech](https://img.shields.io/badge/Payments-Stripe%20%7C%20PayPal-635bff?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Production%20Ready-green?style=for-the-badge)

**Real-Time Inbound Payment Webhook Interceptor, HMAC-SHA256 Cryptographic Signature Verification, Offline Ed25519 Software License Generator, and Webhook Replay Sandbox.**

[Live Documentation](https://hsini.dev) • [Architecture Spec](./SPEC.md) • [Report Issue](https://github.com/hsinidev/50-exe-projects/issues)

</div>

---

## ⚡ Overview

**Fintech Neon (`20-stripe-paypal-webhook-manager`)** is a high-security fintech transaction terminal and offline software license key issuer engineered for Indie Hackers, SaaS Founders, and Desktop Software Developers. Powered by **Tauri v2**, an embedded **Rust Axum HTTP Listener on port `:8083`**, **HMAC-SHA256 signature verification**, **Ed25519 cryptographic key signing**, **SQLite WAL event storage**, and a **React 19 Fintech Neon Terminal**, it intercepts payment webhooks, prevents replay attacks, issues offline-verifiable license keys, and forwards events to local development environments.

---

## 🎨 Visual Identity: "Fintech Neon (Live Interceptor & License Vault)"

- **Cyber Matrix Black (`#050508`)**: High-security dark backdrop.
- **Dark Fintech Containers (`#0b0c13` / `#131422`)**: Elevated webhook cards, JSON viewers, and license vault slots.
- **Stripe Neon Violet (`#635bff`)**: Primary brand accents and action buttons.
- **PayPal Blue (`#0070ba`)**: Secondary payment provider badges.
- **Valid Signature Emerald (`#10b981`)**: Cryptographic signature verified indicator.
- **Failed Signature Rose (`#f43f5e`)**: Spoofed event alerts.
- **Glass Grid Border (`#202338`)**: Subtle 1px dividers.

---


---

## 📸 Application Showcase

![Fintech Neon — Stripe & PayPal Webhook Manager & License Server](./20.png)

---

## 🌟 Key Capabilities & Highlights

- 🛡️ **Cryptographic HMAC-SHA256 Signature Verification**: Instant verification of Stripe `v1` and PayPal signatures to reject spoofed webhooks.
- ⚡ **Local HTTP Listener (`:8083/webhook`)**: Armed and ready for incoming webhook payloads via direct LAN or Cloudflare Tunnels (`https://pay.hsini.dev`).
- 🔑 **1-Click Offline Ed25519 License Key Generator**: Issues tamper-proof license keys (`PRO-2026-XXXX-YYYY-HSINI`) that can be validated offline by desktop client binaries.
- 🔍 **Interactive Monospace JSON Payload Inspector**: Clean formatted payload tree with 1-click clipboard copy.
- 🔄 **Local Port Webhook Replay Sandbox**: Replay captured webhooks directly to local development URLs (e.g. `http://localhost:3000/api/webhook`) with latency measurement.
- 📊 **3-Format Cryptographic Exporters**: 1-click export to License Keys File (`.key`), Vault JSON Export (`.json`), and Public Key Certificate (`.pem`).
- 📦 **100% Offline Standalone Windows Executable**: Zero external server runtime requirement with embedded SQLite storage.

---

## 🏗️ Architecture & Pipeline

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

## 🗄️ Database Schema & Storage Protocol

| Table Name | Description | Key Indexes |
| :--- | :--- | :--- |
| `webhook_events` | Raw payload JSON, provider, event type, amount, and signature validation | `idx_events_type` |
| `issued_licenses` | Ed25519 signatures, customer emails, product tiers, and device limits | `idx_licenses_email` |
| `replay_targets` | Target endpoints for local webhook forwarding | Primary Key |

---

## 📦 Dual-Distribution Directory Structure

```
apps/20-stripe-paypal-webhook-manager/dist/
├── desktop/
│   └── 20-stripe-paypal-webhook-manager.exe     # Standalone Offline Windows Binary
└── web/
    ├── index.html                               # Production SPA entrypoint
    ├── profile.png                              # Developer Avatar Asset
    └── assets/                                  # Optimized JS/CSS bundles
```

---

## 🛠️ Getting Started

### 1. Run in Development Mode
```bash
# Start frontend dev server
pnpm dev

# Run native desktop app via Tauri
pnpm tauri dev
```

### 2. Build Standalone Offline Executable
```bash
pnpm tauri build --no-bundle
```

---

## 👨‍💻 Author & Lead Architect

**HSINI MOHAMED**  
*Lead Systems Architect & Full-Stack Developer*

- 🌐 **Master Portfolio**: [https://hsini.dev](https://hsini.dev)
- 🐙 **GitHub**: [@hsinidev](https://github.com/hsinidev)
- 💼 **LinkedIn**: [in/hsinidev](https://linkedin.com/in/hsinidev/)
- 🐦 **Twitter / X**: [@hsini_dev](https://twitter.com/hsini_dev)
- 📬 **Direct Contact**: [contact@hsini.dev](mailto:contact@hsini.dev)

---

## 📄 License
This project is licensed under the **MIT License**.
