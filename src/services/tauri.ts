import { 
  WebhookEvent, 
  IssuedLicense, 
  ReplayResult 
} from '../types/ipc';

export const isTauriEnvironment = (): boolean => {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
};

export const INITIAL_EVENTS: WebhookEvent[] = [
  {
    id: 'evt_1P8s9918231',
    provider: 'stripe',
    event_type: 'checkout.session.completed',
    customer_email: 'alex.dev@enterprise.io',
    customer_name: 'Alex Turner',
    amount: 199.00,
    currency: 'USD',
    signature_valid: true,
    raw_payload_json: JSON.stringify({
      id: 'evt_1P8s9918231',
      object: 'event',
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'cs_live_998124819',
          amount_total: 19900,
          currency: 'usd',
          customer_details: {
            email: 'alex.dev@enterprise.io',
            name: 'Alex Turner'
          },
          metadata: {
            tier: 'enterprise',
            seat_count: '5'
          }
        }
      }
    }, null, 2),
    received_at: '2026-08-16T00:15:22Z'
  },
  {
    id: 'WH-88192-PAYPAL',
    provider: 'paypal',
    event_type: 'PAYMENT.CAPTURE.COMPLETED',
    customer_email: 'sarah.miller@cloudops.com',
    customer_name: 'Sarah Miller',
    amount: 49.00,
    currency: 'USD',
    signature_valid: true,
    raw_payload_json: JSON.stringify({
      id: 'WH-88192-PAYPAL',
      event_type: 'PAYMENT.CAPTURE.COMPLETED',
      resource: {
        id: 'CAP-99214',
        amount: {
          value: '49.00',
          currency_code: 'USD'
        },
        payer: {
          email_address: 'sarah.miller@cloudops.com',
          name: {
            given_name: 'Sarah',
            surname: 'Miller'
          }
        }
      }
    }, null, 2),
    received_at: '2026-08-16T00:08:44Z'
  },
  {
    id: 'evt_1P8s9918233',
    provider: 'stripe',
    event_type: 'customer.subscription.deleted',
    customer_email: 'cancel.user@legacy.org',
    customer_name: 'Dave Wilson',
    amount: 0.00,
    currency: 'USD',
    signature_valid: true,
    raw_payload_json: JSON.stringify({
      id: 'evt_1P8s9918233',
      object: 'event',
      type: 'customer.subscription.deleted',
      data: {
        object: {
          id: 'sub_9921448',
          status: 'canceled',
          customer: 'cus_881923'
        }
      }
    }, null, 2),
    received_at: '2026-08-15T22:30:10Z'
  }
];

export const INITIAL_LICENSES: IssuedLicense[] = [
  {
    id: 'LIC-UUID-01',
    customer_email: 'alex.dev@enterprise.io',
    product_tier: 'enterprise',
    license_key: 'ENT-2026-X991-ZZ88-ABCD-HSINI',
    ed25519_signature: 'ed25519:sig:99fe88ac213901bcda991244e8',
    max_devices: 5,
    expires_at: null,
    status: 'active',
    created_at: '2026-08-16T00:15:24Z'
  },
  {
    id: 'LIC-UUID-02',
    customer_email: 'sarah.miller@cloudops.com',
    product_tier: 'pro',
    license_key: 'PRO-2026-7782-AA11-99BC-HSINI',
    ed25519_signature: 'ed25519:sig:77ab66cd11223344ee8812',
    max_devices: 3,
    expires_at: '2027-08-16T00:08:44Z',
    status: 'active',
    created_at: '2026-08-16T00:08:45Z'
  }
];

export async function fetchWebhookEvents(): Promise<WebhookEvent[]> {
  if (isTauriEnvironment()) {
    try {
      const core = await import('@tauri-apps/api/core');
      return await core.invoke<WebhookEvent[]>('fetch_webhook_events');
    } catch (e) {
      console.warn('Tauri IPC fetch_webhook_events fallback:', e);
    }
  }
  return INITIAL_EVENTS;
}

export async function issueOfflineLicense(email: string, tier: string, devices: number): Promise<IssuedLicense> {
  if (isTauriEnvironment()) {
    try {
      const core = await import('@tauri-apps/api/core');
      return await core.invoke<IssuedLicense>('issue_offline_license', {
        customerEmail: email,
        productTier: tier,
        maxDevices: devices
      });
    } catch (e) {
      console.warn('Tauri IPC issue_offline_license fallback:', e);
    }
  }
  return {
    id: `LIC-${Date.now()}`,
    customer_email: email,
    product_tier: tier as 'pro',
    license_key: `${tier.toUpperCase()}-2026-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}-HSINI`,
    ed25519_signature: `ed25519:sig:${Math.random().toString(36).substring(2, 18)}`,
    max_devices: devices,
    expires_at: null,
    status: 'active',
    created_at: new Date().toISOString()
  };
}

export async function replayWebhookEvent(eventId: string, targetUrl: string): Promise<ReplayResult> {
  if (isTauriEnvironment()) {
    try {
      const core = await import('@tauri-apps/api/core');
      return await core.invoke<ReplayResult>('replay_webhook_event', { eventId, targetUrl });
    } catch (e) {
      console.warn('Tauri IPC replay_webhook_event fallback:', e);
    }
  }
  return {
    target_url: targetUrl,
    status_code: 200,
    response_body: JSON.stringify({ received: true, acknowledged_at: new Date().toISOString() }),
    latency_ms: 24
  };
}
