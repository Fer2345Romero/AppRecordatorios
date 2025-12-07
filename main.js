const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs').promises;

let mainWindow;
const DATA_FILE = path.join(__dirname, 'renderer', 'data', 'reminders.json');
const PREFERENCES_FILE = path.join(__dirname, 'preferences.json');

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 900,
    minWidth: 1200,
    minHeight: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    show: false
  });

  mainWindow.loadFile('renderer/views/index.html');

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });
}

// Función para asegurar que el directorio de datos exista
async function ensureDataDirectory() {
  try {
    const dataDir = path.join(__dirname, 'renderer', 'data');
    await fs.mkdir(dataDir, { recursive: true });
  } catch (error) {
    console.error('Error creating data directory:', error);
  }
}

// Funciones para manejar los recordatorios
async function loadReminders() {
  try {
    await ensureDataDirectory();
    const data = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    // Si no existe el archivo, crear uno vacío
    return [];
  }
}

async function saveReminders(reminders) {
  try {
    await ensureDataDirectory();
    await fs.writeFile(DATA_FILE, JSON.stringify(reminders, null, 2));
    return true;
  } catch (error) {
    console.error('Error guardando recordatorios:', error);
    return false;
  }
}

// IPC Handlers para preferencias (Parte 2)
ipcMain.handle('get-preference', async (event, key) => {
  try {
    const data = await fs.readFile(PREFERENCES_FILE, 'utf-8');
    const preferences = JSON.parse(data);
    return preferences[key];
  } catch (error) {
    return null;
  }
});

ipcMain.handle('set-preference', async (event, key, value) => {
  try {
    let preferences = {};
    try {
      const data = await fs.readFile(PREFERENCES_FILE, 'utf-8');
      preferences = JSON.parse(data);
    } catch (error) {}
    
    preferences[key] = value;
    await fs.writeFile(PREFERENCES_FILE, JSON.stringify(preferences, null, 2));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// IPC Handlers para recordatorios (Parte 2 y Parte 4)
ipcMain.handle('get-reminders', async () => {
  return await loadReminders();
});

ipcMain.handle('save-reminder', async (event, reminder) => {
  const reminders = await loadReminders();
  reminder.id = Date.now().toString();
  reminder.createdAt = new Date().toISOString();
  reminder.completed = false;
  reminders.push(reminder);
  const success = await saveReminders(reminders);
  return success ? reminder : null;
});

ipcMain.handle('update-reminder', async (event, updatedReminder) => {
  const reminders = await loadReminders();
  const index = reminders.findIndex(r => r.id === updatedReminder.id);
  if (index !== -1) {
    reminders[index] = { ...reminders[index], ...updatedReminder };
    const success = await saveReminders(reminders);
    return success ? reminders[index] : null;
  }
  return null;
});

ipcMain.handle('delete-reminder', async (event, id) => {
  const reminders = await loadReminders();
  const filteredReminders = reminders.filter(r => r.id !== id);
  return await saveReminders(filteredReminders);
});

ipcMain.handle('toggle-reminder', async (event, id) => {
  const reminders = await loadReminders();
  const reminder = reminders.find(r => r.id === id);
  if (reminder) {
    reminder.completed = !reminder.completed;
    const success = await saveReminders(reminders);
    return success ? reminder : null;
  }
  return null;
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});