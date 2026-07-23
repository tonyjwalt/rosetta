import { describe, it, expect, beforeEach, afterEach, mock, spyOn } from 'bun:test';
import { resolve } from 'node:path';
import { mkdir, readFile, rm } from 'node:fs/promises';

// We'll test the module by mocking fetch and env vars

describe('figma-export', () => {
  const TEST_OUTPUT_DIR = resolve(import.meta.dirname, '../../../debug/diagnose-test');
  const FAKE_TOKEN = 'figt_test-token-12345';
  const FAKE_FILE_KEY = 'abc123FileKey';
  const FAKE_NODE_ID = '42:100';

  beforeEach(async () => {
    await mkdir(TEST_OUTPUT_DIR, { recursive: true });
  });

  afterEach(async () => {
    await rm(TEST_OUTPUT_DIR, { recursive: true, force: true });
    // Restore env
    delete process.env.FIGMA_TOKEN;
    delete process.env.FIGMA_FILE_KEY;
  });

  describe('exportFigmaPng', () => {
    it('returns skip result when FIGMA_TOKEN is not set', async () => {
      delete process.env.FIGMA_TOKEN;
      process.env.FIGMA_FILE_KEY = FAKE_FILE_KEY;

      const { exportFigmaPng } = await import('../figma-export');

      const result = await exportFigmaPng(FAKE_NODE_ID, { outputDir: TEST_OUTPUT_DIR });

      expect(result.success).toBe(false);
      expect(result.skipped).toBe(true);
      expect(result.reason).toContain('FIGMA_TOKEN');
    });

    it('returns skip result when FIGMA_FILE_KEY is not set', async () => {
      process.env.FIGMA_TOKEN = FAKE_TOKEN;
      delete process.env.FIGMA_FILE_KEY;

      const { exportFigmaPng } = await import('../figma-export');

      const result = await exportFigmaPng(FAKE_NODE_ID, { outputDir: TEST_OUTPUT_DIR });

      expect(result.success).toBe(false);
      expect(result.skipped).toBe(true);
      expect(result.reason).toContain('FIGMA_FILE_KEY');
    });

    it('calls Figma API with correct URL and auth header', async () => {
      process.env.FIGMA_TOKEN = FAKE_TOKEN;
      process.env.FIGMA_FILE_KEY = FAKE_FILE_KEY;

      // Mock global fetch
      const mockFetch = mock(async (url: string | URL | Request, init?: RequestInit) => {
        const urlStr = typeof url === 'string' ? url : url instanceof URL ? url.toString() : url.url;

        if (urlStr.includes('api.figma.com')) {
          return new Response(JSON.stringify({
            images: { [FAKE_NODE_ID]: 'https://figma-cdn.example.com/image.png' },
          }), { status: 200 });
        }

        // Image download
        if (urlStr.includes('figma-cdn.example.com')) {
          return new Response(new Uint8Array([137, 80, 78, 71]), { status: 200 }); // PNG magic bytes
        }

        return new Response('Not found', { status: 404 });
      });

      const originalFetch = globalThis.fetch;
      globalThis.fetch = mockFetch as unknown as typeof fetch;

      try {
        const { exportFigmaPng } = await import('../figma-export');
        await exportFigmaPng(FAKE_NODE_ID, { outputDir: TEST_OUTPUT_DIR });

        // Check the first call (Figma API)
        const apiCall = mockFetch.mock.calls[0];
        const apiUrl = apiCall[0] as string;
        const apiInit = apiCall[1] as RequestInit;

        expect(apiUrl).toContain('api.figma.com/v1/images/');
        expect(apiUrl).toContain(FAKE_FILE_KEY);
        expect(apiUrl).toContain(encodeURIComponent(FAKE_NODE_ID));
        expect(apiUrl).toContain('format=png');
        expect(apiUrl).toContain('scale=2');
        expect(apiInit.headers).toEqual({ 'X-Figma-Token': FAKE_TOKEN });
      } finally {
        globalThis.fetch = originalFetch;
      }
    });

    it('downloads the image and saves to output dir', async () => {
      process.env.FIGMA_TOKEN = FAKE_TOKEN;
      process.env.FIGMA_FILE_KEY = FAKE_FILE_KEY;

      const pngBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]); // PNG header

      const originalFetch = globalThis.fetch;
      globalThis.fetch = (async (url: string | URL | Request) => {
        const urlStr = typeof url === 'string' ? url : url instanceof URL ? url.toString() : url.url;

        if (urlStr.includes('api.figma.com')) {
          return new Response(JSON.stringify({
            images: { [FAKE_NODE_ID]: 'https://figma-cdn.example.com/image.png' },
          }), { status: 200 });
        }
        if (urlStr.includes('figma-cdn.example.com')) {
          return new Response(pngBytes, { status: 200 });
        }
        return new Response('Not found', { status: 404 });
      }) as unknown as typeof fetch;

      try {
        const { exportFigmaPng } = await import('../figma-export');
        const result = await exportFigmaPng(FAKE_NODE_ID, { outputDir: TEST_OUTPUT_DIR });

        expect(result.success).toBe(true);
        expect(result.outputPath).toContain('figma.png');

        // Verify file was written
        const written = await readFile(resolve(TEST_OUTPUT_DIR, 'figma.png'));
        expect(new Uint8Array(written)).toEqual(pngBytes);
      } finally {
        globalThis.fetch = originalFetch;
      }
    });

    it('returns error result when API returns non-200', async () => {
      process.env.FIGMA_TOKEN = FAKE_TOKEN;
      process.env.FIGMA_FILE_KEY = FAKE_FILE_KEY;

      const originalFetch = globalThis.fetch;
      globalThis.fetch = (async () => {
        return new Response(JSON.stringify({ status: 403, err: 'Invalid token' }), { status: 403 });
      }) as unknown as typeof fetch;

      try {
        const { exportFigmaPng } = await import('../figma-export');
        const result = await exportFigmaPng(FAKE_NODE_ID, { outputDir: TEST_OUTPUT_DIR });

        expect(result.success).toBe(false);
        expect(result.skipped).toBe(false);
        expect(result.reason).toContain('403');
      } finally {
        globalThis.fetch = originalFetch;
      }
    });

    it('returns error result when API returns null image URL', async () => {
      process.env.FIGMA_TOKEN = FAKE_TOKEN;
      process.env.FIGMA_FILE_KEY = FAKE_FILE_KEY;

      const originalFetch = globalThis.fetch;
      globalThis.fetch = (async () => {
        return new Response(JSON.stringify({
          images: { [FAKE_NODE_ID]: null },
        }), { status: 200 });
      }) as unknown as typeof fetch;

      try {
        const { exportFigmaPng } = await import('../figma-export');
        const result = await exportFigmaPng(FAKE_NODE_ID, { outputDir: TEST_OUTPUT_DIR });

        expect(result.success).toBe(false);
        expect(result.skipped).toBe(false);
        expect(result.reason).toContain('No image URL');
      } finally {
        globalThis.fetch = originalFetch;
      }
    });

    it('returns error result when image download fails', async () => {
      process.env.FIGMA_TOKEN = FAKE_TOKEN;
      process.env.FIGMA_FILE_KEY = FAKE_FILE_KEY;

      const originalFetch = globalThis.fetch;
      globalThis.fetch = (async (url: string | URL | Request) => {
        const urlStr = typeof url === 'string' ? url : url instanceof URL ? url.toString() : url.url;

        if (urlStr.includes('api.figma.com')) {
          return new Response(JSON.stringify({
            images: { [FAKE_NODE_ID]: 'https://figma-cdn.example.com/image.png' },
          }), { status: 200 });
        }
        // Image download fails
        return new Response('Server error', { status: 500 });
      }) as unknown as typeof fetch;

      try {
        const { exportFigmaPng } = await import('../figma-export');
        const result = await exportFigmaPng(FAKE_NODE_ID, { outputDir: TEST_OUTPUT_DIR });

        expect(result.success).toBe(false);
        expect(result.reason).toContain('download');
      } finally {
        globalThis.fetch = originalFetch;
      }
    });

    it('handles network errors gracefully', async () => {
      process.env.FIGMA_TOKEN = FAKE_TOKEN;
      process.env.FIGMA_FILE_KEY = FAKE_FILE_KEY;

      const originalFetch = globalThis.fetch;
      globalThis.fetch = (async () => {
        throw new Error('Network failure');
      }) as unknown as typeof fetch;

      try {
        const { exportFigmaPng } = await import('../figma-export');
        const result = await exportFigmaPng(FAKE_NODE_ID, { outputDir: TEST_OUTPUT_DIR });

        expect(result.success).toBe(false);
        expect(result.skipped).toBe(false);
        expect(result.reason).toContain('Network failure');
      } finally {
        globalThis.fetch = originalFetch;
      }
    });
  });
});
