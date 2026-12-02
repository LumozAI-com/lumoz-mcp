#!/usr/bin/env node

/**
 * Official LumozAI MCP Server (stdio <-> Streamable HTTP bridge)
 *
 * Connects local MCP clients (Claude Desktop, Claude Code, Cursor, Windsurf, VS Code)
 * to the hosted LumozAI MCP endpoint (https://lumozai.com/api/mcp).
 *
 * Zero external runtime dependencies (requires Node.js >= 18).
 */

import readline from 'node:readline';

const VERSION = '1.0.0';
const DEFAULT_ENDPOINT = 'https://lumozai.com/api/mcp';

const args = process.argv.slice(2);
if (args.includes('--version') || args.includes('-v')) {
  process.stdout.write(`lumoz-mcp v${VERSION}\n`);
  process.exit(0);
}

if (args.includes('--help') || args.includes('-h')) {
  process.stdout.write(
    [
      `lumoz-mcp v${VERSION} — Official LumozAI Model Context Protocol Server`,
      '',
      'Usage:',
      '  LUMOZ_API_KEY=lmz_... npx -y lumoz-mcp',
      '',
      'Environment variables:',
      '  LUMOZ_API_KEY   Your LumozAI API key (https://lumozai.com/panel#api-keys)',
      `  LUMOZ_MCP_URL   Optional endpoint override (default: ${DEFAULT_ENDPOINT})`,
      '  LUMOZ_DEBUG     Set to 1 to log debug messages to stderr',
      '',
      'Docs: https://lumozai.com/mcp',
    ].join('\n') + '\n'
  );
  process.exit(0);
}

const endpoint = (process.env.LUMOZ_MCP_URL || DEFAULT_ENDPOINT).trim();
const apiKey = (process.env.LUMOZ_API_KEY || '').trim();
const debug = process.env.LUMOZ_DEBUG === '1';

function logDebug(...parts) {
  if (debug) {
    process.stderr.write(`[lumoz-mcp] ${parts.join(' ')}\n`);
  }
}

function sendJson(obj) {
  process.stdout.write(JSON.stringify(obj) + '\n');
}

function buildHeaders() {
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json, text/event-stream',
    'User-Agent': `lumoz-mcp/${VERSION}`,
  };
  if (apiKey) {
    headers['Authorization'] = `Bearer ${apiKey}`;
  }
  return headers;
}

async function handleMessage(rawLine) {
  const trimmed = rawLine.trim();
  if (!trimmed) return;

  let msg;
  try {
    msg = JSON.parse(trimmed);
  } catch (err) {
    logDebug('Ignoring invalid JSON line:', err.message);
    return;
  }

  const isNotification = msg.id === undefined || msg.id === null;
  logDebug('->', msg.method || 'response', isNotification ? '(notification)' : `(id=${msg.id})`);

  // Standard MCP notifications do not require a JSON-RPC response
  if (isNotification && typeof msg.method === 'string' && msg.method.startsWith('notifications/')) {
    return;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 110_000);

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify(msg),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const bodyText = await res.text();

    if (!res.ok) {
      let errMessage = `Lumoz MCP HTTP ${res.status}`;
      try {
        const parsedErr = JSON.parse(bodyText);
        if (parsedErr?.error?.message) errMessage = parsedErr.error.message;
        else if (parsedErr?.message) errMessage = parsedErr.message;
      } catch {
        if (bodyText) errMessage = `${errMessage}: ${bodyText.slice(0, 200)}`;
      }

      if (!isNotification) {
        sendJson({
          jsonrpc: '2.0',
          id: msg.id,
          error: { code: -32000, message: errMessage },
        });
      }
      return;
    }

    if (isNotification || !bodyText.trim()) {
      return;
    }

    // Handle SSE response streams if returned by endpoint
    if (contentType.includes('text/event-stream')) {
      for (const line of bodyText.split(/\r?\n/)) {
        if (line.startsWith('data:')) {
          const payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;
          try {
            sendJson(JSON.parse(payload));
          } catch {
            logDebug('Skipping non-JSON SSE data chunk');
          }
        }
      }
      return;
    }

    // Standard JSON-RPC response
    const parsed = JSON.parse(bodyText);
    sendJson(parsed);
  } catch (err) {
    logDebug('Request failed:', err?.message || String(err));
    if (!isNotification) {
      sendJson({
        jsonrpc: '2.0',
        id: msg.id,
        error: {
          code: -32603,
          message: `Failed to reach Lumoz MCP (${endpoint}): ${err?.message || 'Unknown error'}`,
        },
      });
    }
  }
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

let pending = 0;
let stdinClosed = false;

function maybeExit() {
  if (stdinClosed && pending === 0) {
    logDebug('stdin closed and all requests settled, exiting');
    process.exit(0);
  }
}

// Process incoming messages concurrently so long-running tool calls don't block pings/checks
rl.on('line', (line) => {
  pending += 1;
  handleMessage(line)
    .catch((err) => {
      logDebug('Unhandled error:', err?.message || String(err));
    })
    .finally(() => {
      pending -= 1;
      maybeExit();
    });
});

rl.on('close', () => {
  stdinClosed = true;
  maybeExit();
});
