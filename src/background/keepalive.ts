import { Alarm, KEEPALIVE_PERIOD_MIN } from '@constants/app';
import { createLogger } from '@lib/logger';

const log = createLogger('bg:keepalive');

/**
 * MV3 service workers are torn down when idle. An active WebSocket keeps the
 * worker alive while connected; this alarm is the safety net that wakes it on a
 * fixed cadence so we can re-establish the socket if it ever dropped.
 */
export function setupKeepalive(onTick: () => void): void {
  chrome.alarms.create(Alarm.KEEPALIVE, {
    periodInMinutes: KEEPALIVE_PERIOD_MIN,
  });
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name !== Alarm.KEEPALIVE) return;
    log.debug('keepalive tick');
    onTick();
  });
}
