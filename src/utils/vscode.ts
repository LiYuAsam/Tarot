import type { ExtensionToWebviewMessage, WebviewToExtensionMessage } from '../types/tarotReading.ts';

interface VsCodeApi {
  postMessage(message: WebviewToExtensionMessage): void;
}

declare global {
  interface Window {
    acquireVsCodeApi?: () => VsCodeApi;
  }
}

const vscodeApi =
  typeof window !== 'undefined' && typeof window.acquireVsCodeApi === 'function'
    ? window.acquireVsCodeApi()
    : null;

export function isVsCodeWebview() {
  return vscodeApi !== null;
}

export function postVsCodeMessage(message: WebviewToExtensionMessage) {
  vscodeApi?.postMessage(message);
}

export function addVsCodeMessageListener(handler: (message: ExtensionToWebviewMessage) => void) {
  if (typeof window === 'undefined') {
    return () => undefined;
  }

  const listener = (event: MessageEvent<ExtensionToWebviewMessage>) => {
    if (!event.data?.type) {
      return;
    }

    handler(event.data);
  };

  window.addEventListener('message', listener);
  return () => window.removeEventListener('message', listener);
}
