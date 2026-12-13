import js from '@eslint/js';
import globals from 'globals';
import playwright from 'eslint-plugin-playwright';
import prettier from 'eslint-config-prettier';

export default [
  { ignores: ['node_modules/', 'playwright-report/', 'test-results/', 'blob-report/'] },
  js.configs.recommended,
  playwright.configs['flat/recommended'],
  { languageOptions: { globals: globals.node } },
  prettier, // keep last so it can switch off conflicting rules
];
