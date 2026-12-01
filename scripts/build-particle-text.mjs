import { build } from 'esbuild';

await build({
  entryPoints: ['src/particle-text-demo.jsx', 'src/particle-wordmark.jsx', 'src/hero-fold.jsx'],
  bundle: true,
  format: 'esm',
  jsx: 'automatic',
  minify: true,
  define: { 'process.env.NODE_ENV': '"production"' },
  legalComments: 'linked',
  outdir: 'dist'
});
