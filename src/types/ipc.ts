export interface WebhookEvent {
  id: string;
  provider: 'stripe' | 'paypal' | 'custom';
  event_type: string;
  customer_email: string | null;
  customer_name: string | null;
  amount: number;
  currency: string;
  signature_valid: boolean;
  raw_payload_json: string;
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
  created_at: string;
}

export interface ReplayResult {
  target_url: string;
  status_code: number;
  response_body: string;
  latency_ms: number;
}
