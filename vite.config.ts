import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Разбиваем тяжёлые зависимости в отдельные чанки
        manualChunks(id: string) {
          if (
            id.includes('node_modules/react-dom') ||
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-router')
          ) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/recharts') || id.includes('node_modules/d3-')) {
            return 'vendor-charts';
          }
          if (id.includes('node_modules/@tanstack')) {
            return 'vendor-table';
          }
          if (id.includes('node_modules/radix-ui') || id.includes('node_modules/lucide-react')) {
            return 'vendor-ui';
          }
          // faker вынесен в отдельный чанк — при подключении реального API его можно будет удалить
          if (id.includes('node_modules/@faker-js')) {
            return 'vendor-faker';
          }
        },
      },
    },
  },
});
