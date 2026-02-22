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
const btnConfirmarEliminar = document.getElementById('btnConfirmarEliminar');
const btnCancelarEliminar = document.getElementById('btnCancelarEliminar');
const btnCerrarModal = document.getElementById('btnCerrarModal');

let usuarioAEliminar = null;
let usuariosGlobal = [];

// Cargar usuarios al iniciar
document.addEventListener('DOMContentLoaded', cargarUsuarios);

// Eventos del formulario
usuarioForm.addEventListener('submit', manejarSubmitFormulario);
btnLimpiar.addEventListener('click', limpiarFormulario);
buscarInput.addEventListener('input', filtrarUsuarios);

// Eventos del modal de eliminación
btnConfirmarEliminar.addEventListener('click', confirmarEliminar);
btnCancelarEliminar.addEventListener('click', cerrarModalConfirm);

// Evento del modal de detalles
btnCerrarModal.addEventListener('click', () => modalDetalles.classList.remove('show'));

// Cerrar modal al hacer click fuera
window.addEventListener('click', (e) => {
  if (e.target === modalConfirm) cerrarModalConfirm();
  if (e.target === modalDetalles) modalDetalles.classList.remove('show');
});

// ============ FUNCIONES ============

async function cargarUsuarios() {
  try {
    usuariosGrid.innerHTML = '<div class="loading">Cargando usuarios...</div>';
    const response = await fetch('/api/usuarios');
    
    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }
    
    usuariosGlobal = await response.json();
    mostrarUsuarios(usuariosGlobal);
  } catch (error) {
    console.error('Error al cargar usuarios:', error);
    usuariosGrid.innerHTML = `
      <div class="empty">
        <p>❌ Error al cargar usuarios</p>
        <button class="btn btn-primary" onclick="cargarUsuarios()">Intentar de nuevo</button>
      </div>
    `;
  }
}

function mostrarUsuarios(usuarios) {
  if (usuarios.length === 0) {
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
          ? `<img src="/uploads/${usuario.fotoPerfil}" alt="${usuario.nombre}">`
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
          <button class="btn btn-warning btn-small" onclick="editarUsuario(${usuario.id})">Editar</button>
          <button class="btn btn-danger btn-small" onclick="mostrarModalEliminar(${usuario.id}, '${usuario.nombre}')">Eliminar</button>
        </div>
      </div>
    </div>
  `).join('');
}

function filtrarUsuarios(e) {
  const termino = e.target.value.toLowerCase();
  
  if (!termino) {
    mostrarUsuarios(usuariosGlobal);
    return;
  }
  
  const usuariosFiltrados = usuariosGlobal.filter(u => 
    u.nombre.toLowerCase().includes(termino) || 
    u.identificacion.toLowerCase().includes(termino)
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
  
  if (!nombre || !identificacion) {
    alert('Por favor rellena los campos requeridos (Nombre e Identificación)');
    return;
  }
  
  try {
    const datos = { nombre, identificacion, email, telefono };
    let response;
    
    if (usuarioId) {
      // Actualizar usuario existente
      response = await fetch(`/api/usuarios/${usuarioId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
      });
      
      if (!response.ok) throw new Error('Error al actualizar usuario');
      
      // Subir foto si se seleccionó una
      if (foto) {
        const formData = new FormData();
        formData.append('foto', foto);
        
        const fotoResponse = await fetch(`/api/usuarios/${usuarioId}/foto`, {
          method: 'POST',
          body: formData
        });
        
        if (!fotoResponse.ok) throw new Error('Error al subir foto');
      }
      
      mostrarMensaje('success', '✅ Usuario actualizado correctamente');
    } else {
      // Crear nuevo usuario
      response = await fetch('/api/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al crear usuario');
      }
      
      const nuevoUsuario = await response.json();
      
      // Subir foto si se seleccionó una
      if (foto) {
        const formData = new FormData();
        formData.append('foto', foto);
        
        const fotoResponse = await fetch(`/api/usuarios/${nuevoUsuario.id}/foto`, {
          method: 'POST',
          body: formData
        });
        
        if (!fotoResponse.ok) console.warn('Error al subir foto');
      }
      
      mostrarMensaje('success', '✅ Usuario creado correctamente');
    }
    
    limpiarFormulario();
    cargarUsuarios();
  } catch (error) {
    console.error('Error:', error);
    mostrarMensaje('error', `❌ ${error.message}`);
  }
}

async function editarUsuario(usuarioId) {
  try {
    const response = await fetch(`/api/usuarios/${usuarioId}`);
    if (!response.ok) throw new Error('Error al cargar usuario');
    
    const usuario = await response.json();
    
    usuarioIdInput.value = usuario.id;
    nombreInput.value = usuario.nombre;
    identificacionInput.value = usuario.identificacion;
    emailInput.value = usuario.email || '';
    telefonoInput.value = usuario.telefono || '';
    fotoPerfilInput.value = '';
    
    // Scroll al formulario
    usuarioForm.scrollIntoView({ behavior: 'smooth' });
    nombreInput.focus();
  } catch (error) {
    console.error('Error:', error);
    mostrarMensaje('error', '❌ Error al cargar usuario');
  }
}

function limpiarFormulario() {
  usuarioForm.reset();
  usuarioIdInput.value = '';
  fotoPerfilInput.value = '';
}

function mostrarModalEliminar(usuarioId, nombreUsuario) {
  usuarioAEliminar = usuarioId;
  const nomPreview = document.querySelector('[data-preview]');
  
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
  
  // Reasignar eventos a los nuevos botones
  document.getElementById('btnConfirmarEliminar').addEventListener('click', confirmarEliminar);
  document.getElementById('btnCancelarEliminar').addEventListener('click', cerrarModalConfirm);
}

async function confirmarEliminar() {
  if (usuarioAEliminar === null) return;
  
  try {
    const response = await fetch(`/api/usuarios/${usuarioAEliminar}`, {
      method: 'DELETE'
    });
    
    if (!response.ok) throw new Error('Error al eliminar usuario');
    
    mostrarMensaje('success', '✅ Usuario eliminado correctamente');
    cerrarModalConfirm();
    cargarUsuarios();
  } catch (error) {
    console.error('Error:', error);
    mostrarMensaje('error', '❌ Error al eliminar usuario');
  }
}

function cerrarModalConfirm() {
  modalConfirm.classList.remove('show');
  usuarioAEliminar = null;
}

function mostrarMensaje(tipo, mensaje) {
  const div = document.createElement('div');
  div.className = tipo;
  div.textContent = mensaje;
  
  usuarioForm.appendChild(div);
  
  setTimeout(() => {
    div.remove();
  }, 4000);
}
