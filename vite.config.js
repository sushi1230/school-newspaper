import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  base: '/',
  resolve: {
    alias: {
      'firebase/firestore': path.resolve('./src/lib/shims/firestore.js'),
      'firebase/auth':      path.resolve('./src/lib/shims/auth.js'),
      'firebase/storage':   path.resolve('./src/lib/shims/storage.js'),
      'firebase/app':       path.resolve('./src/lib/shims/app.js'),
      'firebase/functions': path.resolve('./src/lib/shims/functions.js'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          supabase: ['@supabase/supabase-js'],
          react: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
})
