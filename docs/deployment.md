# Publicación del MVP

La aplicación es estática. `npm ci` instala dependencias y `npm run build` genera `dist/`. Vite utiliza rutas relativas para funcionar tanto debajo de una ruta de proyecto de GitHub Pages como en un dominio raíz.

## GitHub Pages

Para un repositorio público, configurar GitHub Pages con una acción de compilación y publicación del directorio `dist/`. Mantener `main` como rama de producción. La URL tendrá el formato `https://<cuenta>.github.io/<repositorio>/`.

## Cloudflare Pages

Conectar únicamente el repositorio de este proyecto desde Workers & Pages. Seleccionar `main`, comando `npm run build` y directorio `dist`. La integración acepta repositorios privados y públicos, y publica la aplicación estática.

El catálogo provisional I-2027 será contenido públicamente visible en el sitio desplegado. No debe confundirse con una oferta oficial.
