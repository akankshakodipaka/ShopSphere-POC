import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The dev server runs on port 5173. Every backend service must allow this origin in its CORS settings.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 }
});
