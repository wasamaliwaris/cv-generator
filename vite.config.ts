import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { atsDev } from './server/ats-vite.mjs';

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), atsDev({ ...loadEnv(mode, '.', ['ATS_', 'OPENAI_API_KEY']), ...process.env })],
  build: {
    // The PDF chunk is legitimately large (pdfjs-dist); warn only above 1 MB.
    chunkSizeWarningLimit: 1000,
    rollupOptions: { output: {
    // Tesseract loads its dictionary by language code; keep this one file's basename stable.
    assetFileNames: asset => asset.names.includes('eng.traineddata.gz') ? 'assets/ats-ocr/eng-v4-best-int/eng.traineddata.gz' : 'assets/[name]-[hash][extname]',
    // Split heavy, lazily-used code out of the initial bundle. The ATS
    // OCR (tesseract) and the PDF/DOCX readers are already dynamic-imported
    // at the point of use (see src/ats-ocr.ts and src/cv-file-import.ts);
    // manualChunks keeps each of them in one shared chunk instead of
    // duplicating it across the lazy-loaded routes that use them.
    // React itself goes in its own chunk so it can be cached separately
    // from app code. Everything else keeps Vite's default chunking.
    manualChunks(id) {
      if (!id.includes('node_modules')) return undefined;
      if (id.includes('tesseract')) return 'ocr';
      if (id.includes('pdfjs-dist')) return 'pdf';
      if (id.includes('fflate')) return 'docx';
      if (id.includes('/react-dom/') || id.includes('/react/') || id.includes('react-router')) return 'vendor-react';
      return undefined;
    },
  } } },
  server: { host: '0.0.0.0', allowedHosts: true },
}));
