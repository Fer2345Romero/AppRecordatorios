// Inicializar elementos del DOM
function initDOMElements() {
    // Formulario
    reminderForm = document.getElementById('reminderForm');
    submitBtn = document.getElementById('submitBtn');
    cancelBtn = document.getElementById('cancelBtn');
    
    // Sidebar
    sidebar = document.getElementById('sidebar');
    
    // Lista
    remindersList = document.getElementById('remindersList');
    emptyState = document.getElementById('emptyState');
    
    // Búsqueda
    searchInput = document.getElementById('searchInput');
    clearSearchBtn = document.getElementById('clearSearch');
    
    // Tema
    darkModeToggle = document.getElementById('darkModeToggle');
    
    // Modal
    deleteModal = document.getElementById('deleteModal');
    confirmDeleteBtn = document.getElementById('confirmDelete');
    cancelDeleteBtn = document.getElementById('cancelDelete');
    modalClose = document.getElementById('modalClose');
    modalReminderTitle = document.getElementById('modalReminderTitle');
}

// Inicializar aplicación
async function initApp() {
    // Inicializar elementos DOM
    initDOMElements();
    
    // Cargar preferencias
    await loadPreferences();
    
    // Aplicar tema
    applyTheme();
    
    // Cargar recordatorios
    await loadReminders();
    
    // Configurar event listeners
    setupEventListeners();
    
    // Renderizar recordatorios
    renderReminders();
}

// Aplicar tema
function applyTheme() {
    if (currentTheme === 'dark') {
        document.body.classList.add('dark-mode');
        if (darkModeToggle) {
            darkModeToggle.querySelector('i').className = 'fas fa-sun';
        }
    } else {
        document.body.classList.remove('dark-mode');
        if (darkModeToggle) {
            darkModeToggle.querySelector('i').className = 'fas fa-moon';
        }
    }
}

// Alternar tema
async function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    applyTheme();
    await savePreference(THEME_KEY, currentTheme);
}

// Cancelar edición
function cancelEdit() {
    editingId = null;
    reminderForm.reset();
    submitBtn.innerHTML = '<i class="fas fa-plus"></i> Agregar';
    submitBtn.className = 'btn btn-primary';
    cancelBtn.classList.remove('show');
    document.querySelector('.sidebar-header h2').textContent = 'Nuevo Recordatorio';
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', initApp);