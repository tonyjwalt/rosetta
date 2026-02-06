import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { copyFileSync, mkdirSync } from 'fs'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-extractor',
      buildStart() {
        // Copy extractor to public directory during build
        const src = path.resolve(__dirname, '../../extractor/extractor.js')
        const dest = path.resolve(__dirname, 'public/extractor/extractor.js')
        try {
          mkdirSync(path.dirname(dest), { recursive: true })
          copyFileSync(src, dest)
        } catch (err) {
          console.warn('Could not copy extractor:', err.message)
        }
      }
    }
  ],
  define: {
    // Handle Figma API globals for demo environment
    'figma': 'undefined',
    'global': 'globalThis'
  }
})
