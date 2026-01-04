import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { copyFileSync } from 'fs'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-extractor',
      buildStart() {
        // Copy extractor to public directory during build
        const src = path.resolve(__dirname, '../extractor/extractor.js')
        const dest = path.resolve(__dirname, 'public/extractor/extractor.js')
        try {
          copyFileSync(src, dest)
        } catch (err) {
          // Create directory if it doesn't exist
          const fs = require('fs')
          fs.mkdirSync(path.dirname(dest), { recursive: true })
          copyFileSync(src, dest)
        }
      }
    }
  ],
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