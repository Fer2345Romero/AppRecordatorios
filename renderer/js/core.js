// ===========================================
// FUNCIONES DE RECORDATORIOS
// ===========================================

// Editar recordatorio
function editReminder(id) {
    const reminder = reminders.find(r => r.id === id);
    if (!reminder) return;
    
    document.getElementById('title').value = reminder.title;
    document.getElementById('description').value = reminder.description || '';
    document.getElementById('category').value = reminder.category;
    document.getElementById('priority').value = reminder.priority;
    
    if (reminder.dueDate) {
        const date = new Date(reminder.dueDate);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const hour = String(date.getHours()).padStart(2, '0');
        const minute = String(date.getMinutes()).padStart(2, '0');
        
        document.getElementById('dueDate').value = `${day}/${month}/${year} ${hour}:${minute}`;
    }
    
    editingId = id;
    submitBtn.innerHTML = '<i class="fas fa-save"></i> Actualizar';
    submitBtn.className = 'btn btn-primary';
    document.querySelector('.sidebar-header h2').textContent = 'Editar Recordatorio';
    cancelBtn.classList.add('show');
}

// Mostrar modal de eliminación
function showDeleteModal(id, title) {
    reminderToDelete = id;
    modalReminderTitle.textContent = `"${title}"`;
    deleteModal.classList.add('show');
}

// Cerrar modal de eliminación
function closeDeleteModal() {
    deleteModal.classList.remove('show');
    reminderToDelete = null;
}

// Confirmar eliminación
async function confirmDelete() {
    if (!reminderToDelete) return;
    
    try {
        const success = await window.electronAPI.deleteReminder(reminderToDelete);
        if (success) {
            reminders = reminders.filter(r => r.id !== reminderToDelete);
            renderReminders();
            updateStats();
        }
    } catch (error) {
        console.error('Error al eliminar:', error);
    }
    
    closeDeleteModal();
}

// Alternar estado completado
async function toggleReminder(id) {
    try {
        const updated = await window.electronAPI.toggleReminder(id);
        if (updated) {
            const index = reminders.findIndex(r => r.id === id);
            if (index !== -1) {
                reminders[index] = updated;
            }
            renderReminders();
            updateStats();
        }
    } catch (error) {
        console.error('Error al actualizar:', error);
    }
}

// ===========================================
// RENDERIZADO DE RECORDATORIOS
// ===========================================

// Renderizar lista de recordatorios
function renderReminders() {
    if (!remindersList) return;
    
    const filtered = getFilteredReminders();
    
    if (filtered.length === 0) {
        remindersList.innerHTML = '';
        if (emptyState) emptyState.style.display = 'block';
        return;
    }
    
    if (emptyState) emptyState.style.display = 'none';
    
    remindersList.innerHTML = filtered.map(reminder => `
        <div class="reminder-item ${reminder.completed ? 'completed' : ''}" data-id="${reminder.id}">
            <div class="reminder-header">
                <div class="reminder-checkbox">
                    <input type="checkbox" id="check-${reminder.id}" 
                           ${reminder.completed ? 'checked' : ''} 
                           onchange="toggleReminder('${reminder.id}')">
                    <label for="check-${reminder.id}">
                        <i class="fas fa-check"></i>
                    </label>
                </div>
                <div class="reminder-actions">
                    <button class="btn-icon" onclick="editReminder('${reminder.id}')" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon" onclick="showDeleteModal('${reminder.id}', '${escapeHtml(reminder.title)}')" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="reminder-body">
                <h3 class="reminder-title">${escapeHtml(reminder.title)}</h3>
                ${reminder.description ? `<p class="reminder-description">${escapeHtml(reminder.description)}</p>` : ''}
                <div class="reminder-meta">
                    <span class="reminder-category">
                        <i class="fas fa-folder"></i>
                        ${reminder.category}
                    </span>
                    <span class="reminder-priority priority-${reminder.priority}">
                        <i class="fas fa-flag"></i>
                        ${reminder.priority}
                    </span>
                    ${reminder.dueDate ? `
                    <span class="reminder-due">
                        <i class="fas fa-calendar"></i>
                        ${formatDate(reminder.dueDate)}
                    </span>` : ''}
                </div>
            </div>
        </div>
    `).join('');
    
    updateStats();
}

