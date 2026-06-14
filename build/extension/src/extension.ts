import * as fs from 'node:fs/promises';
import * as vscode from 'vscode';

const SIDEBAR_VIEW_ID = 'tarotSidebar.welcome';
const OPEN_COMMAND_ID = 'tarot.open';
const STORAGE_KEY = 'tarot.readings';
const MAX_READINGS = 24;

interface TarotReadingCardRecord {
  cardId: string;
  cardName: string;
  positionId: string;
  positionName: string;
  orientation: 'upright' | 'reversed';
}

interface TarotReadingRecord {
  id: string;
  createdAt: string;
  question: string;
  spreadId: string;
  spreadName: string;
  cards: TarotReadingCardRecord[];
}

type ExtensionToWebviewMessage =
  | { type: 'newReading' }
  | { type: 'openReading'; record: TarotReadingRecord };

type WebviewToExtensionMessage =
  | { type: 'webviewReady' }
  | { type: 'saveReading'; record: TarotReadingRecord };

type SidebarMessage =
  | { type: 'newReading' }
  | { type: 'openReading'; readingId: string }
  | { type: 'deleteReading'; readingId: string };

class TarotSidebarProvider implements vscode.WebviewViewProvider {
  private hasOpenedFromSidebar = false;
  private view?: vscode.WebviewView;

  constructor(private readonly context: vscode.ExtensionContext) {}

  resolveWebviewView(webviewView: vscode.WebviewView): void {
    this.view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
    };

    this.render();

    webviewView.webview.onDidReceiveMessage(async (message: SidebarMessage) => {
      if (message.type === 'newReading') {
        await openTarotPanel(this.context, { type: 'newReading' });
        return;
      }

      if (message.type === 'openReading') {
        const record = getReadings(this.context).find((reading) => reading.id === message.readingId);
        if (record) {
          await openTarotPanel(this.context, { type: 'openReading', record });
        }
        return;
      }

      if (message.type === 'deleteReading') {
        await deleteReading(this.context, message.readingId);
        this.render();
      }
    });

    if (!this.hasOpenedFromSidebar) {
      this.hasOpenedFromSidebar = true;
      void openTarotPanel(this.context, { type: 'newReading' });
    }

    webviewView.onDidChangeVisibility(() => {
      if (webviewView.visible) {
        void openTarotPanel(this.context);
      }
    });
  }

  render() {
    if (!this.view) {
      return;
    }

    this.view.webview.html = getSidebarHtml(this.view.webview, getReadings(this.context));
  }
}

let currentPanel: vscode.WebviewPanel | undefined;
let panelReady = false;
let pendingPanelMessage: ExtensionToWebviewMessage | undefined;
let sidebarProvider: TarotSidebarProvider | undefined;

export function activate(context: vscode.ExtensionContext) {
  sidebarProvider = new TarotSidebarProvider(context);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(SIDEBAR_VIEW_ID, sidebarProvider),
  );

  context.subscriptions.push(
    vscode.commands.registerCommand(OPEN_COMMAND_ID, async () => {
      await openTarotPanel(context);
    }),
  );
}

export function deactivate() {}

async function openTarotPanel(
  context: vscode.ExtensionContext,
  initialMessage?: ExtensionToWebviewMessage,
) {
  if (currentPanel) {
    currentPanel.reveal(vscode.ViewColumn.One, true);
    if (initialMessage) {
      postOrQueuePanelMessage(initialMessage);
    }
    return;
  }

  panelReady = false;
  currentPanel = vscode.window.createWebviewPanel(
    'tarotPanel',
    'Tarot',
    vscode.ViewColumn.One,
    {
      enableScripts: true,
      retainContextWhenHidden: true,
      localResourceRoots: [vscode.Uri.joinPath(context.extensionUri, 'dist')],
    },
  );

  currentPanel.webview.onDidReceiveMessage(async (message: WebviewToExtensionMessage) => {
    if (message.type === 'webviewReady') {
      panelReady = true;
      flushPendingPanelMessage();
      return;
    }

    if (message.type === 'saveReading') {
      await saveReading(context, message.record);
      sidebarProvider?.render();
    }
  });

  currentPanel.webview.html = await getTarotHtml(currentPanel.webview, context.extensionUri);

  if (initialMessage) {
    postOrQueuePanelMessage(initialMessage);
  }

  currentPanel.onDidDispose(() => {
    currentPanel = undefined;
    panelReady = false;
    pendingPanelMessage = undefined;
  });
}

function postOrQueuePanelMessage(message: ExtensionToWebviewMessage) {
  pendingPanelMessage = message;

  if (!currentPanel || !panelReady) {
    return;
  }

  flushPendingPanelMessage();
}

function flushPendingPanelMessage() {
  if (!currentPanel || !panelReady || !pendingPanelMessage) {
    return;
  }

  currentPanel.webview.postMessage(pendingPanelMessage);
  pendingPanelMessage = undefined;
}

