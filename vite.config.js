import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Add before using library
// require("buffer");

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
})
