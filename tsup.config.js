import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
  },
  format: ['esm', 'cjs'],
  outDir: 'dist',
  clean: true,
  dts: true,
  sourcemap: false,
  splitting: false,
  treeshake: true,
  minify: true,
});
