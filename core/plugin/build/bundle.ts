/**
 * esbuild bundler for Figma plugin
 * Outputs IIFE format to plugin/code.js
 */
import { build, context } from 'esbuild';
import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const isDev = process.env.NODE_ENV === 'development';
const isWatch = process.argv.includes('--watch');

// Read extractor scripts for injection
function readExtractor(filename: string): string {
  try {
    return readFileSync(resolve(__dirname, `../../../extractor/${filename}`), 'utf-8');
  } catch {
    console.warn(`Warning: ${filename} not found, using placeholder`);
    return `// ${filename} not found`;
  }
}

const extractorCode = readExtractor('extractor.js');
const extractorReactCode = readExtractor('extractor-react.js');

// Escape for safe embedding in template literals
function escapeForTemplateLiteral(code: string): string {
  return code.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
}

const buildOptions = {
  entryPoints: [resolve(__dirname, '../src/main.ts')],
  bundle: true,
  format: 'iife' as const,
  globalName: 'plugin',
  outfile: resolve(__dirname, '../../../plugin/code.js'),
  minify: !isDev,
  // Dev: inline map for debugging. Prod: no map at all — the release artifact is
  // committed and a sourcemap would expose the full original TypeScript. Emitting
  // 'linked' here would also leave a //# sourceMappingURL comment pointing at a
  // file that is deliberately not shipped.
  sourcemap: isDev ? ('inline' as const) : false,
  target: 'es6',
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'production'),
  },
  plugins: [
    {
      name: 'extractor-injector',
      setup(build: any) {
        build.onLoad({ filter: /ui-controller\.ts$/ }, async (args: any) => {
          let contents = readFileSync(args.path, 'utf-8');
          const escapedHtml = escapeForTemplateLiteral(extractorCode);
          const escapedReact = escapeForTemplateLiteral(extractorReactCode);
          // Use function replacer to avoid $ special handling in String.replace
          contents = contents.replace(
            /const EXTRACTOR_CODE = `[^`]*`;/,
            () => `const EXTRACTOR_CODE = \`${escapedHtml}\`;`
          );
          contents = contents.replace(
            /const EXTRACTOR_REACT_CODE = `[^`]*`;/,
            () => `const EXTRACTOR_REACT_CODE = \`${escapedReact}\`;`
          );
          return { contents, loader: 'ts' };
        });
      },
    },
  ],
};

/**
 * Dev-only gating for ui.html.
 *
 * Sections between these markers are stripped from production builds. The markers
 * were silently lost once before (9c4c440), which let the diagnose CLI's localhost
 * WebSocket bridge ship in production builds for ~10 commits while the build still
 * reported success. So the invariants below assert on the OUTCOME (what the emitted
 * file contains), not on whether the regex happened to match.
 */
const DEV_ONLY_START = '__DEV_ONLY_START__';
const DEV_ONLY_END = '__DEV_ONLY_END__';

/** Patterns that must never survive into a production ui.html. */
const PROD_FORBIDDEN: Array<{ pattern: RegExp; why: string }> = [
  { pattern: /ws:\/\/localhost/i, why: 'dev WebSocket bridge (diagnose CLI) endpoint' },
  { pattern: /new WebSocket/, why: 'dev WebSocket bridge (diagnose CLI) client' },
  { pattern: /__DEV_ONLY_/, why: 'unstripped dev-only marker' },
];

function countOccurrences(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
}

function failBuild(message: string): never {
  console.error(`\n✖ plugin build check failed:\n  ${message}\n`);
  process.exit(1);
}

/**
 * Process ui.html: copy source to plugin output, stripping __DEV_ONLY__ sections in production.
 */
function processUiHtml(): void {
  const srcPath = resolve(__dirname, '../src/ui.html');
  const outPath = resolve(__dirname, '../../../plugin/ui.html');
  const src = readFileSync(srcPath, 'utf-8');

  // Markers must be balanced regardless of build mode — an unbalanced pair means
  // the regex below would strip the wrong span or nothing at all.
  const startCount = countOccurrences(src, DEV_ONLY_START);
  const endCount = countOccurrences(src, DEV_ONLY_END);
  if (startCount !== endCount) {
    failBuild(
      `Unbalanced dev-only markers in ${srcPath}: ` +
        `${startCount} × ${DEV_ONLY_START} vs ${endCount} × ${DEV_ONLY_END}.`,
    );
  }

  let html = src;

  if (!isDev) {
    // Strip lines between __DEV_ONLY_START__ and __DEV_ONLY_END__ markers (inclusive)
    html = html.replace(
      /^.*__DEV_ONLY_START__.*$\n([\s\S]*?)^.*__DEV_ONLY_END__.*$\n?/gm,
      '',
    );

    // If markers were present, stripping must have removed something. This catches
    // a regex that silently stops matching after an edit to the markers or the
    // surrounding formatting.
    if (startCount > 0 && html.length >= src.length) {
      failBuild(
        `Found ${startCount} dev-only section(s) but stripping removed nothing. ` +
          `The strip regex no longer matches the marker formatting.`,
      );
    }

    // The real gate: whatever the mechanism did, the emitted file must be clean.
    for (const { pattern, why } of PROD_FORBIDDEN) {
      const match = html.match(pattern);
      if (match) {
        const line = html.slice(0, match.index ?? 0).split('\n').length;
        failBuild(
          `Production ui.html contains ${why} — matched ${pattern} at line ${line}. ` +
            `Wrap it in ${DEV_ONLY_START} / ${DEV_ONLY_END}.`,
        );
      }
    }
  }

  writeFileSync(outPath, html);

  const stripped = src.length - html.length;
  console.log(
    isDev
      ? `ui.html: copied (dev, ${startCount} dev-only section(s) retained)`
      : `ui.html: copied (prod, ${startCount} dev-only section(s) stripped, ${stripped} bytes removed)`,
  );
}

