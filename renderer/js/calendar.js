// Variables del calendario
let currentCalendarDate = new Date();
let selectedDate = null;

// Inicializar calendario
function initializeCustomCalendar() {
    const dueDateInput = document.getElementById('dueDate');
    const calendarPopup = document.getElementById('calendarPopup');
    const prevMonthBtn = document.getElementById('prevMonth');
    const nextMonthBtn = document.getElementById('nextMonth');
    const clearDateBtn = document.getElementById('clearDate');
    const confirmDateBtn = document.getElementById('confirmDate');
    const hourInput = document.getElementById('hourInput');
    const minuteInput = document.getElementById('minuteInput');
    const ampmSelect = document.getElementById('ampmSelect');
    
    if (!dueDateInput || !calendarPopup) {
        return;
    }
    
    // Mostrar calendario al hacer clic
    dueDateInput.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        calendarPopup.classList.toggle('show');
        if (calendarPopup.classList.contains('show')) {
            renderCalendar();
        }
    });
    
    // Prevenir escritura manual
    dueDateInput.addEventListener('keydown', (e) => {
        e.preventDefault();
        return false;
    });
    
    // Cerrar al hacer clic fuera
    document.addEventListener('click', (e) => {
        if (!dueDateInput.contains(e.target) && !calendarPopup.contains(e.target)) {
            calendarPopup.classList.remove('show');
        }
    });
    
    // Navegación de meses
    if (prevMonthBtn) {
        prevMonthBtn.addEventListener('click', () => {
            currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
            renderCalendar();
        });
    }
    
    if (nextMonthBtn) {
        nextMonthBtn.addEventListener('click', () => {
            currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
            renderCalendar();
        });
    }
    
    // Limpiar fecha
    if (clearDateBtn) {
        clearDateBtn.addEventListener('click', () => {
            dueDateInput.value = '';
            selectedDate = null;
            calendarPopup.classList.remove('show');
        });
    }
    
    // Confirmar fecha
    if (confirmDateBtn) {
        confirmDateBtn.addEventListener('click', () => {
            if (selectedDate) {
                let hour = parseInt(hourInput.value) || 9;
                const minute = parseInt(minuteInput.value) || 0;
                const ampm = ampmSelect.value;
                
                // Convertir de 12 horas a 24 horas
                if (ampm === 'PM' && hour !== 12) {
                    hour += 12;
                } else if (ampm === 'AM' && hour === 12) {
                    hour = 0;
                }
                
                selectedDate.setHours(hour, minute, 0, 0);
                
                // Formatear fecha
                const day = String(selectedDate.getDate()).padStart(2, '0');
                const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
                const year = selectedDate.getFullYear();
                const formattedHour = String(selectedDate.getHours()).padStart(2, '0');
                const formattedMinute = String(selectedDate.getMinutes()).padStart(2, '0');
                
                dueDateInput.value = `${day}/${month}/${year} ${formattedHour}:${formattedMinute}`;
                calendarPopup.classList.remove('show');
            }
        });
    }
    
    // Validación de inputs de tiempo
    if (hourInput) {
        hourInput.addEventListener('input', (e) => {
            let value = parseInt(e.target.value);
            if (value > 12) e.target.value = 12;
            if (value < 1) e.target.value = 1;
        });
    }
    
    if (minuteInput) {
        minuteInput.addEventListener('input', (e) => {
            let value = parseInt(e.target.value);
            if (value > 59) e.target.value = 59;
            if (value < 0) e.target.value = 0;
        });
    }
}

// Renderizar calendario
function renderCalendar() {
    const calendarTitle = document.getElementById('calendarTitle');
    const calendarDays = document.getElementById('calendarDays');
    const hourInput = document.getElementById('hourInput');
    const minuteInput = document.getElementById('minuteInput');
    const ampmSelect = document.getElementById('ampmSelect');
    
    if (!calendarTitle || !calendarDays) {
        return;
    }
    
    // Nombres de meses
    const monthNames = [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    
    calendarTitle.textContent = `${monthNames[currentCalendarDate.getMonth()]} ${currentCalendarDate.getFullYear()}`;
    
    // Limpiar días
    calendarDays.innerHTML = '';
    
    // Primer y último día del mes
    const firstDay = new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth(), 1);
    const lastDay = new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth() + 1, 0);
    
    // Día inicial (domingo de la semana del primer día)
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    // Generar 42 días (6 semanas)
    for (let i = 0; i < 42; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = date.getDate();
        
        // Estilos según estado
        if (date.getMonth() !== currentCalendarDate.getMonth()) {
            dayElement.classList.add('other-month');
        }
        
        if (isToday(date)) {
            dayElement.classList.add('today');
        }
        
        if (selectedDate && isSameDay(date, selectedDate)) {
            dayElement.classList.add('selected');
        }
        
        // Evento clic
        dayElement.addEventListener('click', () => {
            document.querySelectorAll('.calendar-day.selected').forEach(el => {
                el.classList.remove('selected');
            });
            
            dayElement.classList.add('selected');
            selectedDate = new Date(date);
            
            // Si es de otro mes, navegar
            if (date.getMonth() !== currentCalendarDate.getMonth()) {
                currentCalendarDate = new Date(date);
                renderCalendar();
            }
        });
        
        calendarDays.appendChild(dayElement);
    }
    
    // Valores por defecto de tiempo
    if (!hourInput.value) hourInput.value = '9';
    if (!minuteInput.value) minuteInput.value = '00';
    if (!ampmSelect.value) ampmSelect.value = 'AM';
}

// Funciones auxiliares
function isToday(date) {
    const today = new Date();
    return isSameDay(date, today);
}

function isSameDay(date1, date2) {
    return date1.getDate() === date2.getDate() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getFullYear() === date2.getFullYear();
}