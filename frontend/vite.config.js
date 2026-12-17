import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Portul trebuie să rămână cel din CLIENT_URL (backend/.env), altfel CORS blochează cererile
  server: { port: 5173, strictPort: true },
})
