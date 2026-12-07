import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // De originele handleiding staat buiten de app-map (../source); die mag de dev-server serveren.
  server: { fs: { allow: ['..'] } },
})
