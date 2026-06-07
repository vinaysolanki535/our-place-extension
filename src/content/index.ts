import { MessageType } from '@/types/messages';
import { sendMessage } from '@lib/messaging';
import { createLogger } from '@lib/logger';

const log = createLogger('content');

/**
 * Content script bridge.
 *
 * Runs in the page context (isolated world). Keep this minimal — it exists to
 * relay page signals to the background/side panel via typed messages. Heavy UI
 * belongs in the side panel, not injected here.
 */

function init(): void {
  log.debug('content script injected on', location.href);

  void sendMessage({
    type: MessageType.CONTENT_EVENT,
    payload: {
      url: location.href,
      title: document.title,
      event: 'page:loaded',
    },
  });
}

init();
