import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // 어느 경로에 올려도 동작하도록 상대 경로로 묶는다
  server: { port: 8791 },
  build: { chunkSizeWarningLimit: 900 },
});
