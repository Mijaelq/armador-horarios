import { defineConfig } from 'vite';

// Relative asset paths work both at a GitHub Pages project subpath
// and at the root of a Cloudflare Pages site.
export default defineConfig({ base: './' });
