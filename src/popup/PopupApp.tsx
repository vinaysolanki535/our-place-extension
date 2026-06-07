import { APP_NAME } from '@constants/app';
import { chromeService } from '@services/chrome.service';

/**
 * Toolbar popup — a lightweight launcher. The main UI is the Side Panel, so
 * this primarily routes the user there.
 */
export function PopupApp() {
  const openSidePanel = async () => {
    await chromeService.openSidePanel();
    window.close();
  };

  return (
    <div className="p-4">
      <h1 className="text-sm font-semibold">{APP_NAME}</h1>
      <p className="mt-1 text-xs text-muted-foreground">
        Open the side panel to get started.
      </p>
      <button
        type="button"
        onClick={openSidePanel}
        className="mt-3 w-full rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90"
      >
        Open Side Panel
      </button>
    </div>
  );
}
