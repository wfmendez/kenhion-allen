import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier/flat';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  globalIgnores([
    '.claude/worktrees/**',
    '.next/**',
    'node_modules/**',
    'coverage/**',
    '.lighthouseci/**',
    'playwright-report/**',
    'test-results/**',
    'next-env.d.ts',
  ]),
]);
