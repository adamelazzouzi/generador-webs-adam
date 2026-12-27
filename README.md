# Web Generator

Desarrollado por Adam.

Estudio visual y motor estático **agnóstico** (sin IA, sin backend y sin dependencias externas) para crear, personalizar y publicar webs modernas y rápidas bajo `https://generador-webs-adam.pages.dev`.

## Qué incluye (v5)

- **4 arquitecturas responsive agnósticas**: `Editorial`, `Dossier`, `Bento oscuro` y `Portada full` (de 320px a escritorio, sin desbordamientos horizontales y menú móvil accesible).
- **10 paletas WCAG AA verificadas** (incluidos 2 modos oscuros: *Obsidiana y Lima* y *Medianoche y Cian*), color de acento propio con contraste automático, **6 pares tipográficos**, 3 estilos de borde, 4 texturas de fondo y densidad espacial.
- **Personalización total**: titular y subtítulo de portada, 3 métricas destacadas, servicios, proceso, testimonios opcionales, preguntas frecuentes, banner CTA final, lema del pie en columnas, fotos propias optimizadas, SEO y páginas legales (`Aviso legal`, `Privacidad`, `Cookies`, `404`).
- **4 métodos de creación**: formulario rápido con presets y ruta personalizada (`/<slug>`), notas en texto (`Clave: Valor`), lotes CSV/JSON e importación de `.trama.json`.
- **Guardado automático en IndexedDB**: con copia de seguridad completa en `.json` (proyectos, ajustes y fotos incluidas) y restauración en un clic.
- **Rutas autónomas `/<slug>`**: cada web se abre sola a pantalla completa en `https://generador-webs-adam.pages.dev/<slug>`, sin la interfaz del generador.

## Estructura del proyecto

```text
├── public/
│   ├── _headers          # Cabeceras de seguridad y caché para Cloudflare Pages
│   ├── _redirects        # Fallback SPA para la app (las webs en /<slug>/ tienen prioridad)
│   └── <slug>/           # Webs publicadas como HTML estático real (opcional)
├── src/
│   ├── components/       # Proyectos, Generar, Estudio, Motor, DemoPreview y SitioAutonomoView
│   ├── lib/              # Puente al motor, IndexedDB, rutas públicas, ZIP y optimizador de fotos
│   ├── assets/images/    # Imágenes base empaquetadas también en dist/
│   └── data/clientes.json# Biblioteca inicial vacía
├── motor/
│   ├── src/              # Motor isomórfico v5 (plantillas, estilos, temas, SEO y validación)
│   ├── shared/imagenes/  # Imágenes base para exportación CLI
│   ├── tests/            # Tests unitarios nativos con node:test
│   └── publicar.mjs      # Publica un backup o sitio en public/<slug>/
├── index.html
├── package.json
└── vite.config.ts
```

## Desarrollo local y verificación

```bash
npm install
npm run dev
```

Antes de subir cambios:

```bash
npm run motor:test
npm run lint
npm run build
```

## Subir a GitHub

1. Crea un repositorio vacío en GitHub (por ejemplo `web-generator`).
2. Desde la raíz del proyecto ejecuta:

```bash
git init
git add .
git commit -m "Versión inicial Web Generator v5"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/web-generator.git
git push -u origin main
```

(El archivo `.gitignore` ya excluye `node_modules/`, `dist/`, `.env*` y temporales.)

## Desplegar en Cloudflare Pages

1. Entra en el panel de Cloudflare → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Selecciona tu repositorio de GitHub y usa esta configuración:
   - **Project name**: `generador-webs-adam` (para obtener `https://generador-webs-adam.pages.dev`)
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Node version**: `18` o superior (variable `NODE_VERSION=20` recomendada)
3. Pulsa **Save and Deploy**.

Cada vez que hagas `git push` a `main`, Cloudflare Pages compilará y actualizará el sitio automáticamente.

## Cómo publicar webs en `https://generador-webs-adam.pages.dev/<slug>`

- **En tu navegador**: al crear una web (por ejemplo con ruta `web-1`), ya puedes abrirla sola a pantalla completa en `/web-1` desde **Proyectos** o **Estudio**.
- **Para todo el mundo (HTML estático real en Cloudflare Pages)**:
  1. Descarga el paquete **public/** desde **Motor** (todas las webs) o desde **Estudio → SEO / Legal** (una sola web), y descomprime la carpeta `public/` en la raíz del repositorio.
  2. O desde terminal usando el backup `.json` exportado en **Motor**:
     ```bash
     npm run motor:publicar -- web-generator-backup.json
     ```
  3. Haz commit y push a GitHub:
     ```bash
     git add public/
     git commit -m "Publicar webs"
     git push
     ```

Cloudflare Pages sirve primero las carpetas reales (`public/<slug>/index.html` y `public/<slug>/shared/`) antes de aplicar la regla SPA de `public/_redirects`, así que cada web carga completamente independiente en `https://generador-webs-adam.pages.dev/<slug>`.

## Próximo paso

Una vez desplegado en `https://generador-webs-adam.pages.dev`, convertir la app en **PWA instalable** en móvil.
