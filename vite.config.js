import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const isTest = mode === 'test' || mode === 'e2e'
  const backend = {
    target: env.VITE_PROXY_TARGET,
    changeOrigin: true,
    secure: false,
    cookieDomainRewrite: env.VITE_PROXY_COOKIE_DOMAIN || 'localhost',
  }

  return {
    plugins: [
      vue(),
      ...(command === 'serve' && !isTest ? [vueDevTools()] : []),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      watch: {
        ignored: [
          '**/{dist-e2e,storybook-static,test-results,playwright-report,coverage}/**',
        ],
      },
      proxy:
        env.VITE_PROXY_TARGET && !isTest
          ? { '/api': backend, '/sanctum': backend }
          : undefined,
    },
  }
})
