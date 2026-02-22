const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'usuarios.db');

let db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Error abriendo base de datos:', err.message);
  } else {
    console.log('Conectado a la base de datos SQLite');
    inicializarBD();
  }
});

function inicializarBD() {
  db.serialize(() => {
    // Crear tabla de usuarios si no existe
    db.run(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        identificacion TEXT UNIQUE NOT NULL,
        fotoPerfil TEXT DEFAULT 'default.png',
        fechaCreacion DATETIME DEFAULT CURRENT_TIMESTAMP,
        email TEXT,
        telefono TEXT
      )
    `, (err) => {
      if (err) {
        console.error('Error creando tabla:', err.message);
      } else {
        console.log('Tabla de usuarios lista');
      }
    });
  });
}

// Obtener todos los usuarios
function obtenerUsuarios(callback) {
  db.all('SELECT * FROM usuarios ORDER BY fechaCreacion DESC', [], callback);
}

// Obtener un usuario por ID
function obtenerUsuarioPorId(id, callback) {
  db.get('SELECT * FROM usuarios WHERE id = ?', [id], callback);
}

// Agregar nuevo usuario
function agregarUsuario(datos, callback) {
  const { nombre, identificacion, email, telefono } = datos;
  db.run(
    'INSERT INTO usuarios (nombre, identificacion, email, telefono) VALUES (?, ?, ?, ?)',
    [nombre, identificacion, email || '', telefono || ''],
    function(err) {
      if (err) {
        callback(err);
      } else {
        callback(null, { id: this.lastID, ...datos });
      }
    }
  );
}

// Actualizar usuario
function actualizarUsuario(id, datos, callback) {
  const { nombre, identificacion, email, telefono } = datos;
  db.run(
    'UPDATE usuarios SET nombre = ?, identificacion = ?, email = ?, telefono = ? WHERE id = ?',
    [nombre, identificacion, email || '', telefono || '', id],
    function(err) {
      if (err) {
        callback(err);
      } else {
        callback(null, { id, ...datos });
      }
    }
  );
}

// Actualizar foto de perfil
function actualizarFotoPerfil(id, nombreFoto, callback) {
  db.run(
    'UPDATE usuarios SET fotoPerfil = ? WHERE id = ?',
    [nombreFoto, id],
    function(err) {
      if (err) {
        callback(err);
      } else {
        callback(null);
      }
    }
  );
}

// Eliminar usuario
function eliminarUsuario(id, callback) {
  db.run('DELETE FROM usuarios WHERE id = ?', [id], callback);
}

module.exports = {
  db,
  obtenerUsuarios,
  obtenerUsuarioPorId,
  agregarUsuario,
  actualizarUsuario,
  actualizarFotoPerfil,
  eliminarUsuario
};
