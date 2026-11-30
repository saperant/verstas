import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  worker: { format: 'es' },
  plugins: [
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Verstas – tekniikan laskurit ja taulukot',
        short_name: 'Verstas',
        description:
          'Tekniikan laskurit ja taulukkokirja: matematiikka, fysiikka, kemia, materiaalit, koneenosat, koneistus, hitsaus, rakentaminen, LVI, sähkö, elektroniikka, hydrauliikka, automaatio, akustiikka, radio, 3D-tulostus, ajoneuvot, veneily, puutarha, elintarvikkeet ja vertailutyökalu. Toimii offline.',
        lang: 'fi',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#f6f3ee',
        theme_color: '#9a4f17',
        categories: ['utilities', 'productivity', 'education', 'reference'],
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: 'Katkaisu', url: './#/rakentaminen/katkaisu' },
          { name: 'Sähkö', url: './#/sahko' },
          { name: 'Matematiikka', url: './#/matematiikka' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
      },
    }),
  ],
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
