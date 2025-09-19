module.exports = {
  root: true,
  extends: ['@repo/eslint-config/base.js'],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: true,
  },
  rules: {
    // Add any root-level rules here
  },
  ignorePatterns: [
    'node_modules/',
    'dist/',
    '.next/',
    '*.config.js',
    '*.config.ts',
  ],
};