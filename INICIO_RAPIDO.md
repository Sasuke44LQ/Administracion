# 🚀 Guía de Inicio Rápido

## Pasos para ejecutar la aplicación

### Paso 1: Abrir la terminal
Abre PowerShell o Command Prompt en la carpeta del proyecto:
```
cd Aplicacion-Administracion-Usuarios
```

### Paso 2: Instalar dependencias
```
npm install
```
Esto descargará e instalará todas las librerías necesarias (puede tardar 1-2 minutos).

### Paso 3: Iniciar el servidor
```
npm start
```

### Paso 4: Abrir en el navegador
Ve a tu navegador web y abre:
```
http://localhost:3000
```

¡Listo! Ya puedes empezar a administrar usuarios.

---

## Solución de problemas

### Error: "npm no reconocido"
- Node.js no está instalado
- Descarga e instala desde: https://nodejs.org/

### Error: "SQLite no encontrado"
- Las dependencias no se instalaron correctamente
- Ejecuta: `npm install` nuevamente

### El servidor no inicia
- Verifica que el puerto 3000 esté disponible
- O cambia el puerto en `server.js`

### Las imágenes no se cargan
- Asegúrate de que la carpeta `public/uploads/` existe
- Verifica permisos de lectura/escritura

---

## Comandos útiles

- **Iniciar aplicación**: `npm start`
- **Instalar dependencias**: `npm install`
- **Detener servidor**: Presiona `Ctrl + C`

¡Disfruta usando la aplicación!
