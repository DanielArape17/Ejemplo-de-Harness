import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

// Códigos ANSI para colores en consola
const RED = '\x1b[31m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const NC = '\x1b[0m';

const ok = (msg: string) => console.log(`${GREEN}[OK]${NC}    ${msg}`);
const warn = (msg: string) => console.log(`${YELLOW}[WARN]${NC}  ${msg}`);
const fail = (msg: string) => console.log(`${RED}[FAIL]${NC}  ${msg}`);

let exitCode = 0;

// Resolución de rutas (asumiendo que el script está en .agents/init.ts)
const AGENTS_DIR = __dirname;
const ROOT_DIR = path.join(AGENTS_DIR, '..');

console.log("── 1. Verificando entorno (Node.js) ─────────────────────");

const nodeVersion = process.version;
const nodeMajor = parseInt(nodeVersion.replace('v', '').split('.')[0], 10);

if (nodeMajor < 18) {
  fail(`Se requiere Node.js >= 18 para Next.js (Actual: ${nodeVersion})`);
  process.exit(1);
}
ok(`Node.js -> ${nodeVersion}`);

console.log("\n── 2. Verificando archivos base del monorepo ────────────");

const requiredPaths = [
  ".agents/AGENTS.md",
  ".agents/progress/current.md",
  "iaThinking",
  "backend",
  "frontend"
];

requiredPaths.forEach(relPath => {
  const fullPath = path.join(ROOT_DIR, relPath);
  if (!fs.existsSync(fullPath)) {
    fail(`Falta directorio o archivo base: ${relPath}`);
    exitCode = 1;
  } else {
    ok(`Existe ${relPath}`);
  }
});

console.log("\n── 3. Validando feature_list.json ───────────────────────");

interface Feature {
  id: string;
  status: string;
  [key: string]: any;
}

interface FeatureList {
  features?: Feature[];
}

const featureListPath = path.join(AGENTS_DIR, 'feature_list.json');

if (!fs.existsSync(featureListPath)) {
  warn("feature_list.json no existe. El Planner debe crearlo.");
} else {
  try {
    const rawData = fs.readFileSync(featureListPath, 'utf8');
    const data: FeatureList = JSON.parse(rawData);

    if (!data.features || data.features.length === 0) {
      warn("feature_list.json está vacío.");
    } else {
      const validStatuses = ['pending', 'in_progress', 'done', 'blocked'];
      const inProgress = data.features.filter(f => f.status === 'in_progress');

      if (inProgress.length > 1) {
        fail(`Hay ${inProgress.length} features en in_progress (máximo 1)`);
        exitCode = 1;
      }

      let statusError = false;
      for (const f of data.features) {
        if (!validStatuses.includes(f.status)) {
          fail(`Estado inválido en feature ${f.id}: ${f.status}`);
          statusError = true;
          exitCode = 1;
        }
      }

      if (!statusError && inProgress.length <= 1) {
        ok(`feature_list.json válido (${data.features.length} features)`);
      }
    }
  } catch (e: any) {
    fail(`feature_list.json inválido: ${e.message}`);
    exitCode = 1;
  }
}

console.log("\n── 4. Verificando Backend (Express/Mongoose) ────────────");

const backendDir = path.join(ROOT_DIR, 'backend');
if (fs.existsSync(path.join(backendDir, 'package.json'))) {
  try {
    execSync('npm run build', { cwd: backendDir, stdio: 'ignore' });
    ok("Build de TypeScript exitoso");
  } catch (e) {
    fail("Error de compilación TypeScript en el Backend");
    exitCode = 1;
  }

  try {
    // Usa --if-present para no fallar si no hay script de test configurado aún
    execSync('npm run test --if-present', { cwd: backendDir, stdio: 'ignore' });
    ok("Todos los tests del backend pasan (o no hay tests definidos)");
  } catch (e) {
    fail("Hay tests rotos en el backend");
    exitCode = 1;
  }
} else {
  warn("Carpeta backend/package.json no existe todavía");
}

console.log("\n── 5. Verificando Frontend (Next.js) ────────────────────");

const frontendDir = path.join(ROOT_DIR, 'frontend');
if (fs.existsSync(path.join(frontendDir, 'package.json'))) {
  try {
    execSync('npm run build', { cwd: frontendDir, stdio: 'ignore' });
    ok("Build de Next.js exitoso (TypeScript y ESLint válidos)");
  } catch (e) {
    fail("Error en el Frontend: La interfaz no compila o incumple reglas de ESLint/TS");
    exitCode = 1;
  }
} else {
  warn("Carpeta frontend/package.json no existe todavía");
}

console.log("\n── 6. Resumen ───────────────────────────────────────────");

if (exitCode === 0) {
  ok("Entorno listo. Puedes empezar a trabajar.");
} else {
  fail("Entorno NO está listo. Resuelve los errores antes de avanzar.");
}

process.exit(exitCode);