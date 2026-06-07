import { createRouter } from './router';
import { setupKeepalive } from './keepalive';
import { BackgroundStore } from './state/BackgroundStore';
import { SocketManager } from './managers/SocketManager';
import { AuthManager } from './managers/AuthManager';
import { RoomManager } from './managers/RoomManager';
import { SyncManager } from './managers/SyncManager';
import { ReactionManager } from './managers/ReactionManager';
import { PortHub } from './messaging/PortHub';
import type { RuntimeMessage } from '@/types/messages';
import { createLogger } from '@lib/logger';

const log = createLogger('bg');

/**
 * MV3 service worker entry point.
 *
 * Composes the managers (socket / auth / room / sync), wires message passing
 * across content scripts and the side panel, keeps the worker warm, and
 * rehydrates persisted auth + room on every (re)start.
 */

// --- compose managers ----------------------------------------------------
const store = new BackgroundStore();
const socket = new SocketManager();
const ports = new PortHub(store);
const auth = new AuthManager(socket, store);
const room = new RoomManager(socket, store);
const sync = new SyncManager(socket, store, ports);
const reactions = new ReactionManager(socket, store, ports);

// Mirror transport status into the store; auto-rejoin once reconnected.
socket.onStatus((status) => {
  store.setSocket(status);
  if (status === 'connected') void room.rejoin();
});

// --- side panel behavior -------------------------------------------------
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((err) => log.error('setPanelBehavior failed', err));

// --- message router (content <-> side panel <-> background) --------------
const handle = createRouter({ auth, room, sync, reactions, store });
chrome.runtime.onMessage.addListener(
  (message: RuntimeMessage, sender, sendResponse) => {
    handle(message, sender)
      .then(sendResponse)
      .catch((err) =>
        sendResponse({
          ok: false,
          error: err instanceof Error ? err.message : String(err),
        }),
      );
    return true; // keep the channel open for the async response
  },
);

// --- keepalive -----------------------------------------------------------
setupKeepalive(() => auth.ensureConnected());

// --- lifecycle + bootstrap ----------------------------------------------
let booted = false;
async function bootstrap(): Promise<void> {
  if (booted) return;
  booted = true;
  await auth.hydrate(); // restores session + reconnects socket if present
  log.info('bootstrap complete');
}

chrome.runtime.onInstalled.addListener((details) => {
  log.info('installed', details.reason);
  void bootstrap();
});
chrome.runtime.onStartup.addListener(() => {
  log.info('startup');
  void bootstrap();
});

// Also run on plain worker wake (no install/startup event fired).
void bootstrap();

log.info('service worker loaded');
