"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const promises_1 = require("node:fs/promises");
const COMMAND_ID = 'tarot.openTarot';
function activate(context) {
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
function deactivate() { }
async function getWebviewHtml(webview, extensionUri) {
    const webRoot = vscode.Uri.joinPath(extensionUri, 'web');
    const indexUri = vscode.Uri.joinPath(webRoot, 'index.html');
    const nonce = createNonce();
    const indexHtml = await (0, promises_1.readFile)(indexUri.fsPath, 'utf8');
    const assetReplacedHtml = indexHtml.replace(/(src|href)="(?:\.\/|\/)?(assets\/[^"]+)"/g, (_fullMatch, attribute, assetPath) => {
        const assetUri = webview.asWebviewUri(vscode.Uri.joinPath(webRoot, ...assetPath.split('/')));
        return `${attribute}="${assetUri.toString()}"`;
    });
    const nonceAppliedHtml = assetReplacedHtml.replace(/<script\b([^>]*)>/g, (_fullMatch, attributes) => {
        if (attributes.includes('nonce=')) {
            return `<script${attributes}>`;
        }
        return `<script${attributes} nonce="${nonce}">`;
    });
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
