import * as vscode from 'vscode';
import { readFile } from 'node:fs/promises';

const COMMAND_ID = 'tarot.openTarot';

export function activate(context: vscode.ExtensionContext) {
  const disposable = vscode.commands.registerCommand(COMMAND_ID, async () => {
    const panel = vscode.window.createWebviewPanel('tarotView', 'Tarot', vscode.ViewColumn.One, {
      enableScripts: true,
      localResourceRoots: [vscode.Uri.joinPath(context.extensionUri, 'web')],
      retainContextWhenHidden: true,
    });

    panel.webview.html = await getWebviewHtml(panel.webview, context.extensionUri);
  });

  context.subscriptions.push(disposable);
}

export function deactivate() {}

async function getWebviewHtml(webview: vscode.Webview, extensionUri: vscode.Uri) {
  const webRoot = vscode.Uri.joinPath(extensionUri, 'web');
  const indexUri = vscode.Uri.joinPath(webRoot, 'index.html');
  const nonce = createNonce();
  const indexHtml = await readFile(indexUri.fsPath, 'utf8');

  const assetReplacedHtml = indexHtml.replace(
    /(src|href)="(?:\.\/|\/)?(assets\/[^"]+)"/g,
    (_fullMatch: string, attribute: string, assetPath: string) => {
      const assetUri = webview.asWebviewUri(vscode.Uri.joinPath(webRoot, ...assetPath.split('/')));
      return `${attribute}="${assetUri.toString()}"`;
    },
  );

  const nonceAppliedHtml = assetReplacedHtml.replace(
    /<script\b([^>]*)>/g,
    (_fullMatch: string, attributes: string) => {
      if (attributes.includes('nonce=')) {
        return `<script${attributes}>`;
      }

      return `<script${attributes} nonce="${nonce}">`;
    },
  );

  const csp = [
    "default-src 'none'",
    `img-src ${webview.cspSource} data: https:`,
    `style-src ${webview.cspSource} 'unsafe-inline'`,
    `font-src ${webview.cspSource} data:`,
    `script-src 'nonce-${nonce}'`,
  ].join('; ');

  return nonceAppliedHtml.replace('</head>', `  <meta http-equiv="Content-Security-Policy" content="${csp}">\n</head>`);
}

function createNonce() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let nonce = '';

  for (let index = 0; index < 32; index += 1) {
    nonce += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return nonce;
}
