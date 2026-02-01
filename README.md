# Frutería Leebit 

Proyecto React + TypeScript + Vite con una API local basada en `json-server` (archivo `db.json`). Este repositorio incluye datos de ejemplo para que cualquiera pueda clonar y ejecutar la aplicación localmente.

---

## Requisitos
- Node.js 18+ (u otra versión reciente)
- npm (o yarn/pnpm)

## Instalación
```bash
git clone <repo-url>
cd fruturbo
npm install
```

## Ejecutar en desarrollo (recomendado)
Tienes dos opciones:

1) Usar dos terminales (manual):
- Terminal A — API (json-server):
  ```bash
  npm run server
  # escucha en http://localhost:3001
  ```
- Terminal B — frontend (Vite):
  ```bash
  npm run dev
  # abre http://localhost:5173 (puede variar)
  ```

2) Usar un script que ejecuta ambos comandos a la vez:
```bash
npm run dev:all
```
Este script utiliza `concurrently` (instalado como devDependency) para ejecutar el servidor API y Vite en paralelo.

---

## Scripts útiles
- `npm run dev` — arranca Vite
- `npm run server` — arranca json-server (API local)
- `npm run dev:all` — arranca `server` y `dev` en paralelo
- `npm run build` — compila el proyecto
- `npm run preview` — preview del build

---

## Notas importantes
- `db.json` contiene los datos de ejemplo (productos, entradas, salidas). Si necesitas restablecer los datos, reemplaza o restaura desde Git.
- Por defecto la app utiliza `http://localhost:3001` para la API. Si cambias el puerto, actualiza `API_URL` dentro de `src/services/api.ts`.
- Algunos `id` en `db.json` están como strings; el frontend tolera esto, pero es recomendable normalizarlos si conectas otra API.

---

## Solución de problemas rápidos
- Si `npm run server` no arranca: instala `json-server` en devDependencies (`npm i -D json-server`) o globalmente.
- Si la app no muestra entradas nuevas: abre la consola del navegador y busca estas trazas:
  - `Entrada creada: {...}`
  - `Entradas: bump called after create - created id=...`
  - `RefreshContext.bump -> <n>`
  - `Dashboard.loadData: productos X entradas Y salidas Z`
- Si el puerto 3001 está ocupado, cambia el puerto del script `server`.

---

## Contribuir
- Añade un `PR` con una descripción breve.
- Respeta el estilo TypeScript/React del proyecto.

---

## App de Ontiveros Reyes