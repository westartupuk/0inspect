import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    config: 'src/config.ts',
    'api/app': 'src/api/app.ts',
    'api/pages': 'src/api/pages.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  target: 'node18',
  external: ['next', 'react', 'react-dom', '@0inspect/runtime', '@0inspect/babel-plugin'],
});
