import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
    plugins: [react()],
    base: '/leetcode-118-pascals-triangle/',
    server: {
        port: 54321
    }
});
