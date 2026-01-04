import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@plugin': path.resolve(__dirname, '../src')
    }
  },
  define: {
    // Handle Figma API globals for demo environment
    'figma': 'undefined',
    'global': 'globalThis'
  }
})