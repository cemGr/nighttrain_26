// @ts-check
import js from '@eslint/js';
import boundaries from 'eslint-plugin-boundaries';
import tseslint from 'typescript-eslint';

/**
 * Schichten (Abhängigkeiten zeigen nur nach innen):
 *   ui → application → domain,  adapters → ports → domain,  main (Composition Root) → alles
 */
const layers = [
  { type: 'domain', pattern: 'app/src/domain' },
  { type: 'ports', pattern: 'app/src/ports' },
  { type: 'application', pattern: 'app/src/application' },
  { type: 'adapters', pattern: 'app/src/adapters' },
  { type: 'ui', pattern: 'app/src/ui' },
  { type: 'main', pattern: 'app/src/main.tsx', mode: 'file' },
];

const allow = (from, to) => ({
  from: { element: { type: from } },
  allow: { to: { element: { types: to } } },
});

export default tseslint.config(
  {
    ignores: [
      'dist',
      'coverage',
      'site',
      'node_modules',
      'test-results',
      'playwright-report',
      'app/tests/fixtures',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    languageOptions: { ecmaVersion: 2023, sourceType: 'module' },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      eqeqeq: ['error', 'always'],
      'no-console': ['error', { allow: ['warn', 'error'] }],
    },
  },
  {
    files: ['app/src/**/*.{ts,tsx}'],
    ignores: ['app/src/**/*.test.{ts,tsx}', 'app/src/test/**'],
    plugins: { boundaries },
    settings: {
      'boundaries/elements': layers,
      'import/resolver': { node: { extensions: ['.ts', '.tsx', '.js'] } },
    },
    rules: {
      'boundaries/dependencies': [
        2,
        {
          default: 'disallow',
          policies: [
            allow('domain', ['domain']),
            allow('ports', ['domain', 'ports']),
            allow('application', ['domain', 'ports', 'application']),
            allow('adapters', ['domain', 'ports', 'adapters']),
            allow('ui', ['domain', 'application', 'ui']),
            allow('main', ['domain', 'ports', 'application', 'adapters', 'ui']),
          ],
        },
      ],
    },
  },
  {
    files: ['tools/**/*.ts', '*.config.ts', 'app/tests/**/*.ts'],
    rules: { 'no-console': 'off' },
  },
);
