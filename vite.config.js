import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { handleWeatherRequest } from './api/_weatherCore.js';

/**
 * Local development middleware that mirrors the Vercel serverless function
 * at /api/weather, so `npm run dev` works without `vercel dev`.
 * The OpenWeatherMap key is read from OPENWEATHER_API_KEY (no VITE_ prefix),
 * so it is never bundled into client code.
 */
function weatherDevProxy(env) {
  return {
    name: 'kau-eats-weather-dev-proxy',
    configureServer(server) {
      server.middlewares.use('/api/weather', async (req, res) => {
        const result = await handleWeatherRequest(env.OPENWEATHER_API_KEY);
        res.statusCode = result.status;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(result.body));
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), weatherDevProxy(env)],
    build: {
      // Split large vendor libraries into separately cached chunks.
      rolldownOptions: {
        output: {
          advancedChunks: {
            groups: [
              { name: 'firebase-firestore', test: /node_modules[\\/]@?firebase[\\/]firestore/ },
              { name: 'firebase-core', test: /node_modules[\\/]@?firebase[\\/](app|auth|util|component|logger|webchannel-wrapper)/ },
              { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
              { name: 'i18n', test: /node_modules[\\/](i18next|react-i18next)[\\/]/ },
            ],
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      include: ['tests/unit/**/*.test.{js,jsx}'],
    },
  };
});
