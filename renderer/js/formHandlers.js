// Manejar envío del formulario
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const category = document.getElementById('category').value;
    const priority = document.getElementById('priority').value;
    const dueDate = document.getElementById('dueDate').value;
    
    if (!title) {
        alert('El título es obligatorio');
        return;
    }
    
    const reminderData = {
        title,
        description,
        category,
        priority,
        dueDate: dueDate || null
    };
    
    try {
        if (editingId) {
            // Actualizar
            reminderData.id = editingId;
            const updated = await window.electronAPI.updateReminder(reminderData);
            if (updated) {
                const index = reminders.findIndex(r => r.id === editingId);
                if (index !== -1) {
                    reminders[index] = updated;
                }
                editingId = null;
                resetForm();
                renderReminders();
                updateStats();
            }
        } else {
            // Crear
            const newReminder = await window.electronAPI.saveReminder(reminderData);
            if (newReminder) {
                reminders.push(newReminder);
                resetForm();
                renderReminders();
                updateStats();
            }
        }
    } catch (error) {
        console.error('Error al guardar:', error);
        alert('Error al guardar el recordatorio');
    }
}

// Resetear formulario
function resetForm() {
    document.getElementById('reminderForm').reset();
    editingId = null;
    submitBtn.innerHTML = '<i class="fas fa-plus"></i> Agregar';
    submitBtn.className = 'btn btn-primary';
    cancelBtn.classList.remove('show');
    document.querySelector('.sidebar-header h2').textContent = 'Nuevo Recordatorio';
}