const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Preferencias (Parte 2)
  getPreference: (key) => ipcRenderer.invoke('get-preference', key),
  setPreference: (key, value) => ipcRenderer.invoke('set-preference', key, value),
  
  // Recordatorios (Parte 2 y Parte 4)
  getReminders: () => ipcRenderer.invoke('get-reminders'),
  saveReminder: (reminder) => ipcRenderer.invoke('save-reminder', reminder),
  updateReminder: (reminder) => ipcRenderer.invoke('update-reminder', reminder),
  deleteReminder: (id) => ipcRenderer.invoke('delete-reminder', id),
  toggleReminder: (id) => ipcRenderer.invoke('toggle-reminder', id)
});