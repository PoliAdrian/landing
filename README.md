# sabalab.es · Landing personal de Adrián Sabater

Sitio estático ultraligero (`nginx:alpine`, sin paso de build, `mem_limit: 64m`) desplegado con auto-deploy en **Coolify** sobre `sabaserver`.

## Estructura del proyecto

- `projects.json` — Catálogo modular de aplicaciones y categorías.
- `assets/projects/` — Miniaturas de proyectos en formato `.webp` (`1200×675`, 16:9).
- `index.html`, `styles.css`, `app.js` — Portada de 3 secciones (Hero, CV y Aplicaciones).
- `nginx.conf`, `Dockerfile`, `.dockerignore` — Servidor web y revalidación de caché instantánea.

## Cómo actualizar las aplicaciones en segundos

No hace falta tocar `index.html` ni `styles.css`. Todo se gestiona desde `projects.json` (incluso directamente desde la web de GitHub):

### 1. Añadir un proyecto
Duplica un bloque dentro del array `"projects"` en `projects.json`:

```json
{
  "id": "miapp",
  "title": "Nombre del proyecto",
  "tag": "Categoría o evento",
  "category": "producto",
  "year": "2026",
  "tone": "periwinkle",
  "summary": "Descripción breve en una sola frase clara.",
  "stack": "Python · FastAPI · React",
  "image": "/assets/projects/miapp.webp",
  "url": "https://miapp.sabalab.es",
  "repo": "https://github.com/PoliAdrian/miapp",
  "monogram": "MA",
  "plateLabel": "miapp.sabalab.es",
  "order": 8,
  "hidden": false
}
```

- **Categorías válidas:** `"hackathon"`, `"ia"`, `"producto"` (definidas en `"categories"`).
- **Tonos disponibles:** `"periwinkle"`, `"terracotta"`, `"ochre"`, `"teal"`, `"sage"`, `"plum"`, `"pine"`.

### 2. Añadir o cambiar una foto
- Guarda la imagen en `assets/projects/<id>.webp` (recomendado `1200×675` en `.webp`, aunque también funcionan `.png` y `.jpg`) y pon la ruta en `"image"`.
- Si dejas `"image": ""` (o la imagen no existe), la tarjeta renderiza automáticamente una **lámina editorial** usando `monogram`, `plateLabel`, `stack` y `tone`.

### 3. Reordenar u ocultar proyectos
- **Reordenar:** cambia el número en `"order"` (`1` aparece primero).
- **Ocultar sin borrar:** cambia `"hidden": true`.
- **Eliminar:** borra el objeto del array `"projects"`.

## Despliegue automático (Coolify)

Cada `git push` a la rama `main` (o cada commit guardado desde GitHub.com) dispara el webhook de Coolify en `sabaserver`, reconstruye la imagen `nginx:alpine` en pocos segundos y publica los cambios en `https://sabalab.es`.

`nginx.conf` envía `Cache-Control: no-cache, must-revalidate` en `projects.json` y `public, max-age=0, must-revalidate` en imágenes y estáticos para que cualquier actualización se refleje de inmediato tras el despliegue.
