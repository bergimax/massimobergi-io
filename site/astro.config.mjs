import { defineConfig } from 'astro/config';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseEnv } from 'node:util';
import { parseVat } from './vat.mjs';

// Stop a malformed Partita IVA before Astro creates dist/ (one-line message, exit code 1).
// The value comes from the shell or from a git-ignored .env file; it is never stored here.
// Same files and precedence as Vite's loadEnv (.env < .env.local < .env.[mode] < .env.[mode].local < shell),
// read with Node's built-in parser so the config does not import the undeclared `vite` package.
function readDotenv(mode) {
  let env = {};
  for (const name of ['.env', '.env.local', `.env.${mode}`, `.env.${mode}.local`]) {
    try {
      env = { ...env, ...parseEnv(readFileSync(join(process.cwd(), name), 'utf8')) };
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  return env;
}

try {
  const env = { ...readDotenv(process.env.NODE_ENV ?? 'production'), ...process.env };
  parseVat(env.PUBLIC_VAT_NUMBER);
} catch (error) {
  console.error(`error: ${error.message}`);
  process.exit(1);
}

// Static output only (AD-001). No UI framework, no adapter.
export default defineConfig({
  site: 'https://massimobergi.io',
  output: 'static',
  trailingSlash: 'always',
  // Astro 7 defaults to compressHTML: 'jsx' (strips spaces between inline elements); keep the 6.x behaviour.
  compressHTML: true,
  build: {
    // One stylesheet, inlined in the page: no extra request, no render-blocking file.
    inlineStylesheets: 'always',
  },
  devToolbar: { enabled: false },
});
