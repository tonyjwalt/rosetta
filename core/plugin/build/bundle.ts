/**
 * esbuild bundler for Figma plugin
 * Outputs IIFE format to plugin/code.js
 */
import { build, context } from 'esbuild';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const isDev = process.env.NODE_ENV === 'development';
const isWatch = process.argv.includes('--watch');

// Read extractor.js content for injection
let extractorCode = '// Extractor not found';
try {
  extractorCode = readFileSync(resolve(__dirname, '../../../extractor/extractor.js'), 'utf-8');
} catch {
  console.warn('Warning: extractor.js not found, using placeholder');
}

const buildOptions = {
  entryPoints: [resolve(__dirname, '../src/main.ts')],
  bundle: true,
  format: 'iife' as const,
  globalName: 'plugin',
  outfile: resolve(__dirname, '../../../plugin/code.js'),
  minify: !isDev,
  sourcemap: isDev ? 'inline' as const : 'linked' as const,
  target: 'es2020',
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'production'),
  },
  plugins: [
    {
      name: 'extractor-injector',
      setup(build: any) {
        build.onLoad({ filter: /ui-controller\.ts$/ }, async (args: any) => {
          let contents = readFileSync(args.path, 'utf-8');
          contents = contents.replace(
            /const EXTRACTOR_CODE = `[^`]*`;/,
            `const EXTRACTOR_CODE = \`${extractorCode.replace(/`/g, '\\`').replace(/\$/g, '\\$')}\`;`
          );
          return { contents, loader: 'ts' };
        });
      },
    },
  ],
};

async function runBuild() {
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
