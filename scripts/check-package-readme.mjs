/** Check that registries receive the staged package and its intended README. */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { pathToFileURL } from 'node:url';

/** Reject root publication, stale artifacts, and the repository README. */
export function validateStagedReadme(projectRoot, packageRoot) {
  if (resolve(projectRoot) === resolve(packageRoot)) {
    throw new Error(
      'Publish the staged package with npm publish ./dist/logcad, not the repository root.'
    );
  }
  const source = JSON.parse(readFileSync(resolve(projectRoot, 'package.json'), 'utf8'));
  const staged = JSON.parse(readFileSync(resolve(packageRoot, 'package.json'), 'utf8'));
  if (source.name !== staged.name || source.version !== staged.version) {
    throw new Error(
      `Staged package ${staged.name}@${staged.version} does not match ${source.name}@${source.version}; rebuild first.`
    );
  }
  const expected = readFileSync(resolve(projectRoot, 'README-npm.md'));
  const actual = readFileSync(resolve(packageRoot, 'README.md'));
  if (!expected.length || !actual.equals(expected)) {
    throw new Error('Staged README.md must match the nonempty root README-npm.md for npm and JSR.');
  }
  for (const file of ['README.md', 'README-npm.md']) {
    const readme = readFileSync(resolve(projectRoot, file), 'utf8');
    if (
      /gitlab\.com\/staticcanvas\/logcad|staticcanvas\.gitlab\.io\/logcad|codecov\.io\/gl\/staticcanvas\/logcad|img\.shields\.io\/gitlab\//.test(
        readme
      )
    ) {
      throw new Error(
        `${file} contains GitLab links. Preserve the GitHub headers during release preparation.`
      );
    }
  }
  return staged;
}

/** Check the actual npm pack file listing, including every declared public entrypoint. */
export function validatePackedFiles(manifest, files) {
  const paths = new Set(files.map((file) => file.path));
  const required = new Set(['README.md', 'package.json', 'LICENSE']);
  const visit = (value) => {
    if (typeof value === 'string' && value.startsWith('./')) required.add(value.slice(2));
    else if (value && typeof value === 'object') Object.values(value).forEach(visit);
  };
  for (const field of ['main', 'module', 'browser', 'types', 'exports']) visit(manifest[field]);
  const missing = [...required].filter((path) => !paths.has(path));
  if (missing.length) {
    throw new Error(`npm package is missing required files at package root: ${missing.join(', ')}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const projectRoot = resolve(import.meta.dirname, '..');
  const packageRoot = resolve(process.argv[2] || 'dist/logcad');
  const manifest = validateStagedReadme(projectRoot, packageRoot);
  const npmCli = process.env.npm_execpath;
  const temporary = mkdtempSync(join(tmpdir(), 'logcad-npm-check-'));
  const run = (command, args, cwd = packageRoot) => {
    const result = spawnSync(command, args, { cwd, encoding: 'utf8' });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`${command} failed: ${result.stderr}`);
    return result.stdout;
  };

  try {
    const packed = JSON.parse(
      run(npmCli ? process.execPath : 'npm', [
        ...(npmCli ? [npmCli] : []),
        'pack',
        '--json',
        '--ignore-scripts',
        '--pack-destination',
        temporary,
      ])
    );
    if (packed.length !== 1) throw new Error('Expected exactly one staged npm package.');
    validatePackedFiles(manifest, packed[0].files);
    const tarball = join(temporary, packed[0].filename);
    const readme = spawnSync('tar', ['-xOf', tarball, 'package/README.md']);
    if (readme.error) throw readme.error;
    if (readme.status !== 0 || !readme.stdout.equals(readFileSync('README-npm.md'))) {
      throw new Error('Packaged README.md must match README-npm.md byte for byte.');
    }

    run('tar', ['-xf', tarball, '-C', temporary]);
    const extracted = join(temporary, 'package');
    const checkAPI = `
      if (typeof api.getDebugHistory !== 'function') {
        throw new Error('Missing history reader export.');
      }
      for (const name of ['logc', 'logd', 'logdrl']) {
        if (typeof api[name] !== 'function' || api[name] !== api.default[name]) {
          throw new Error('Missing or inconsistent export: ' + name);
        }
      }
    `;
    run(
      process.execPath,
      ['--input-type=module', '-e', `import * as api from '${manifest.name}'; ${checkAPI}`],
      extracted
    );
    run(
      process.execPath,
      ['-e', `const api = require('${manifest.name}'); ${checkAPI}`],
      extracted
    );
    for (const file of ['logcad.js', 'logcad.min.js']) {
      const browser = {};
      browser.window = browser;
      runInNewContext(readFileSync(join(extracted, 'dist', file), 'utf8'), browser);
      if (typeof browser.logcad?.getDebugHistory !== 'function') {
        throw new Error(`Missing UMD history reader in ${file}.`);
      }
      for (const name of ['logc', 'logd', 'logdrl']) {
        if (typeof browser[name] !== 'function' || browser[name] !== browser.logcad?.[name]) {
          throw new Error(`Missing UMD global ${name} in ${file}.`);
        }
      }
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
  console.log(
    `Packed README, entrypoints, ESM, CommonJS and UMD exports verified: ${manifest.name}@${manifest.version}`
  );
}
