# El Método · PWA

App de productividad personal — ahora convertida en Progressive Web App.

## 📦 Archivos del proyecto

```
el-metodo/
├── index.html              ← La app completa
├── manifest.json           ← Metadatos de la PWA
├── sw.js                   ← Service Worker (caché + notificaciones)
├── icon-192.png            ← Icono Android home
├── icon-512.png            ← Icono splash screen
├── icon-maskable.png       ← Icono adaptativo Android
├── apple-touch-icon.png    ← Icono iPhone
└── favicon-32.png          ← Icono pestaña navegador
```

## 🚀 Cómo subirlo a GitHub Pages (gratis, en 10 minutos)

### 1. Crear cuenta de GitHub (si no tienes)
Ve a https://github.com y regístrate.

### 2. Crear un repositorio nuevo
- Click en el botón verde **"New"** (arriba a la izquierda) o ve a https://github.com/new
- **Repository name:** `el-metodo` (o el nombre que quieras)
- Visibility: **Public** (los repos públicos son gratis con GitHub Pages)
- Marca **"Add a README file"**
- Click **"Create repository"**

### 3. Subir los archivos
Hay dos formas:

**Forma fácil (web):**
1. En el repositorio recién creado, click en **"Add file"** → **"Upload files"**.
2. **Arrastra todos los archivos** de esta carpeta (index.html, manifest.json, sw.js, los .png).
3. Abajo, click en **"Commit changes"**.

**Forma con Git (si lo conoces):**
```bash
git clone https://github.com/TU_USUARIO/el-metodo.git
cd el-metodo
# copiar todos los archivos aquí
git add .
git commit -m "Initial PWA"
git push
```

### 4. Activar GitHub Pages
1. En el repositorio, ve a **Settings** (engranaje arriba).
2. En el menú lateral izquierdo, click en **"Pages"**.
3. En "Source" elige **"Deploy from a branch"**.
4. Branch: **"main"** y carpeta **"/ (root)"**.
5. Click **"Save"**.

Espera 1-2 minutos. GitHub te dará una URL tipo:
```
https://TU_USUARIO.github.io/el-metodo/
```

### 5. Abrirlo en el móvil
1. Abre esa URL en **Chrome (Android)** o **Safari (iPhone)**.
2. Una vez carga la app:
   - **Android (Chrome):** te aparecerá automáticamente un banner "Añadir a pantalla de inicio". Si no, abre el menú ⋮ → "Añadir a pantalla de inicio".
   - **iPhone (Safari):** pulsa el botón compartir ⬆️ → desliza hasta encontrar "Añadir a pantalla de inicio" → "Añadir".
3. El icono aparece en tu pantalla de inicio como una app más.

## ✨ Qué tendrás al final

- **Icono propio** en la pantalla de inicio.
- **Se abre como app** (sin barra de navegador encima).
- **Funciona offline** una vez has cargado la app por primera vez.
- **Notificaciones diarias** (con limitaciones, ver abajo).

## ⚠️ Limitaciones honestas

- **iPhone es estricto con PWAs.** Las notificaciones con la app totalmente cerrada solo funcionan bien si has tenido la app abierta en algún momento ese día. Para notificaciones 100% fiables con app cerrada en iOS, se necesitaría una app nativa (Swift/Objective-C).
- **Android funciona mejor.** Chrome en Android soporta casi todo: notificaciones, instalación, splash screen, modo offline.
- **El recordatorio diario funciona mientras la app esté abierta o suspendida** (no completamente cerrada). Si fuerzas el cierre, la notificación llega cuando vuelves a abrir.

## 🔄 Cómo actualizar la app

Cada vez que cambies algo en `index.html`:
1. Sube el archivo nuevo a GitHub (mismo proceso que la primera vez).
2. **Importante:** abre `sw.js` y cambia `const VERSION = 'metodo-v1';` a `'metodo-v2'`, `'metodo-v3'`, etc. Esto **fuerza** a los navegadores a refrescar el caché y servir tu nueva versión.

## ❓ Resolver problemas

**"No me sale el banner para instalar la app"**
- Verifica que la URL es **HTTPS** (todas las de GitHub Pages lo son).
- Recarga la página unas veces — Chrome necesita unos segundos para detectar que cumple los requisitos PWA.
- Algunos navegadores requieren que **interactúes** con la página antes de mostrar el banner.

**"Las notificaciones no llegan"**
- Comprueba que diste permiso (en el menú lateral, debe verse el toggle activado).
- En iOS, asegúrate de tener iOS 16.4+ (versiones anteriores no soportan notifs en PWA).

**"No me funciona offline"**
- La primera carga necesita internet. Después, debería cargar sin red.
- Si no, abre las DevTools → Application → Service Workers y comprueba que está activo.
