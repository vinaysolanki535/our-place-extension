import { PortName } from '@constants/app';
import { createLogger } from '@lib/logger';
import type { BackgroundPushEvent } from '@/types/background';
import type { BackgroundStore } from '../state/BackgroundStore';

const log = createLogger('bg:ports');

/**
 * Manages long-lived ports from side-panel instances and pushes typed events
 * to them. State changes are broadcast automatically; ephemeral events (e.g.
 * sync) are pushed via {@link PortHub.push}.
 */
export class PortHub {
  private readonly ports = new Set<chrome.runtime.Port>();

  constructor(private readonly store: BackgroundStore) {
    this.store.onChange((state) => this.broadcast({ kind: 'state', state }));
    chrome.runtime.onConnect.addListener((port) => this.handleConnect(port));
  }

  push(event: BackgroundPushEvent): void {
    this.broadcast(event);
  }

  private handleConnect(port: chrome.runtime.Port): void {
    if (port.name !== PortName.SIDEPANEL) return;
    this.ports.add(port);
    log.debug('port connected', this.ports.size);

    // Send the current snapshot immediately so the UI hydrates on open.
    this.send(port, { kind: 'state', state: this.store.get() });
    port.onDisconnect.addListener(() => {
      this.ports.delete(port);
      log.debug('port disconnected', this.ports.size);
    });
  }

  private broadcast(event: BackgroundPushEvent): void {
    for (const port of this.ports) this.send(port, event);
  }

  private send(port: chrome.runtime.Port, event: BackgroundPushEvent): void {
    try {
      port.postMessage(event);
    } catch {
      // Port is dead — drop it.
      this.ports.delete(port);
    }
  }
}
