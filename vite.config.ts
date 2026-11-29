import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  base: '/',
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        resume: path.resolve(__dirname, 'resume.html'),
        blog: path.resolve(__dirname, 'blog/index.html'),
        postCompounding: path.resolve(__dirname, 'blog/compounding-cost/index.html'),
        postGpu: path.resolve(__dirname, 'blog/gpu-walkthrough/index.html'),
        postOod: path.resolve(__dirname, 'blog/ood-checklist/index.html'),
      },
    },
  },
})
