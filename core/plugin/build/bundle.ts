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
  sourcemap: isDev ? 'inline' as const : 'linked' as const,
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
