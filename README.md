# Sistema de Administración de Usuarios

Una aplicación web moderna para administrar usuarios con base de datos integrada. Permite crear, editar, eliminar usuarios y gestionar sus fotos de perfil.

## 🚀 Características

✅ **Agregar usuarios** - Crea nuevos usuarios con nombre, identificación, email y teléfono
✅ **Editar usuarios** - Modifica la información de usuarios existentes
✅ **Eliminar usuarios** - Elimina usuarios de forma segura con confirmación
✅ **Foto de perfil** - Sube y actualiza fotos de perfil de usuarios
✅ **Búsqueda en tiempo real** - Busca usuarios por nombre o identificación
✅ **Base de datos SQLite** - Almacenamiento persistente de datos
✅ **API REST** - API completa para todas las operaciones
✅ **Interfaz responsiva** - Funciona en desktop, tablet y móvil
✅ **Validaciones** - Validación de datos en cliente y servidor

## 📋 Requisitos

- Node.js (v14 o superior)
- npm (v6 o superior)

## 📦 Instalación

1. **Clonar o descargar el proyecto:**
```bash
cd Aplicacion-Administracion-Usuarios
```

2. **Instalar dependencias:**
```bash
npm install
```

Esto instalará:
- **express** - Framework web
- **sqlite3** - Base de datos
- **body-parser** - Parser de cuerpos HTTP
- **cors** - Soporte CORS
- **multer** - Carga de archivos

## ▶️ Iniciar la aplicación

```bash
npm start
```

O directamente:
```bash
node server.js
```

La aplicación estará disponible en: **http://localhost:3000**

## 🎯 Uso

### Agregar un usuario
1. Rellena el formulario con los datos del usuario:
   - **Nombre** (requerido)
   - **Número de identificación** (requerido, único)
   - **Email** (opcional)
   - **Teléfono** (opcional)
   - **Foto de perfil** (opcional, JPG/PNG/GIF, máx 5MB)
2. Haz clic en "Guardar Usuario"

### Editar un usuario
1. Haz clic en el botón "Editar" en la tarjeta del usuario
2. El formulario se rellenará con los datos actuales
3. Haz los cambios necesarios
4. Haz clic en "Guardar Usuario"
5. (Opcional) Actualiza la foto de perfil

### Eliminar un usuario
1. Haz clic en el botón "Eliminar" en la tarjeta del usuario
2. Confirma la eliminación en el modal
3. El usuario será eliminado permanentemente

### Buscar usuarios
- Usa el campo de búsqueda para filtrar usuarios por nombre o identificación
- La búsqueda es en tiempo real mientras escribes

## 📁 Estructura del proyecto

```
Aplicacion-Administracion-Usuarios/
├── public/                 # Archivos públicos (frontend)
│   ├── index.html         # Página principal
│   ├── style.css          # Estilos
│   ├── script.js          # Lógica del frontend
│   └── uploads/           # Carpeta de fotos de perfil (se crea automáticamente)
├── server.js              # Servidor Express
├── database.js            # Configuración de base de datos SQLite
├── package.json           # Dependencias del proyecto
└── usuarios.db            # Base de datos SQLite (se crea automáticamente)
```

## 🔌 API REST Endpoints

### Obtener todos los usuarios
```
GET /api/usuarios
```
Respuesta: Array de usuarios

### Obtener un usuario específico
```
GET /api/usuarios/:id
```
Parámetros: `id` (número)
Respuesta: Objeto usuario

### Crear un nuevo usuario
```
POST /api/usuarios
Content-Type: application/json

{
  "nombre": "Juan Pérez",
  "identificacion": "123456789",
  "email": "juan@example.com",
  "telefono": "+34 600 000 000"
}
```

### Actualizar un usuario
```
PUT /api/usuarios/:id
Content-Type: application/json

{
  "nombre": "Juan Carlos Pérez",
  "identificacion": "123456789",
  "email": "juan@example.com",
  "telefono": "+34 600 000 001"
}
```

