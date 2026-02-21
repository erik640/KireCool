// KireCool - Sistema de Reservas

// Configuración
const ADMIN_PASSWORD = "kirecool123"; // Cambia esta contraseña

// Sistema de reservas
class SistemaReservas {
    constructor() {
        this.reservas = this.cargarReservas();
    }

    cargarReservas() {
        const reservas = localStorage.getItem('kirecool_reservas');
        return reservas ? JSON.parse(reservas) : [];
    }

    guardarReservas() {
        localStorage.setItem('kirecool_reservas', JSON.stringify(this.reservas));
    }

    agregarReserva(reserva) {
        const nuevaReserva = {
            id: Date.now(),
            nombre: reserva.nombre,
            telefono: reserva.telefono,
            email: reserva.email,
            servicio: reserva.servicio,
            fecha: reserva.fecha,
            mensaje: reserva.mensaje,
            fechaCreacion: new Date().toISOString()
        };
        this.reservas.push(nuevaReserva);
        this.guardarReservas();
        return nuevaReserva;
    }

    obtenerReservas() {
        return this.reservas.sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion));
    }

    eliminarReserva(id) {
        this.reservas = this.reservas.filter(r => r.id !== id);
        this.guardarReservas();
    }

    limpiarReservas() {
        this.reservas = [];
        this.guardarReservas();
    }
}

// Instancia global
const sistemaReservas = new SistemaReservas();

// Funciones de UI
function mostrarNotificacion(mensaje, tipo = 'success') {
    const notificacion = document.createElement('div');
    notificacion.className = `notificacion notificacion-${tipo}`;
    notificacion.innerHTML = `
        <span>${mensaje}</span>
        <button onclick="this.parentElement.remove()">×</button>
    `;
    document.body.appendChild(notificacion);
    
    setTimeout(() => {
        notificacion.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notificacion.classList.remove('show');
        setTimeout(() => notificacion.remove(), 300);
    }, 4000);
}

// Reservar experiencia
function realizarReserva(formData) {
    const reserva = sistemaReservas.agregarReserva(formData);
    mostrarNotificacion('¡Reserva realizada con éxito! Te contactaremos pronto.', 'success');
    return reserva;
}

// Panel de Admin
function verificarPassword(password) {
    return password === ADMIN_PASSWORD;
}

function mostrarPanelAdmin() {
    const password = prompt('Introduce la contraseña del administrador:');
    if (verificarPassword(password)) {
        mostrarPanelReservas();
    } else {
        mostrarNotificacion('Contraseña incorrecta', 'error');
    }
}

function mostrarPanelReservas() {
    const reservas = sistemaReservas.obtenerReservas();
    
    let html = `
        <div class="admin-overlay" onclick="cerrarPanelAdmin(event)">
            <div class="admin-panel" onclick="event.stopPropagation()">
                <div class="admin-header">
                    <h2>📋 Reservas KireCool</h2>
                    <button class="admin-close" onclick="cerrarPanelAdmin()">×</button>
                </div>
                <div class="admin-stats">
                    <div class="stat">
                        <span class="stat-number">${reservas.length}</span>
                        <span class="stat-label">Total Reservas</span>
                    </div>
                    <div class="stat">
                        <span class="stat-number">${reservas.filter(r => r.servicio === 'Restaurante Exclusivo').length}</span>
                        <span class="stat-label">Restaurante</span>
                    </div>
                    <div class="stat">
                        <span class="stat-number">${reservas.filter(r => r.servicio !== 'Restaurante Exclusivo').length}</span>
                        <span class="stat-label">Wellness</span>
                    </div>
                </div>
                <div class="reservas-list">
    `;
    
    if (reservas.length === 0) {
        html += '<p class="no-reservas">No hay reservas aún</p>';
    } else {
        reservas.forEach(reserva => {
            const fechaReserva = new Date(reserva.fecha).toLocaleDateString('es-ES', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            
            html += `
                <div class="reserva-item">
                    <div class="reserva-info">
                        <h4>${reserva.nombre}</h4>
                        <p class="reserva-servicio">${reserva.servicio}</p>
                        <p class="reserva-fecha">📅 ${fechaReserva}</p>
                        <p class="reserva-contacto">📞 ${reserva.telefono}</p>
                        ${reserva.email ? `<p class="reserva-contacto">✉️ ${reserva.email}</p>` : ''}
                        ${reserva.mensaje ? `<p class="reserva-mensaje">"${reserva.mensaje}"</p>` : ''}
                    </div>
                    <button class="reserva-delete" onclick="eliminarReserva(${reserva.id})">🗑</button>
                </div>
            `;
        });
    }
    
    html += `
                </div>
                <div class="admin-footer">
                    <button class="btn btn-danger" onclick="limpiarTodasReservas()">🗑 Eliminar todas las reservas</button>
                </div>
            </div>
        </div>
    `;
    
    // Crear panel
    const panelExistente = document.querySelector('.admin-overlay');
    if (panelExistente) panelExistente.remove();
    
    document.body.insertAdjacentHTML('beforeend', html);
    
    // Animación de entrada
    setTimeout(() => {
        document.querySelector('.admin-overlay').classList.add('show');
    }, 10);
}

function cerrarPanelAdmin(event) {
    if (event && event.target !== event.currentTarget) return;
    const overlay = document.querySelector('.admin-overlay');
    if (overlay) {
        overlay.classList.remove('show');
        setTimeout(() => overlay.remove(), 300);
    }
}

function eliminarReserva(id) {
    if (confirm('¿Eliminar esta reserva?')) {
        sistemaReservas.eliminarReserva(id);
        mostrarPanelReservas(); // Recargar
        mostrarNotificacion('Reserva eliminada', 'success');
    }
}

function limpiarTodasReservas() {
    if (confirm('¿Eliminar TODAS las reservas? Esta acción no se puede deshacer.')) {
        sistemaReservas.limpiarReservas();
        mostrarPanelReservas();
        mostrarNotificacion('Todas las reservas han sido eliminadas', 'success');
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    // Manejar formulario de reservas
    const formReserva = document.getElementById('formReserva');
    if (formReserva) {
        formReserva.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = {
                nombre: document.getElementById('reservaNombre').value,
                telefono: document.getElementById('reservaTelefono').value,
                email: document.getElementById('reservaEmail').value,
                servicio: document.getElementById('reservaServicio').value,
                fecha: document.getElementById('reservaFecha').value,
                mensaje: document.getElementById('reservaMensaje').value
            };
            
            if (!formData.nombre || !formData.telefono || !formData.servicio || !formData.fecha) {
                mostrarNotificacion('Por favor completa todos los campos requeridos', 'error');
                return;
            }
            
            realizarReserva(formData);
            formReserva.reset();
        });
    }
});
