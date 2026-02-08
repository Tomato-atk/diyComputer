import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  base: '/admin/',
  server: {
    port: 5174,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false
      }
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // 将Vue核心依赖打包成一个chunk
          vue: ['vue', 'vue-router'],
          // 将Element Plus打包成一个chunk
          'element-plus': ['element-plus'],
          // 将自己的代码按模块打包成不同的chunk
          dashboard: ['src/modules/dashboard/index.vue'],
          hardware: ['src/modules/hardware/index.vue'],
          users: ['src/modules/users/index.vue'],
          orders: ['src/modules/orders/index.vue'],
          login: ['src/modules/login/index.vue']
        }
      }
    },
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    } as any
  }
})
