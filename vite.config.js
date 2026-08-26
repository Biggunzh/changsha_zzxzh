import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 静态部署友好：相对 base，产物可直接丢任意静态托管
export default defineConfig({
  plugins: [vue()],
  base: './',
  server: { host: true, port: 5173 },
  build: {
    target: 'es2017',
    cssCodeSplit: true,
    assetsInlineLimit: 2048,
    rollupOptions: {
      output: {
        manualChunks: undefined
      }
    }
  }
})