// Actualizar estadísticas
function updateStats() {
    const total = reminders.length;
    const completed = reminders.filter(r => r.completed).length;
    const pending = total - completed;
    
    document.getElementById('totalReminders').textContent = total;
    document.getElementById('pendingReminders').textContent = pending;
    document.getElementById('completedReminders').textContent = completed;
}

// ===========================================
// FUNCIONES DE BÚSQUEDA Y FILTROS (Parte 5)
// ===========================================

// Obtener recordatorios filtrados
function getFilteredReminders() {
    const categoryFilter = document.getElementById('filterCategory')?.value || 'all';
    const statusFilter = document.getElementById('filterStatus')?.value || 'all';
    const sortBy = document.getElementById('sortBy')?.value || 'newest';
    const searchTerm = searchInput?.value.toLowerCase().trim() || '';
    
    // Aplicar filtros
    let filtered = reminders.filter(reminder => {
        // Filtro por categoría
        const categoryMatch = categoryFilter === 'all' || reminder.category === categoryFilter;
        
        // Filtro por estado
        let statusMatch;
        if (statusFilter === 'all') {
            statusMatch = true;
        } else if (statusFilter === 'completed') {
            statusMatch = reminder.completed === true;
        } else if (statusFilter === 'pending') {
            statusMatch = reminder.completed !== true;
        } else {
            statusMatch = true;
        }
        
        // Filtro por búsqueda de texto
        const searchMatch = !searchTerm || 
            reminder.title.toLowerCase().includes(searchTerm) ||
            reminder.description.toLowerCase().includes(searchTerm) ||
            reminder.category.toLowerCase().includes(searchTerm);
        
        return categoryMatch && statusMatch && searchMatch;
    });
    
    // Aplicar ordenamiento
    filtered.sort((a, b) => {
        switch(sortBy) {
            case 'oldest':
                return new Date(a.dueDate || a.createdAt) - new Date(b.dueDate || b.createdAt);
            case 'alphabetical':
                return a.title.localeCompare(b.title);
            case 'category':
                return a.category.localeCompare(b.category);
            case 'priority':
                const priorityOrder = { 'alta': 3, 'media': 2, 'baja': 1 };
                return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
            case 'dueDate':
                const aDate = a.dueDate ? new Date(a.dueDate) : new Date('9999-12-31');
                const bDate = b.dueDate ? new Date(b.dueDate) : new Date('9999-12-31');
                return aDate - bDate;
            case 'newest':
            default:
                return new Date(b.dueDate || b.createdAt) - new Date(a.dueDate || a.createdAt);
        }
    });
    
    return filtered;
}

// Manejar búsqueda
function handleSearch() {
    const term = searchInput.value.trim();
    
    if (term) {
        clearSearchBtn.style.display = 'block';
    } else {
        clearSearchBtn.style.display = 'none';
    }
    
    renderReminders();
}

// Limpiar búsqueda
function clearSearch() {
    searchInput.value = '';
    clearSearchBtn.style.display = 'none';
    renderReminders();
}

// Limpiar todos los filtros
function clearAllFilters() {
    document.getElementById('filterCategory').value = 'all';
    document.getElementById('filterStatus').value = 'all';
    document.getElementById('sortBy').value = 'newest';
    searchInput.value = '';
    clearSearchBtn.style.display = 'none';
    renderReminders();
}

// ===========================================
// FUNCIONES UTILITARIAS
// ===========================================

// Formatear fecha
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}

// Escapar HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}