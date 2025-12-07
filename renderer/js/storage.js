// Cargar preferencias
async function loadPreferences() {
    try {
        currentTheme = await window.electronAPI.getPreference(THEME_KEY) || 'light';
        const sidebarPref = await window.electronAPI.getPreference(SIDEBAR_KEY);
        sidebarCollapsed = sidebarPref === true || sidebarPref === 'true';
    } catch (error) {
        currentTheme = 'light';
        sidebarCollapsed = false;
    }
}

// Guardar preferencia
async function savePreference(key, value) {
    try {
        await window.electronAPI.setPreference(key, value);
    } catch (error) {
        console.error('Error guardando preferencia:', error);
    }
}

// Cargar recordatorios
async function loadReminders() {
    try {
        reminders = await window.electronAPI.getReminders();
        return reminders;
    } catch (error) {
        console.error('Error al cargar recordatorios:', error);
        reminders = [];
        return reminders;
    }
}