### Subir foto de perfil
```
POST /api/usuarios/:id/foto
Content-Type: multipart/form-data

[Archivo de imagen]
```
Formatos soportados: JPG, PNG, GIF
Tamaño máximo: 5MB

### Eliminar un usuario
```
DELETE /api/usuarios/:id
```

## 🗄️ Estructura de la base de datos

### Tabla: usuarios

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | INTEGER | ID único (clave primaria) |
| nombre | TEXT | Nombre del usuario |
| identificacion | TEXT | Número de identificación (único) |
| fotoPerfil | TEXT | Nombre del archivo de foto |
| fechaCreacion | DATETIME | Fecha de creación |
| email | TEXT | Correo electrónico |
| telefono | TEXT | Número de teléfono |

## 🎨 Características de diseño

- **Interfaz moderna** con gradientes atractivos
- **Diseño responsive** que se adapta a cualquier pantalla
- **Transiciones suaves** para mejor experiencia de usuario
- **Modales intuitivosn** para confirmaciones
- **Tarjetas de usuario** con diseño limpio y profesional
- **Validaciones en tiempo real**

## 🛡️ Seguridad

- Validación de datos en servidor y cliente
- Protección contra identificaciones duplicadas
- Límite de tamaño de archivo para imágenes
- CORS habilitado para desarrollo
- Sanitización de nombres de archivo

## 📝 Notas

- La base de datos SQLite se crea automáticamente en la primera ejecución
- Las fotos de perfil se guardan en la carpeta `public/uploads/`
- El identificación de usuario debe ser único
- Se recomienda hacer copias de seguridad de la base de datos `usuarios.db`

## 🚀 Despliegue

Para desplegar en producción:

1. Asegúrate de tener Node.js instalado en el servidor
2. Sube los archivos del proyecto
3. Ejecuta `npm install` en el servidor
4. Inicia el servidor con `npm start`
5. Configura un proxy inverso (Nginx/Apache) si es necesario

## 📄 Licencia

Este proyecto está disponible bajo licencia MIT.

## 👨‍💻 Autor

Creado como una aplicación de ejemplo para administración de usuarios.

---

¿Preguntas o problemas? Revisa los logs de la consola para más información sobre errores.

## 📢 Despliegue en GitHub Pages (sitio estático)

Este repositorio incluye una versión estática preparada para GitHub Pages en la carpeta `docs/`.

- Nota importante: GitHub Pages únicamente sirve contenido estático. Las rutas de la API (`/api/usuarios`, subida de fotos, base de datos SQLite, etc.) NO funcionarán en GitHub Pages. Para que la funcionalidad completa funcione necesitas desplegar `server.js` en un servidor (Heroku, Vercel, Azure, VPS, etc.) o crear una API separada.

Pasos rápidos para publicar desde la carpeta `docs/`:

1. Empuja tus cambios al repositorio remoto en GitHub.
2. Ve a la página del repositorio en GitHub → `Settings` → `Pages`.
3. En `Source` selecciona `Branch: main` (o la rama principal que uses) y en la opción de carpeta selecciona `/docs`.
4. Guarda los cambios; pocos minutos después tu sitio estará disponible en `https://<tu-usuario>.github.io/<tu-repo>/`.

Alternativa (automatizar con npm): puedes usar el paquete `gh-pages` para publicar en la rama `gh-pages`. Eso requiere agregar dependencias y scripts en `package.json`.

Modo demo incluido:
- El frontend en `docs/` detecta si la API no responde y entra en un "modo demo" usando `localStorage`.
- Esto permite probar creación/edición/eliminación de usuarios localmente en el navegador cuando no hay backend.

Si quieres que te prepare un flujo de despliegue automático (GitHub Actions) o que configure `gh-pages` en `package.json`, dime y lo añado.