function getReadings(context: vscode.ExtensionContext) {
  const readings = context.workspaceState.get<TarotReadingRecord[]>(STORAGE_KEY, []);
  return [...readings].sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

async function saveReading(context: vscode.ExtensionContext, record: TarotReadingRecord) {
  const readings = getReadings(context);
  const existing = readings.find((reading) => reading.id === record.id);
  const nextRecord = existing
    ? {
        ...record,
        createdAt: existing.createdAt,
      }
    : record;

  const nextReadings = [nextRecord, ...readings.filter((reading) => reading.id !== record.id)].slice(
    0,
    MAX_READINGS,
  );

  await context.workspaceState.update(STORAGE_KEY, nextReadings);
}

async function deleteReading(context: vscode.ExtensionContext, readingId: string) {
  const readings = getReadings(context).filter((reading) => reading.id !== readingId);
  await context.workspaceState.update(STORAGE_KEY, readings);
}

function getSidebarHtml(webview: vscode.Webview, readings: TarotReadingRecord[]) {
  const nonce = getNonce();
  const recordsHtml = readings.length
    ? readings
        .map((reading) => {
          const summary = reading.cards
            .map((card) => `${card.positionName}: ${card.cardName}${card.orientation === 'reversed' ? '·逆位' : ''}`)
            .join(' / ');
          const question = reading.question ? escapeHtml(reading.question) : '未填写问题';

          return `<button class="record" type="button" data-action="openReading" data-id="${escapeHtml(reading.id)}">
      <div class="recordHeader">
        <strong>${escapeHtml(reading.spreadName)}</strong>
        <span>${escapeHtml(formatDateTime(reading.createdAt))}</span>
      </div>
      <p class="recordQuestion">${question}</p>
      <p class="recordSummary">${escapeHtml(summary)}</p>
      <span class="deleteButton" data-action="deleteReading" data-id="${escapeHtml(reading.id)}">删除</span>
    </button>`;
        })
        .join('')
    : '<div class="empty">还没有抽卡记录。完成一次抽牌后，这里会像存档栏一样自动保存。</div>';

  return `<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta
      http-equiv="Content-Security-Policy"
      content="default-src \'none\'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';"
    />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>
      :root {
        color-scheme: dark;
      }

      body {
        margin: 0;
        padding: 12px;
        font-family: var(--vscode-font-family);
        color: var(--vscode-foreground);
        background: var(--vscode-sideBar-background);
      }

      .layout {
        display: grid;
        gap: 12px;
      }

      .toolbar {
        display: grid;
        gap: 8px;
      }

      .primaryButton {
        border: 0;
        border-radius: 10px;
        padding: 10px 12px;
        cursor: pointer;
        text-align: left;
        font-weight: 600;
        color: #20160a;
        background: linear-gradient(135deg, #f2d6a3, #d8a868);
      }

      .caption {
        margin: 0;
        font-size: 12px;
        color: var(--vscode-descriptionForeground);
      }

      .sectionTitle {
        margin: 4px 0 0;
        font-size: 12px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--vscode-descriptionForeground);
      }

      .list {
        display: grid;
        gap: 10px;
      }

      .record {
        position: relative;
        display: grid;
        gap: 8px;
        width: 100%;
        padding: 12px;
        border: 1px solid var(--vscode-panel-border);
        border-radius: 12px;
        cursor: pointer;
        text-align: left;
        color: inherit;
        background: color-mix(in srgb, var(--vscode-editorWidget-background) 82%, transparent);
      }

      .recordHeader {
        display: flex;
        gap: 8px;
        justify-content: space-between;
        align-items: baseline;
      }

      .recordHeader strong {
        font-size: 13px;
      }

      .recordHeader span,
      .recordQuestion,
      .recordSummary,
      .empty {
        color: var(--vscode-descriptionForeground);
      }

      .recordHeader span {
        font-size: 11px;
        white-space: nowrap;
      }

      .recordQuestion,
      .recordSummary,
      .empty {
        margin: 0;
        line-height: 1.5;
        font-size: 12px;
      }

      .recordQuestion {
        color: var(--vscode-foreground);
      }

      .deleteButton {
        justify-self: end;
        font-size: 12px;
        color: var(--vscode-errorForeground);
      }
    </style>
  </head>
  <body>
    <main class="layout">
      <section class="toolbar">
        <button class="primaryButton" type="button" data-action="newReading">新建占卜</button>
        <p class="caption">点击左侧图标会直接打开主页面，侧边栏则负责保存和恢复抽卡记录。</p>
      </section>
      <section>
        <p class="sectionTitle">抽卡记录</p>
      </section>
      <section class="list">${recordsHtml}</section>
    </main>
    <script nonce="${nonce}">
      const vscode = acquireVsCodeApi();
      document.addEventListener('click', (event) => {
        const target = event.target.closest('[data-action]');
        if (!target) {
          return;
        }

        const action = target.getAttribute('data-action');
        const readingId = target.getAttribute('data-id');

        if (action === 'newReading') {
          vscode.postMessage({ type: 'newReading' });
          return;
        }

        if (!readingId) {
          return;
        }

        if (action === 'deleteReading') {
          event.stopPropagation();
          vscode.postMessage({ type: 'deleteReading', readingId });
          return;
        }

        if (action === 'openReading') {
          vscode.postMessage({ type: 'openReading', readingId });
        }
      });
    </script>
  </body>
</html>`;
}

async function getTarotHtml(webview: vscode.Webview, extensionUri: vscode.Uri) {
  const distUri = vscode.Uri.joinPath(extensionUri, 'dist');
  const indexUri = vscode.Uri.joinPath(distUri, 'index.html');
  const indexPath = indexUri.fsPath;

  let html = await fs.readFile(indexPath, 'utf8');

  const distBase = webview.asWebviewUri(distUri).toString();
  html = html.replace(
    /<head>/i,
    `<head>
    <base href="${distBase}/">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${webview.cspSource} data: https:; style-src ${webview.cspSource} 'unsafe-inline'; script-src ${webview.cspSource}; font-src ${webview.cspSource} data:;">`,
  );

  html = html.replaceAll(/"(?:\.\/)?assets\/([^"]+)"/g, (_, assetPath: string) => {
    const assetUri = webview.asWebviewUri(vscode.Uri.joinPath(distUri, 'assets', assetPath));
    return `"${assetUri.toString()}"`;
  });

  return html;
}

function formatDateTime(value: string) {
  const date = new Date(value);
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getNonce() {
  return Math.random().toString(36).slice(2, 12);
}
