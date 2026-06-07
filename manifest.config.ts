import { defineManifest } from '@crxjs/vite-plugin';
import pkg from './package.json';

/**
 * Typed Manifest V3 definition.
 *
 * `@crxjs/vite-plugin` consumes this and emits a fully-resolved `manifest.json`
 * into the build output (`dist/manifest.json`). Keeping it as TypeScript gives
 * us type-checking, env-driven values, and a single source of truth for the
 * version (synced from package.json).
 */

// Chrome extension versions must be dot-separated integers. Strip any semver
// pre-release/build suffix (e.g. "0.1.0-beta.1" -> "0.1.0").
const version = pkg.version.replace(/[^\d.]/g, '');

export default defineManifest(async (env) => ({
  manifest_version: 3,
  name: env.mode === 'development' ? `[DEV] ${pkg.name}` : 'OurPlace Extension',
  description: pkg.description,
  version,

  // Primary UI surface. The side panel is the main application.
  side_panel: {
    default_path: 'src/sidepanel/index.html',
  },

  // Toolbar action. Clicking it opens the side panel (wired up in the
  // background service worker via setPanelBehavior).
  action: {
    default_title: 'Open OurPlace',
    default_popup: 'src/popup/index.html',
  },

  // MV3 service worker (module type so we can use ES imports).
  background: {
    service_worker: 'src/background/index.ts',
    type: 'module',
  },

  // Content scripts injected into pages.
  content_scripts: [
    {
      matches: ['<all_urls>'],
      js: ['src/content/index.ts'],
      run_at: 'document_idle',
    },
    {
      // Provider-based streaming watcher (detection + recovery + playback).
      // document_start so navigation/observer hooks attach before the player.
      // Add more provider hosts here as their adapters are completed
      // (netflix.com, primevideo.com, disneyplus.com, hotstar.com, …).
      matches: ['*://*.youtube.com/*'],
      js: ['src/content/media/index.ts'],
      run_at: 'document_start',
      all_frames: false,
    },
  ],

  permissions: [
    'sidePanel',
    'storage',
    'tabs',
    'activeTab',
    'scripting',
    'alarms',
  ],

  host_permissions: ['<all_urls>'],

  // Allow the side panel/popup to connect to realtime backends
  // (Socket.io / LiveKit). Tighten these to your real origins for production.
  content_security_policy: {
    extension_pages:
      "script-src 'self'; object-src 'self'; connect-src 'self' https: wss:;",
  },

  icons: {
    16: 'src/assets/icons/icon-16.png',
    32: 'src/assets/icons/icon-32.png',
    48: 'src/assets/icons/icon-48.png',
    128: 'src/assets/icons/icon-128.png',
  },

  // Add entries here when a feature needs to expose bundled assets to pages,
  // e.g. { resources: ['src/assets/media/*'], matches: ['<all_urls>'] }.
  // Avoid globbing the icons folder — it double-emits the action icons.
  web_accessible_resources: [],

  minimum_chrome_version: '116',
}));
