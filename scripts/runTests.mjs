// Lanza Vitest desde la ruta con sus mayúsculas reales. VS Code abre la terminal con la unidad
// en minúscula ("c:") y, en ese caso, Vitest carga sus módulos dos veces y fallan todos los tests.
// Uso: npm test

import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const root = realpathSync.native(path.join(import.meta.dirname, ".."));
const vitestCli = path.join(root, "node_modules", "vitest", "vitest.mjs");
const { status } = spawnSync(process.execPath, [vitestCli, "run", ...process.argv.slice(2)], { cwd: root, stdio: "inherit" });
process.exitCode = status ?? 1;
