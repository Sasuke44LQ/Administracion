const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const {
  obtenerUsuarios,
  obtenerUsuarioPorId,
  agregarUsuario,
  actualizarUsuario,
  actualizarFotoPerfil,
  eliminarUsuario
} = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Configurar multer para cargar imágenes
const uploadDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'perfil-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (['.jpg', '.jpeg', '.png', '.gif'].includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten imágenes'));
    }
  }
});

// RUTAS API

// Obtener todos los usuarios
app.get('/api/usuarios', (req, res) => {
  obtenerUsuarios((err, usuarios) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(usuarios);
  });
});

// Obtener un usuario por ID
app.get('/api/usuarios/:id', (req, res) => {
  obtenerUsuarioPorId(req.params.id, (err, usuario) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.json(usuario);
  });
});

// Crear nuevo usuario
app.post('/api/usuarios', (req, res) => {
  const { nombre, identificacion, email, telefono } = req.body;
  
  if (!nombre || !identificacion) {
    return res.status(400).json({ error: 'Nombre e identificación son requeridos' });
  }
  
  agregarUsuario({ nombre, identificacion, email, telefono }, (err, usuario) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json(usuario);
  });
});

// Actualizar usuario
app.put('/api/usuarios/:id', (req, res) => {
  const { nombre, identificacion, email, telefono } = req.body;
  
  if (!nombre || !identificacion) {
    return res.status(400).json({ error: 'Nombre e identificación son requeridos' });
  }
  
  actualizarUsuario(req.params.id, { nombre, identificacion, email, telefono }, (err, usuario) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(usuario);
  });
});

// Cargar foto de perfil
app.post('/api/usuarios/:id/foto', upload.single('foto'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No se cargó imagen' });
  }
  
  const nombreFoto = req.file.filename;
  actualizarFotoPerfil(req.params.id, nombreFoto, (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ 
      mensaje: 'Foto actualizada',
      fotoPerfil: `/uploads/${nombreFoto}`
    });
  });
});

// Eliminar usuario
app.delete('/api/usuarios/:id', (req, res) => {
  eliminarUsuario(req.params.id, (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ mensaje: 'Usuario eliminado correctamente' });
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
