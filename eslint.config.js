import js from '@eslint/js';
import tseslint from 'typescript-eslint';
export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'public/sw.js', 'tests/e2e/**'] },
  js.configs.recommended, ...tseslint.configs.recommended,
  { rules: { '@typescript-eslint/no-explicit-any': 'off', '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }], 'no-empty': ['error', { allowEmptyCatch: true }], '@typescript-eslint/no-unused-expressions': 'off', 'no-useless-escape': 'off', 'prefer-const': 'warn', 'no-case-declarations': 'off' } },
);
