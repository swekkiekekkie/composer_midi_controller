import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  // 5173 (Vite's default) is taken by another service on this machine.
  // PORT picks another port, so tests can run next to a server you're using.
  server: { port: Number(process.env.PORT ?? 5310), strictPort: true },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
