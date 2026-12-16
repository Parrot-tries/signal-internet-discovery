import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// `vite build --mode pages` builds for GitHub Pages, which serves the site from
// https://<user>.github.io/signal-internet-discovery/. Local dev, preview and CI
// keep the root base `/`.
export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? '/signal-internet-discovery/' : '/',
  plugins: [react(), tailwindcss()],
}));
