import { defineConfig, type Plugin } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/*
 * The v1 game was written as classic <script> files that share one global scope.
 * Until every part is ported to TypeScript, this plugin joins the remaining legacy
 * files (in their original order) into ONE ES module, so they keep sharing names.
 * Ported parts are imported at the top of that module instead (see LEGACY_IMPORTS).
 */
export const LEGACY_FILES = ['art', 'core', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'en', 'ui'];
const LEGACY_IMPORTS = [
  "import { $, W, H, clamp, I, inMap, hash, vnoise, T, WATER, ter, depth, elev, reg, GL, VO, LK, riverX, isEast, regionOf, CAMP, BY, BX, POS, clearArea, NOOBJ, MEADOW, genObjs } from '/src/world/island.ts';",
  "import { saveGame, loadGame, wipeGame } from '/src/engine/save.ts';",
  "import { terrainGL } from '/src/render/bridge.ts';",
  "import { FixedClock, QualityGovernor } from '/src/engine/loop.ts';",
  "import { DAY, DUSK, TIDE_P, tideAt, tideRisingAt, floodedAt } from '/src/engine/time.ts';",
  "import { findPath } from '/src/engine/path.ts';",
  "import { voiceHelpHtml } from '/src/ui/voiceHelp.ts';",
  "import { Music } from '/src/audio/music.ts';",
  "import * as SB from '/src/render/storybook.ts';",
  "import * as PG from '/src/engine/progress.ts';",
  "import * as R from '/src/puzzles/rules.ts';",
  "import { GRADES } from '/src/content/grades.ts';",
];
const ID = 'virtual:lysoe-legacy';

function legacy(): Plugin {
  let debug = false;
  return {
    name: 'lysoe-legacy',
    configResolved(c) { debug = c.command === 'serve' || !!process.env.LYSOE_DEBUG; },
    resolveId: (id) => (id === ID ? '\0' + ID : null),
    load(id) {
      if (id !== '\0' + ID) return null;
      const parts = LEGACY_FILES.map((f) => {
        const p = resolve(import.meta.dirname, 'src/legacy', f + '.js');
        this.addWatchFile(p);
        return `\n/* ===== legacy/${f}.js ===== */\n` + readFileSync(p, 'utf8').replace(/^'use strict';/, '');
      });
      // Dev/test builds only: lets automated tests reach the game's internals.
      const hook = debug ? '\nconst __R = R, __PG = PG;\nwindow.__lysoEval = (code) => { const R = __R, PG = __PG; return eval(code); };\n' : '';
      return LEGACY_IMPORTS.join('\n') + parts.join('\n') + hook;
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [legacy()],
  build: { target: 'es2020', chunkSizeWarningLimit: 1500 },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});
