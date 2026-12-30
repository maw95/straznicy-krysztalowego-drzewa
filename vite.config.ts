import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Connect, Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

/**
 * "Zgłoś błąd" in the game posts the save file (setup, actions, reports) here; the dev and
 * preview servers write it to bug-reports/ so it can be replayed with `make report`.
 */
function bugReports(): Plugin {
  const handler: Connect.NextHandleFunction = (req, res, next) => {
    if (req.method !== 'POST' || !req.url?.endsWith('/__bug-report')) return next();
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        const save = JSON.parse(body);
        const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
        const file = join('bug-reports', `${stamp}-ziarno-${Number(save.setup?.seed) || 0}.json`);
        mkdirSync('bug-reports', { recursive: true });
        writeFileSync(file, JSON.stringify(save, null, 1));
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ file }));
      } catch {
        res.statusCode = 400;
        res.end('{}');
      }
    });
  };
  return {
    name: 'bug-reports',
    configureServer: (server) => void server.middlewares.use(handler),
    configurePreviewServer: (server) => void server.middlewares.use(handler),
  };
}

/**
 * Every game played on the development server is kept as a file in rozgrywki/ (the browser's own journal forgets the moves of older games): the set-up, all the
 * moves and the commit whose rules it was played by. `make gry` studies them (scripts/gry.ts).
 */
function playedGames(): Plugin {
  const git = (...args: string[]) => {
    try {
      return execFileSync('git', args, { encoding: 'utf8' }).trim();
    } catch {
      return '';
    }
  };
  const handler: Connect.NextHandleFunction = (req, res, next) => {
    if (req.method !== 'POST' || !req.url?.endsWith('/__game')) return next();
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        const game = JSON.parse(body);
        const file = join('rozgrywki', `${String(game.startedAt).slice(0, 19).replace(/[^0-9]+/g, '-')}-${Number(game.save.setup.seed) || 0}.json`);
        mkdirSync('rozgrywki', { recursive: true });
        // The rules may change between the start of a game and its end: the commit of the latest write counts, `dirty` = the engine had changes not committed.
        writeFileSync(file, JSON.stringify({ ...game, source: 'local', commit: git('rev-parse', '--short', 'HEAD'), dirty: git('status', '--porcelain', 'src/engine') !== '' }));
        res.end('{}');
      } catch {
        res.statusCode = 400;
        res.end('{}');
      }
    });
  };
  return { name: 'played-games', configureServer: (server) => void server.middlewares.use(handler) };
}

/**
 * asset-hashes.json in the built game: the hash of every picture, sound and model. The service worker (public/sw.js) compares it with the one of the version
 * before and forgets only the files that changed, so a new release does not make players download everything again.
 */
function assetHashes(): Plugin {
  let out = 'dist';
  return {
    name: 'asset-hashes',
    apply: 'build',
    configResolved: (config) => void (out = config.build.outDir),
    closeBundle() {
      const hashes: Record<string, string> = {};
      for (const file of readdirSync('public/assets', { recursive: true, withFileTypes: true })) {
        if (!file.isFile() || /\.(html|js|css)$/.test(file.name)) continue;
        const path = join(file.parentPath, file.name);
        hashes[path.replace(/^public\//, '')] = createHash('sha1').update(readFileSync(path)).digest('base64url').slice(0, 8);
      }
      writeFileSync(join(out, 'asset-hashes.json'), JSON.stringify(hashes));
    },
  };
}

const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };

export default defineConfig({
  base: './',
  // The game version (package.json), shown in the main menu.
  define: { __APP_VERSION__: JSON.stringify(version) },
  plugins: [react(), bugReports(), playedGames(), assetHashes()],
  build: {
    rollupOptions: {
      output: {
        // Rarely changing parts get their own files, so a returning player keeps them cached after a release.
        manualChunks: (id) => {
          if (id.includes('tuningAuto')) return 'tuning';
          if (id.includes('CHANGELOG.md') || id.includes('/src/i18n/en/changelog')) return undefined;
          // The English dictionary, fetched only for English (src/main.tsx).
          if (id.includes('/src/i18n/en/')) return 'english';
          // The translator itself is used by the game in both languages: kept out of the dictionary's file (else Polish players download it too).
          if (id.includes('/src/i18n/')) return 'i18n';
          if (id.includes('node_modules/react')) return 'react';
          return undefined;
        },
      },
    },
  },
  test: {
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    // UI tests play whole games click by click.
    testTimeout: 30000,
  },
});
