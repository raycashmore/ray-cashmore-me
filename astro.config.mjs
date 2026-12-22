// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';
import varlockAstroIntegration from '@varlock/astro-integration';

// https://astro.build/config
export default defineConfig({
  adapter: vercel(),
  integrations: [varlockAstroIntegration(), react()],
  vite: {
    plugins: [tailwindcss()]
  }
});
