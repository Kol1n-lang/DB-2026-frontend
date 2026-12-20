import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // Разрешаем внешние хосты для доступа с мобильных устройств и внешних ссылок
      allowedHosts: [
        'impolitely-supreme-booklouse.cloudpub.ru',
        'localhost',
        '127.0.0.1',
        '.cloudpub.ru', // разрешить все поддомены cloudpub.ru
      ],
      // Позволяем доступ с других устройств в сети
      host: '0.0.0.0',
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});