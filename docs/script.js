// Frontend con modo demo para GitHub Pages
// Elementos del DOM
const usuarioForm = document.getElementById('usuarioForm');
const usuarioIdInput = document.getElementById('usuarioId');
const nombreInput = document.getElementById('nombre');
const identificacionInput = document.getElementById('identificacion');
const emailInput = document.getElementById('email');
const telefonoInput = document.getElementById('telefono');
const fotoPerfilInput = document.getElementById('fotoPerfil');
const btnLimpiar = document.getElementById('btnLimpiar');
const buscarInput = document.getElementById('buscar');
const usuariosGrid = document.getElementById('usuariosGrid');
const modalConfirm = document.getElementById('modalConfirm');
const modalDetalles = document.getElementById('modalDetalles');
const btnCerrarModal = document.getElementById('btnCerrarModal');

let usuarioAEliminar = null;
let usuariosGlobal = [];
let API_AVAILABLE = false;
const API_BASE = 'api/usuarios'; // ruta relativa; en producción con backend sería '/api/usuarios'

document.addEventListener('DOMContentLoaded', cargarUsuarios);
usuarioForm.addEventListener('submit', manejarSubmitFormulario);
btnLimpiar.addEventListener('click', limpiarFormulario);
buscarInput.addEventListener('input', filtrarUsuarios);
btnCerrarModal.addEventListener('click', () => modalDetalles.classList.remove('show'));
window.addEventListener('click', (e) => {
  if (e.target === modalConfirm) cerrarModalConfirm();
  if (e.target === modalDetalles) modalDetalles.classList.remove('show');
});

// Intentamos usar la API; si falla, usamos localStorage (modo demo)
async function cargarUsuarios() {
  usuariosGrid.innerHTML = '<div class="loading">Cargando usuarios...</div>';
  try {
    const res = await fetch(API_BASE);
    if (res.ok) {
      API_AVAILABLE = true;
      usuariosGlobal = await res.json();
      mostrarUsuarios(usuariosGlobal);
      return;
    }
  } catch (e) {
    API_AVAILABLE = false;
  }

  // Fallback demo desde localStorage
  const stored = localStorage.getItem('usuarios_demo');
  if (stored) usuariosGlobal = JSON.parse(stored);
  else {
    usuariosGlobal = [];
    localStorage.setItem('usuarios_demo', JSON.stringify(usuariosGlobal));
  }
  mostrarUsuarios(usuariosGlobal);
}

function mostrarUsuarios(usuarios) {
  if (!usuarios || usuarios.length === 0) {
    usuariosGrid.innerHTML = `
      <div class="empty" style="grid-column: 1 / -1;">
        <p>📭 No hay usuarios registrados</p>
        <p style="font-size: 0.9rem;">Crea tu primer usuario usando el formulario arriba</p>
      </div>
    `;
    return;
  }

  usuariosGrid.innerHTML = usuarios.map(usuario => `
    <div class="usuario-card">
      <div class="usuario-foto">
        ${usuario.fotoPerfil && usuario.fotoPerfil !== 'default.png' 
          ? `<img src="uploads/${usuario.fotoPerfil}" alt="${usuario.nombre}">`
          : '<span style="font-size: 3rem;">👤</span>'
        }
      </div>
      <div class="usuario-info">
        <div class="usuario-nombre">${usuario.nombre}</div>
        <div class="usuario-id">
          <strong>ID:</strong> ${usuario.identificacion}
        </div>
        ${usuario.email ? `<div class="usuario-email">📧 ${usuario.email}</div>` : ''}
        ${usuario.telefono ? `<div class="usuario-telefono">📱 ${usuario.telefono}</div>` : ''}
        <div class="usuario-actions">
          <button class="btn btn-warning btn-small" onclick="editarUsuario('${usuario.id}')">Editar</button>
          <button class="btn btn-danger btn-small" onclick="mostrarModalEliminar('${usuario.id}', '${usuario.nombre}')">Eliminar</button>
        </div>
      </div>
    </div>
  `).join('');
}

function filtrarUsuarios(e) {
  const termino = e.target.value.toLowerCase();
  if (!termino) return mostrarUsuarios(usuariosGlobal);
  const usuariosFiltrados = usuariosGlobal.filter(u => 
    (u.nombre || '').toLowerCase().includes(termino) || 
    (u.identificacion || '').toLowerCase().includes(termino)
  );
  mostrarUsuarios(usuariosFiltrados);
}

