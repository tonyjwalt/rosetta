/**
 * WebSocket Bridge — Single-shot WS server for sending capture data to Figma plugin.
 *
 * Lifecycle:
 *   1. Start server on configured port
 *   2. Wait for plugin client to connect (connectionTimeout)
 *   3. Send { type: "draw", payload } message
 *   4. Wait for { type: "complete" | "error" } response (responseTimeout)
 *   5. Shut down server and return result
 */

// === Types ===

export interface BridgeOptions {
  port?: number;
  connectionTimeoutMs?: number;
  responseTimeoutMs?: number;
}

export interface BridgeResult {
  success: boolean;
  nodeId?: string;
  result?: string;
  error?: string;
}

interface DrawMessage {
  type: 'draw';
  payload: string;
}

interface CompleteMessage {
  type: 'complete';
  result: string;
  nodeId: string;
}

interface ErrorMessage {
  type: 'error';
  message: string;
}

// === Defaults ===

const DEFAULT_PORT = 9800;
const DEFAULT_CONNECTION_TIMEOUT_MS = 30_000;
const DEFAULT_RESPONSE_TIMEOUT_MS = 60_000;

// === Public API ===

export function startBridge(payload: string, options: BridgeOptions = {}): Promise<BridgeResult> {
  const port = options.port ?? DEFAULT_PORT;
  const connectionTimeoutMs = options.connectionTimeoutMs ?? DEFAULT_CONNECTION_TIMEOUT_MS;
  const responseTimeoutMs = options.responseTimeoutMs ?? DEFAULT_RESPONSE_TIMEOUT_MS;

  return new Promise<BridgeResult>((resolve) => {
    let settled = false;
    let connectionTimer: Timer | undefined;
    let responseTimer: Timer | undefined;

    function settle(result: BridgeResult) {
      if (settled) return;
      settled = true;
      clearTimeout(connectionTimer);
      clearTimeout(responseTimer);
      server.stop();
      resolve(result);
    }

    const server = Bun.serve({
      port,
      fetch(req, server) {
        // Upgrade HTTP requests to WebSocket
        if (server.upgrade(req)) {
          return undefined;
        }
        return new Response('WebSocket server', { status: 200 });
      },
      websocket: {
        open(ws) {
          // Client connected — clear connection timeout
          clearTimeout(connectionTimer);

          // Send draw message
          const message: DrawMessage = { type: 'draw', payload };
          ws.sendText(JSON.stringify(message));

          // Start response timeout
          responseTimer = setTimeout(() => {
            settle({ success: false, error: 'No response from plugin within timeout' });
          }, responseTimeoutMs);
        },
        message(ws, data) {
          try {
            const msg = JSON.parse(String(data));

            if (msg.type === 'complete') {
              const complete = msg as CompleteMessage;
              settle({
                success: true,
                nodeId: complete.nodeId,
                result: complete.result,
              });
            } else if (msg.type === 'error') {
              const error = msg as ErrorMessage;
              settle({ success: false, error: error.message });
            }
          } catch {
            settle({ success: false, error: 'Invalid message from plugin' });
          }
        },
        close() {
          // Client disconnected before responding
          settle({ success: false, error: 'Plugin disconnected before responding' });
        },
      },
    });

    // Start connection timeout
    connectionTimer = setTimeout(() => {
      settle({ success: false, error: 'No client connected within timeout' });
    }, connectionTimeoutMs);
  });
}
