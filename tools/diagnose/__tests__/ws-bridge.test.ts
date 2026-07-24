import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import { startBridge, type BridgeResult } from '../ws-bridge';

const TEST_PORT = 9850; // Avoid conflict with any running instance on 9800

describe('ws-bridge', () => {
  describe('startBridge', () => {
    it('resolves with success result when plugin responds with complete', async () => {
      const payload = JSON.stringify({ nodes: [{ nodeId: 'root', tag: 'div' }] });

      // Start the bridge (short timeouts for tests)
      const bridgePromise = startBridge(payload, {
        port: TEST_PORT,
        connectionTimeoutMs: 5000,
        responseTimeoutMs: 5000,
      });

      // Simulate plugin connecting and responding
      const ws = new WebSocket(`ws://localhost:${TEST_PORT}`);
      await new Promise<void>((resolve) => {
        ws.onopen = () => resolve();
      });

      // Wait for the draw message from the server
      const drawMessage = await new Promise<string>((resolve) => {
        ws.onmessage = (event) => resolve(event.data as string);
      });

      const parsed = JSON.parse(drawMessage);
      expect(parsed.type).toBe('draw');
      expect(parsed.payload).toBe(payload);

      // Send back complete response
      ws.send(JSON.stringify({
        type: 'complete',
        result: 'success',
        nodeId: '123:456',
      }));

      const result = await bridgePromise;
      expect(result.success).toBe(true);
      expect(result.nodeId).toBe('123:456');
      expect(result.result).toBe('success');

      ws.close();
    });

    it('resolves with error result when plugin responds with error', async () => {
      const payload = '{}';

      const bridgePromise = startBridge(payload, {
        port: TEST_PORT,
        connectionTimeoutMs: 5000,
        responseTimeoutMs: 5000,
      });

      const ws = new WebSocket(`ws://localhost:${TEST_PORT}`);
      await new Promise<void>((resolve) => {
        ws.onopen = () => resolve();
      });

      // Consume the draw message
      await new Promise<void>((resolve) => {
        ws.onmessage = () => resolve();
      });

      // Send error response
      ws.send(JSON.stringify({
        type: 'error',
        message: 'Processing failed: invalid node structure',
      }));

      const result = await bridgePromise;
      expect(result.success).toBe(false);
      expect(result.error).toBe('Processing failed: invalid node structure');

      ws.close();
    });

    it('times out if no client connects within connectionTimeout', async () => {
      const bridgePromise = startBridge('{}', {
        port: TEST_PORT,
        connectionTimeoutMs: 200,
        responseTimeoutMs: 5000,
      });

      const result = await bridgePromise;
      expect(result.success).toBe(false);
      expect(result.error).toContain('No client connected');
    });

    it('times out if no response within responseTimeout', async () => {
      const bridgePromise = startBridge('{}', {
        port: TEST_PORT,
        connectionTimeoutMs: 5000,
        responseTimeoutMs: 300,
      });

      const ws = new WebSocket(`ws://localhost:${TEST_PORT}`);
      await new Promise<void>((resolve) => {
        ws.onopen = () => resolve();
      });

      // Consume the draw message but never respond
      await new Promise<void>((resolve) => {
        ws.onmessage = () => resolve();
      });

      const result = await bridgePromise;
      expect(result.success).toBe(false);
      expect(result.error).toContain('No response');

      ws.close();
    });

    it('shuts down server after receiving response (single-shot)', async () => {
      const payload = '{}';

      const bridgePromise = startBridge(payload, {
        port: TEST_PORT,
        connectionTimeoutMs: 5000,
        responseTimeoutMs: 5000,
      });

      const ws = new WebSocket(`ws://localhost:${TEST_PORT}`);
      await new Promise<void>((resolve) => {
        ws.onopen = () => resolve();
      });

      await new Promise<void>((resolve) => {
        ws.onmessage = () => resolve();
      });

      ws.send(JSON.stringify({ type: 'complete', result: 'ok', nodeId: '1:2' }));
      await bridgePromise;

      // Attempting to connect again should fail (server stopped)
      const secondWs = new WebSocket(`ws://localhost:${TEST_PORT}`);
      const failed = await new Promise<boolean>((resolve) => {
        secondWs.onerror = () => resolve(true);
        secondWs.onopen = () => resolve(false);
        setTimeout(() => resolve(true), 1000);
      });

      expect(failed).toBe(true);
      ws.close();
      secondWs.close();
    });

    it('handles client disconnection gracefully', async () => {
      const bridgePromise = startBridge('{}', {
        port: TEST_PORT,
        connectionTimeoutMs: 5000,
        responseTimeoutMs: 2000,
      });

      const ws = new WebSocket(`ws://localhost:${TEST_PORT}`);
      await new Promise<void>((resolve) => {
        ws.onopen = () => resolve();
      });

      // Consume draw message then disconnect without responding
      await new Promise<void>((resolve) => {
        ws.onmessage = () => resolve();
      });
      ws.close();

      const result = await bridgePromise;
      expect(result.success).toBe(false);
      expect(result.error).toContain('disconnected');
    });
  });
});
