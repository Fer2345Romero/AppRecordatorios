// Variables globales
let reminders = [];
let editingId = null;
let currentTheme = 'light';
let sidebarCollapsed = false;

// Claves para preferencias
const THEME_KEY = 'theme';
const SIDEBAR_KEY = 'sidebarCollapsed';

// Elementos del DOM
let reminderForm, remindersList, emptyState, searchInput, clearSearchBtn;
let darkModeToggle, submitBtn, cancelBtn, sidebar;
let deleteModal, confirmDeleteBtn, cancelDeleteBtn, modalClose, modalReminderTitle;

let reminderToDelete = null;