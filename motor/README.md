# Trama v4 — Generador Estático Multi-Sector (Node 18+ ESM)

Motor determinista e idempotente **sin dependencias externas** para generar sitios web estáticos completos en segundos mediante formulario rápido, texto estructurado, CSV o JSON de Apify.

## Arquitectura v4

- **4 sectores y Schema.org:** `talleres` (`AutoRepair`), `peluqueria` (`HairSalon`), `reformas` (`HomeAndConstructionBusiness`), `negocio` (`LocalBusiness`).
- **4 layouts estructurales:** `editorial`, `taller-directo`, `bento-tecnico`, `impacto-split`.
- **6 paletas WCAG AA (>= 4.5:1)** + soporte para color de acento personalizado con cálculo de contraste automático.
- **4 pares de tipografías Google Fonts** y **3 estilos de borde** (`recto`, `suave`, `redondeado`).
- **Contenido editable y secciones activables:** textos de hero, sobre nosotros, servicios, pasos, FAQs, contacto y botón flotante.
- **SEO dinámico:** título personalizado, `theme-color`, `og:image`, JSON-LD y favicon SVG dinámico con iniciales.

## Estructura

```text
motor/
├── data/
│   ├── talleres.csv         # (opcional, ignorado en git) entrada por lotes
│   └── clientes.json        # (opcional, ignorado en git) salida de ingestar.mjs
├── overrides/               # JSON por sitio (<id>.json) para promover a modo prod
├── shared/imagenes/         # 12 fotografías optimizadas (<190 KB)
├── src/
│   ├── packs/index.mjs      # Catálogos por sector + Schema.org
│   ├── lib/                 # normalizar (isomórfico), validar-datos, tema, seo, textos-legales
│   ├── shared/              # estilos.css y app.js compartidos
│   └── templates/taller.mjs # 4 layouts + aviso legal, privacidad, cookies y 404
├── tests/motor.test.mjs     # Suite unitaria nativa (node --test)
├── dist-demos/              # Salida compilada en modo borrador (noindex)
├── ingestar.mjs             # Paso 1: CSV/Apify JSON → clientes.json
├── generar.mjs              # Paso 2: Build dual (--modo=demo | --modo=prod)
└── verificar.mjs            # Paso 3: QA fail-fast (WCAG AA, OG, cookies, peso <300KB, JSON-LD)
```

## Uso por CLI

```bash
# Ejecutar pipeline completo
npm run motor:todo

# Ejecutar tests unitarios nativos
npm run motor:test

# Añadir un lote nuevo sin duplicados ni pisar los anteriores
node motor/ingestar.mjs --entrada=peluquerias.csv --fusionar --sector=peluqueria --campana=pelus --excluir-con-web

# Publicar webs en public/<slug>/ (dominio fijo https://generador-webs-adam.pages.dev)
npm run motor:publicar -- web-generator-backup.json

# Generar borradores
node motor/generar.mjs --modo=demo --url-base=https://generador-webs-adam.pages.dev
node motor/verificar.mjs --modo=demo

# Promover un sitio a producción en un dominio externo opcional
node motor/generar.mjs --modo=prod --cliente=<slug-o-id> --url-base=https://misitio.es
```
