import { AppLayout } from './components/layout/AppLayout';
import { ConnectionStatus } from './components/connection/ConnectionStatus';
import { Room } from './components/room/Room';
import { ReactionsArea } from './components/reactions/ReactionsArea';
import { usePresenceSimulation } from '@hooks/usePresenceSimulation';
import { useReactionChannel } from '@hooks/useReactionChannel';

/**
 * Side Panel — the primary application surface.
 *
 * Composes the cinematic stage: a top connection pill, the shared Room (partner
 * centerpiece + your mood), and the bottom reaction bar. The floating video and
 * floating reactions are app-level overlays owned by AppLayout.
 */
export function SidePanelApp() {
  // MOCK: brings the room to life in dev. Replace with real Socket.io/LiveKit
  // wiring (the stores it writes to stay the same).
  usePresenceSimulation();
  // Streams the partner's realtime reactions into the floating overlay.
  useReactionChannel();

  return (
    <AppLayout>
      <ConnectionStatus />
      <Room />
      <ReactionsArea />
    </AppLayout>
  );
}