/**
 * Figma's sentinel for "this plugin makes no network requests". Note this is a
 * one-element list containing the string "none" — an EMPTY allowedDomains array is
 * rejected by Figma at load time with "Invalid value for allowedDomains", because
 * the manifest spec requires at least one pattern whenever networkAccess is present.
 */
const NO_NETWORK_ACCESS = 'none';

/**
 * Validates the parts of the manifest Figma will reject at load time, so a bad
 * manifest fails the build instead of failing when someone imports the plugin.
 */
function validateManifest(manifest: any, srcPath: string): void {
  const net = manifest.networkAccess;
  if (!net) return;

  const domains = net.allowedDomains;
  if (!Array.isArray(domains) || domains.length === 0) {
    failBuild(
      `networkAccess.allowedDomains must contain at least one pattern ` +
        `(${srcPath}). To block all network access use ["${NO_NETWORK_ACCESS}"] — ` +
        `Figma rejects an empty array with "Invalid value for allowedDomains".`,
    );
  }

  // `reasoning` is required when allowedDomains contains "*" or a local/dev server.
  const needsReasoning = domains.some(
    (d: string) => d === '*' || /localhost|127\.0\.0\.1/i.test(d),
  );
  if (needsReasoning && !net.reasoning) {
    failBuild(
      `networkAccess.reasoning is required when allowedDomains includes "*" or a ` +
        `local/dev server (${srcPath}).`,
    );
  }

  // "none" is a whole-list sentinel — it cannot be combined with real domains.
  if (domains.includes(NO_NETWORK_ACCESS) && domains.length > 1) {
    failBuild(
      `networkAccess.allowedDomains mixes "${NO_NETWORK_ACCESS}" with other patterns ` +
        `(${srcPath}). "${NO_NETWORK_ACCESS}" must be the only entry.`,
    );
  }
}

/**
 * Process manifest.json: copy source to plugin output, removing dev-only network
 * access in production.
 *
 * `devAllowedDomains` is only honored when a plugin runs from local development, so
 * leaving it in a published manifest is harmless at runtime — but it advertises a
 * localhost WebSocket to anyone reviewing the plugin, and the code that would use it
 * is stripped from prod builds anyway (see processUiHtml). So prod gets a manifest
 * with no localhost reference at all, and dev keeps the diagnose CLI working.
 */
function processManifest(): void {
  const srcPath = resolve(__dirname, '../src/manifest.json');
  const outPath = resolve(__dirname, '../../../plugin/manifest.json');
  const manifest = JSON.parse(readFileSync(srcPath, 'utf-8'));

  validateManifest(manifest, srcPath);

  if (!isDev) {
    delete manifest.networkAccess?.devAllowedDomains;

    const serialized = JSON.stringify(manifest);
    if (/localhost|127\.0\.0\.1|ws:\/\//i.test(serialized)) {
      failBuild(
        `Production manifest.json still references a local/dev endpoint. ` +
          `Move it under networkAccess.devAllowedDomains in ${srcPath}.`,
      );
    }

    const domains: string[] = manifest.networkAccess?.allowedDomains ?? [];
    const blocksAllNetwork =
      domains.length === 1 && domains[0] === NO_NETWORK_ACCESS;
    if (!blocksAllNetwork) {
      // Not fatal — but this plugin is expected to make no network requests, so any
      // real domain should be a deliberate, reviewed change.
      console.warn(
        `⚠ manifest.json declares allowedDomains: ${JSON.stringify(domains)} — ` +
          `confirm this is intended and that reasoning is accurate.`,
      );
    }
  }

  writeFileSync(outPath, JSON.stringify(manifest, null, 2) + '\n');

  const domains: string[] = manifest.networkAccess?.allowedDomains ?? [];
  const netSummary =
    domains.length === 1 && domains[0] === NO_NETWORK_ACCESS
      ? 'no network access'
      : `allowedDomains: ${JSON.stringify(domains)}`;
  console.log(
    isDev
      ? `manifest.json: copied (dev, ${netSummary}, devAllowedDomains retained)`
      : `manifest.json: copied (prod, ${netSummary}, devAllowedDomains removed)`,
  );
}

async function runBuild() {
  processUiHtml();
  processManifest();

  if (isWatch) {
    const ctx = await context(buildOptions);
    await ctx.watch();
    console.log('Watching for changes...');
  } else {
    const result = await build(buildOptions);
    console.log(`Build ${isDev ? '(dev)' : '(prod)'} complete:`, result);
  }
}

runBuild().catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});