async function manejarSubmitFormulario(e) {
  e.preventDefault();
  const usuarioId = usuarioIdInput.value;
  const nombre = nombreInput.value.trim();
  const identificacion = identificacionInput.value.trim();
  const email = emailInput.value.trim();
  const telefono = telefonoInput.value.trim();
  const foto = fotoPerfilInput.files[0];

  if (!nombre || !identificacion) { alert('Por favor rellena los campos requeridos (Nombre e Identificación)'); return; }

  try {
    const datos = { nombre, identificacion, email, telefono };

    if (API_AVAILABLE) {
      // Si hay backend real
      let response;
      if (usuarioId) {
        response = await fetch(`${API_BASE}/${usuarioId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) });
        if (!response.ok) throw new Error('Error al actualizar usuario');
        if (foto) {
          const formData = new FormData(); formData.append('foto', foto);
          const fotoResponse = await fetch(`${API_BASE}/${usuarioId}/foto`, { method: 'POST', body: formData });
          if (!fotoResponse.ok) console.warn('Error al subir foto');
        }
        mostrarMensaje('success', '✅ Usuario actualizado correctamente');
      } else {
        response = await fetch(API_BASE, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) });
        if (!response.ok) throw new Error('Error al crear usuario');
        const nuevoUsuario = await response.json();
        if (foto) {
          const formData = new FormData(); formData.append('foto', foto);
          await fetch(`${API_BASE}/${nuevoUsuario.id}/foto`, { method: 'POST', body: formData }).catch(()=>console.warn('Error al subir foto'));
        }
        mostrarMensaje('success', '✅ Usuario creado correctamente');
      }
      limpiarFormulario();
      cargarUsuarios();
      return;
    }

    // Modo demo (localStorage)
    if (usuarioId) {
      const idx = usuariosGlobal.findIndex(u => String(u.id) === String(usuarioId));
      if (idx !== -1) {
        usuariosGlobal[idx] = { ...usuariosGlobal[idx], nombre, identificacion, email, telefono };
        localStorage.setItem('usuarios_demo', JSON.stringify(usuariosGlobal));
        mostrarMensaje('success', '✅ Usuario actualizado (modo demo)');
      }
    } else {
      const nuevo = { id: Date.now().toString(), nombre, identificacion, email, telefono, fotoPerfil: null };
      usuariosGlobal.push(nuevo);
      localStorage.setItem('usuarios_demo', JSON.stringify(usuariosGlobal));
      mostrarMensaje('success', '✅ Usuario creado (modo demo)');
    }

    limpiarFormulario();
    cargarUsuarios();
  } catch (error) {
    console.error('Error:', error);
    mostrarMensaje('error', `❌ ${error.message}`);
  }
}

async function editarUsuario(usuarioId) {
  if (API_AVAILABLE) {
    try {
      const response = await fetch(`${API_BASE}/${usuarioId}`);
      if (!response.ok) throw new Error('Error al cargar usuario');
      const usuario = await response.json();
      usuarioIdInput.value = usuario.id; nombreInput.value = usuario.nombre; identificacionInput.value = usuario.identificacion; emailInput.value = usuario.email || ''; telefonoInput.value = usuario.telefono || ''; fotoPerfilInput.value = '';
      usuarioForm.scrollIntoView({ behavior: 'smooth' }); nombreInput.focus();
    } catch (error) { console.error(error); mostrarMensaje('error','❌ Error al cargar usuario'); }
    return;
  }

  // Demo
  const usuario = usuariosGlobal.find(u => String(u.id) === String(usuarioId));
  if (!usuario) { mostrarMensaje('error','❌ Usuario no encontrado'); return; }
  usuarioIdInput.value = usuario.id; nombreInput.value = usuario.nombre; identificacionInput.value = usuario.identificacion; emailInput.value = usuario.email || ''; telefonoInput.value = usuario.telefono || ''; fotoPerfilInput.value = '';
  usuarioForm.scrollIntoView({ behavior: 'smooth' }); nombreInput.focus();
}

function limpiarFormulario() { usuarioForm.reset(); usuarioIdInput.value = ''; fotoPerfilInput.value = ''; }

function mostrarModalEliminar(usuarioId, nombreUsuario) {
  usuarioAEliminar = usuarioId;
  const contenido = modalConfirm.querySelector('.modal-content');
  contenido.innerHTML = `
    <h3>Confirmar Eliminación</h3>
    <p>¿Estás seguro de que deseas eliminar a <strong>${nombreUsuario}</strong>?</p>
    <p style="font-size: 0.85rem; color: #e74c3c;">Esta acción no se puede deshacer.</p>
    <div class="modal-actions">
      <button id="btnConfirmarEliminar" class="btn btn-danger">Eliminar</button>
      <button id="btnCancelarEliminar" class="btn btn-secondary">Cancelar</button>
    </div>
  `;
  modalConfirm.classList.add('show');
  document.getElementById('btnConfirmarEliminar').addEventListener('click', confirmarEliminar);
  document.getElementById('btnCancelarEliminar').addEventListener('click', cerrarModalConfirm);
}

async function confirmarEliminar() {
  if (usuarioAEliminar === null) return;
  try {
    if (API_AVAILABLE) {
      const response = await fetch(`${API_BASE}/${usuarioAEliminar}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Error al eliminar usuario');
      mostrarMensaje('success','✅ Usuario eliminado correctamente');
      cerrarModalConfirm(); cargarUsuarios(); return;
    }

    // Demo
    usuariosGlobal = usuariosGlobal.filter(u => String(u.id) !== String(usuarioAEliminar));
    localStorage.setItem('usuarios_demo', JSON.stringify(usuariosGlobal));
    mostrarMensaje('success','✅ Usuario eliminado (modo demo)');
    cerrarModalConfirm(); cargarUsuarios();
  } catch (error) { console.error(error); mostrarMensaje('error','❌ Error al eliminar usuario'); }
}

function cerrarModalConfirm() { modalConfirm.classList.remove('show'); usuarioAEliminar = null; }

function mostrarMensaje(tipo, mensaje) {
  const div = document.createElement('div'); div.className = tipo; div.textContent = mensaje; usuarioForm.appendChild(div);
  setTimeout(() => div.remove(), 4000);
}

// Exponer funciones al global para los botones inlined
window.editarUsuario = editarUsuario;
window.mostrarModalEliminar = mostrarModalEliminar;
