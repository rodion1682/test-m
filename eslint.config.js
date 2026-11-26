import js from '@eslint/js'
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'
import pluginVue from 'eslint-plugin-vue'
import globals from 'globals'

export default [
  {
    name: 'app/files-to-ignore',
    ignores: [
      '**/dist*/**',
      'coverage/**',
      'storybook-static/**',
      'playwright-report/**',
      'test-results/**',
      '.storybook/static/mockServiceWorker.js',
    ],
  },
  js.configs.recommended,
  ...pluginVue.configs['flat/essential'],
  {
    files: ['src/**/*.{js,vue}', 'e2e/**/*.js', '.storybook/**/*.js'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['*.config.js', 'e2e/**/*.js', '.storybook/main.js'],
    languageOptions: { globals: globals.node },
  },
  {
    files: [
      'src/pages/HomePage/components/HeroSection/*.vue',
      'src/pages/HomePage/HomePage.vue',
    ],
    rules: {
      'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
    },
  },
  skipFormatting,
]
