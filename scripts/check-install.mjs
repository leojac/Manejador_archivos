// Instalación limpia y verificada. Copiar a scripts/ y correr: node scripts/check-install.mjs
// Falla si: hay otro lockfile, hay versiones vulnerables de Vite, `npm ci` emite avisos,
// `npm audit` reporta cualquier hallazgo, o un compose de desarrollo publica puertos a la red.
// Excepciones de avisos: .npm-warnings-allow (un texto por línea; `#` para anotar el motivo).
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const errors = [];
const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : '');

// Primera versión corregida por rama (CVE-2026-140097 y avisos de Vitest).
// Al salir un aviso nuevo, se actualiza aquí.
const FIXED = {
  vite: {
    4: null,
    5: null,
    6: '6.4.6',
    7: '7.3.8',
    '8.0': null,
    8.1: '8.1.7',
    8.2: '8.2.6',
    8.3: '8.3.7',
  },
  rolldown: { 1.1: '1.1.7', 1.2: '1.2.18', 1.3: '1.3.1' },
  vitest: { 4: '4.1.12' },
  '@vitest/coverage-v8': { 4: '4.1.12' },
};

const older = (a, b) => a.localeCompare(b, 'en', { numeric: true }) < 0;

// 1. Un solo gestor de paquetes.
for (const file of ['pnpm-lock.yaml', 'yarn.lock', 'bun.lock', 'bun.lockb']) {
  if (existsSync(file)) errors.push(`Lockfile de otro gestor: ${file}`);
}

// 2. Versiones en el lockfile, incluidas las copias anidadas.
if (!existsSync('package-lock.json')) {
  errors.push('Falta package-lock.json');
} else {
  const { packages = {} } = JSON.parse(read('package-lock.json'));
  for (const [path, { version }] of Object.entries(packages)) {
    const name = path.split('node_modules/').pop();
    if (!path || !version || !Object.hasOwn(FIXED, name)) continue;
    const [major, minor] = version.split('.');
    const table = FIXED[name];
    const key = `${major}.${minor}` in table ? `${major}.${minor}` : major;
    if (!(key in table)) continue;
    const fixed = table[key];
    if (fixed === null || older(version, fixed)) {
      errors.push(
        `${path}@${version} vulnerable (${fixed ? `usar >= ${fixed}` : 'cambiar de rama'})`,
      );
    }
  }
}

// 3. Puertos de desarrollo solo en loopback.
for (const file of readdirSync('.').filter((f) => /^(docker-)?compose.*\.ya?ml$/.test(f))) {
  if (file.includes('prod')) continue;
  for (const line of read(file).split('\n')) {
    const port = line.match(/^\s*-\s*['"]?([^'"#]*(?:\d|\}):(?:\d|\$)[^'"#]*)/)?.[1].trim();
    if (port && !port.startsWith('127.0.0.1:') && !/^[./~]/.test(port)) {
      errors.push(`${file}: puerto expuesto a la red: ${port}`);
    }
  }
}

// 4 y 5. Instalación desde cero sin avisos, y auditoría.
function npm(command) {
  const result = spawnSync(`npm ${command}`, {
    shell: true,
    encoding: 'utf8',
    env: { ...process.env, HUSKY: '0' },
  });
  const output = `${result.stdout}${result.stderr}`;
  process.stdout.write(output);
  return { status: result.status, output };
}

if (errors.length === 0) {
  const allowed = read('.npm-warnings-allow')
    .split('\n')
    .map((line) => line.split('#')[0].trim())
    .filter(Boolean);
  const install = npm('ci --prefer-online --no-fund --no-audit');
  if (install.status !== 0) errors.push('npm ci falló');
  for (const line of install.output.split('\n')) {
    if (/^npm (warn|WARN)/.test(line) && !allowed.some((text) => line.includes(text))) {
      errors.push(line);
    }
  }
  if (npm('audit --audit-level=low').status !== 0) errors.push('npm audit reporta hallazgos');
}

if (errors.length > 0) {
  console.error(`\nInstalación NO limpia:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('\nInstalación limpia.');
