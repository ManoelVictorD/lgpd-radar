import js from '@eslint/js';

export default [
  // Ignora globais: objeto só com `ignores` (se misturado com outras
  // chaves, o ESLint não o trata como ignore global e passa a lintar
  // o dist/ gerado pelo build).
  { ignores: ['tests/carga.k6.js', 'dist/**', 'node_modules/**'] },
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        window: 'readonly',
        document: 'readonly',
        navigator: 'readonly',
        fetch: 'readonly',
        console: 'readonly',
        URL: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',
        requestAnimationFrame: 'readonly',
        performance: 'readonly',
      },
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      // A39/A69: zero mensagens no console do navegador — sem exceção
      // para warn/error no código do app (scripts Node têm override abaixo).
      'no-console': 'error',
    },
  },
  {
    files: ['tests/**/*.js'],
    languageOptions: {
      globals: {
        describe: 'readonly',
        it: 'readonly',
        expect: 'readonly',
      },
    },
  },
  // scripts/console-check.mjs (A39) roda no Node 24, não no navegador:
  // precisa das globais do Node (process, WebSocket nativo, setTimeout).
  // O console.log é a saída do próprio script — não é log de app.
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: {
      globals: {
        process: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        WebSocket: 'readonly',
        fetch: 'readonly',
        console: 'readonly',
        URL: 'readonly',
      },
    },
    rules: {
      'no-console': 'off',
    },
  },
];
