import { useState, useEffect } from 'react';
import { TopGatewayBar } from './components/TopGatewayBar';
import { LeftEventStreamSidebar } from './components/LeftEventStreamSidebar';
import { CenterJSONInspector } from './components/CenterJSONInspector';
import { RightLicenseDrawer } from './components/RightLicenseDrawer';
import { AISettingsModal } from './components/AISettingsModal';
import { DeveloperFooter } from './components/DeveloperFooter';
import { WebhookEvent, IssuedLicense } from './types/ipc';
import { 
  fetchWebhookEvents, 
  issueOfflineLicense, 
  replayWebhookEvent,
  INITIAL_EVENTS,
  INITIAL_LICENSES 
} from './services/tauri';

export function App() {
  const [events, setEvents] = useState<WebhookEvent[]>(INITIAL_EVENTS);
  const [selectedEventId, setSelectedEventId] = useState<string>(INITIAL_EVENTS[0].id);
  const [licenses, setLicenses] = useState<IssuedLicense[]>(INITIAL_LICENSES);
  const [isAISettingsOpen, setIsAISettingsOpen] = useState(false);

  useEffect(() => {
    fetchWebhookEvents().then((evts) => {
      if (evts && evts.length > 0) {
        setEvents(evts);
      }
    });
  }, []);

  const selectedEvent = events.find((e) => e.id === selectedEventId) || events[0];

  const handleIssueLicense = async (email: string, tier: 'starter' | 'pro' | 'enterprise' | 'lifetime', devices: number) => {
    const newLic = await issueOfflineLicense(email, tier, devices);
    setLicenses((prev) => [newLic, ...prev]);
  };

  const handleIssueLicenseFromEvent = async (event: WebhookEvent) => {
    const email = event.customer_email || 'client@enterprise.com';
    const tier = event.amount >= 150 ? 'enterprise' : 'pro';
    await handleIssueLicense(email, tier, 5);
  };

  const handleInjectMockEvent = () => {
    const newId = `evt_mock_${Date.now().toString().slice(-6)}`;
    const mockEvt: WebhookEvent = {
      id: newId,
      provider: 'stripe',
      event_type: 'checkout.session.completed',
      customer_email: `customer_${Math.floor(Math.random() * 1000)}@hsini.dev`,
      customer_name: 'Verified Buyer',
      amount: 149.00,
      currency: 'USD',
      signature_valid: true,
      raw_payload_json: JSON.stringify({
        id: newId,
        object: 'event',
        type: 'checkout.session.completed',
        created: Math.floor(Date.now() / 1000),
        data: {
          object: {
            amount_total: 14900,
            currency: 'usd',
            customer_details: {
              email: `customer_${Math.floor(Math.random() * 1000)}@hsini.dev`
            }
          }
        }
      }, null, 2),
      received_at: new Date().toISOString()
    };

    setEvents((prev) => [mockEvt, ...prev]);
    setSelectedEventId(newId);
  };

  const grossVolume = events.reduce((acc, curr) => acc + curr.amount, 4890.00);

  return (
    <div className="h-screen w-screen flex flex-col bg-[#050508] text-[#f8fafc] overflow-hidden select-none">
      {/* Top Gateway & Telemetry Bar */}
      <TopGatewayBar
        grossVolume={grossVolume}
        licensesCount={licenses.length}
        subscriptionsCount={142}
        onInjectMockEvent={handleInjectMockEvent}
        onOpenAISettings={() => setIsAISettingsOpen(true)}
      />

      {/* Tri-Zone Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Inbound Webhook Event Stream */}
        <LeftEventStreamSidebar
          events={events}
          selectedEventId={selectedEventId}
          onSelectEvent={(evt) => setSelectedEventId(evt.id)}
        />

        {/* Center Formatted JSON Inspector & Replay Sandbox */}
        <CenterJSONInspector
          event={selectedEvent}
          onIssueLicenseFromEvent={handleIssueLicenseFromEvent}
          onReplayWebhook={async (eventId, targetUrl) => {
            await replayWebhookEvent(eventId, targetUrl);
          }}
        />

        {/* Right Ed25519 Cryptographic License Drawer */}
        <RightLicenseDrawer
          licenses={licenses}
          onIssueNewLicense={handleIssueLicense}
        />
      </div>

      {/* Developer Footer */}
      <DeveloperFooter />

      {/* AI Settings Modal */}
      <AISettingsModal
        isOpen={isAISettingsOpen}
        onClose={() => setIsAISettingsOpen(false)}
      />
    </div>
  );
}

export default App;
