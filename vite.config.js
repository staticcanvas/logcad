import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import terser from '@rollup/plugin-terser';
import { defineConfig, version as viteVersion } from 'vite';
import dts from 'vite-plugin-dts';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const name = pkg.name.split('/').pop();
const packageRoot = join('dist', name);
const bundleRoot = join(packageRoot, 'dist');
const banner = `/**
 * ${name} v${pkg.version}
 * ${pkg.description}
 * @Author ${pkg.author.name}
 * @License ${pkg.license}
 * @Homepage ${pkg.homepage}
 * @CompiledWith Vite v${viteVersion}
 * @Repository ${pkg.repository.url.replace(/^git\+/, '')}
 */`;

const bundle = (format, suffix, minified = false) => ({
  format,
  name,
  entryFileNames: `${name}${suffix}`,
  exports: 'named',
  plugins: [
    terser({
      compress: minified,
      mangle: minified,
      format: { beautify: !minified, comments: false, preamble: banner },
    }),
  ],
});

export default defineConfig({
  build: {
    outDir: bundleRoot,
    emptyOutDir: true,
    sourcemap: true,
    target: 'es2015',
    minify: false,
    lib: { entry: `src/${name}.js`, name },
    rollupOptions: {
      output: [
        bundle('umd', '.js'),
        bundle('umd', '.min.js', true),
        bundle('es', '.esm.js'),
        bundle('es', '.esm.min.js', true),
        bundle('cjs', '.cjs'),
      ],
    },
  },
  plugins: [
    dts({
      outDir: join(packageRoot, 'src'),
      tsconfigPath: './tsconfig.json',
      afterBuild() {
        copyFileSync(
          join(packageRoot, 'src', `${name}.d.ts`),
          join(packageRoot, 'src', `${name}.d.cts`)
        );
      },
    }),
    {
      name: 'stage-package',
      writeBundle() {
        mkdirSync(join(packageRoot, 'src'), { recursive: true });
        copyFileSync('README-npm.md', join(packageRoot, 'README.md'));
        copyFileSync('LICENSE', join(packageRoot, 'LICENSE'));
        copyFileSync('jsr.jsonc', join(packageRoot, 'jsr.jsonc'));
        const source = readFileSync(`src/${name}.js`, 'utf8');
        writeFileSync(
          join(packageRoot, 'src', `${name}.js`),
          `// @ts-self-types="./${name}.d.ts"\n${source}`
        );
        const { scripts: _scripts, devDependencies: _devDeps, ...manifest } = pkg;
        manifest.files = ['dist', `src/${name}.js`, `src/${name}.d.ts`, `src/${name}.d.cts`];
        writeFileSync(join(packageRoot, 'package.json'), JSON.stringify(manifest, null, 2) + '\n');
      },
    },
  ],
});
