/* ============================================================
   script.js — Lógica interactiva para Escape Room Landing Page
   Sin frameworks, solo JavaScript puro y manipulación del DOM.
   ============================================================ */

// ---------- REFERENCIAS AL DOM ----------
// Desafío 1: Secuencia de clicks
const seqButtonsContainer = document.getElementById('sequenceButtons');
const seqButtons = document.querySelectorAll('.seq-btn');
const seqStatus = document.getElementById('seqStatus');
const challenge1 = document.getElementById('challenge1');

// Desafío 2: Adivinanza
const challenge2 = document.getElementById('challenge2');
const riddleInput = document.getElementById('riddleInput');
const riddleBtn = document.getElementById('riddleBtn');
const riddleStatus = document.getElementById('riddleStatus');

// Desafío 3: Código de acceso
const challenge3 = document.getElementById('challenge3');
const codeInput = document.getElementById('codeInput');
const unlockBtn = document.getElementById('unlockBtn');
const codeStatus = document.getElementById('codeStatus');
const codeHint = document.getElementById('codeHint');

// Contenido oculto final
const hiddenContent = document.getElementById('hiddenContent');

// Progreso
const progressSegments = document.querySelectorAll('.progress-bar__segment');

// Tema oscuro / claro
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const themeText = document.getElementById('themeText');
const body = document.body;

// Formulario de contacto
const contactForm = document.getElementById('contactForm');
const formFeedback = document.getElementById('formFeedback');

// Contenedor de notificaciones toast
const toastContainer = document.getElementById('toastContainer');

// Scanlines (efecto CRT)
const scanlines = document.getElementById('scanlines');

// ---------- VARIABLES DE ESTADO ----------
// Secuencia correcta: "El eco susurra: tercero(3), primero(1), cuarto(4), segundo(2)"
const correctSequence = [3, 1, 4, 2];
let currentSequence = [];
let sequenceLocked = false; // Para evitar spam durante animaciones

// Desafíos completados
let challenge1Completed = false;
let challenge2Completed = false;
let challenge3Completed = false;

// Respuestas correctas
const RIDDLE_ANSWER = 'luna'; // Respuesta a la adivinanza
const SECRET_CODE = 'eclipse'; // Código de acceso (pista: sol + luna = eclipse)

// ---------- FUNCIONES DE UTILIDAD ----------

/**
 * Muestra una notificación tipo toast en la esquina superior derecha.
 * @param {string} message - El texto del mensaje.
 * @param {'success'|'error'|'info'|'warning'} type - Tipo de notificación.
 * @param {number} duration - Duración en ms antes de desaparecer (por defecto 2500).
 */
function showToast(message, type = 'info', duration = 2500) {
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.textContent = message;
    
    // Ajustar la duración de la animación de salida
    toast.style.animationDuration = '0.4s, 0.35s';
    toast.style.animationDelay = `0s, ${(duration - 350) / 1000}s`;
    
    toastContainer.appendChild(toast);
    
    // Eliminar el toast después de que termine la animación
    setTimeout(() => {
        if (toast.parentNode) {
            toast.remove();
        }
    }, duration);
}

/**
 * Actualiza la barra de progreso superior.
 * @param {number} completedCount - Número de desafíos completados (1, 2 o 3).
 */
function updateProgress(completedCount) {
    progressSegments.forEach((segment, index) => {
        if (index < completedCount) {
            segment.classList.add('progress-bar__segment--completed');
        } else {
            segment.classList.remove('progress-bar__segment--completed');
        }
    });
}

/**
 * Desbloquea un desafío visualmente (quita el overlay y restaura interacción).
 * @param {HTMLElement} cardElement - La tarjeta del desafío.
 */
function unlockChallengeCard(cardElement) {
    cardElement.classList.add('challenge-card--unlocked');
    cardElement.classList.remove('challenge-card--locked');
}

/**
 * Habilita los campos de entrada y botones de un desafío.
 * @param {HTMLInputElement} inputEl - El input a habilitar.
 * @param {HTMLButtonElement} btnEl - El botón a habilitar.
 */
function enableInputs(inputEl, btnEl) {
    if (inputEl) inputEl.disabled = false;
    if (btnEl) btnEl.disabled = false;
}

// ---------- DESAFÍO 1: SECUENCIA DE CLICKS ----------

/**
 * Reinicia la secuencia actual y limpia los estados visuales de los botones.
 */
function resetSequence() {
    currentSequence = [];
    seqButtons.forEach(btn => {
        btn.classList.remove('seq-btn--correct', 'seq-btn--wrong');
    });
    sequenceLocked = false;
}

/**
 * Verifica si la secuencia ingresada coincide con el orden correcto.
 * Se ejecuta cada vez que se presiona un botón.
 */
function checkSequence() {
    // Comparar la secuencia actual con el prefijo correspondiente de la secuencia correcta
    for (let i = 0; i < currentSequence.length; i++) {
        if (currentSequence[i] !== correctSequence[i]) {
            // Fallo: secuencia incorrecta
            return false;
        }
    }
    
    // Si la secuencia está completa y es correcta
    if (currentSequence.length === correctSequence.length) {
        return true; // Completada exitosamente
    }
    
    // Parcialmente correcta hasta ahora
    return null; // null = en progreso, sin error aún
}

/**
 * Maneja el click en un botón de la secuencia.
 * @param {Event} event - El evento click.
 */
function handleSequenceClick(event) {
    // Prevenir múltiples clicks durante animaciones
    if (sequenceLocked) return;
    
    const button = event.currentTarget;
    const index = parseInt(button.getAttribute('data-index'), 10);
    
    // Añadir este índice a la secuencia actual
    currentSequence.push(index);
    
    // Verificar estado de la secuencia
    const result = checkSequence();
    
    if (result === false) {
        // Secuencia incorrecta
        sequenceLocked = true;
        
        // Marcar visualmente el error
        button.classList.add('seq-btn--wrong');
        seqStatus.textContent = '❌ Secuencia incorrecta. Reiniciando...';
        seqStatus.className = 'challenge-card__status challenge-card__status--error';
        
        // Sonido de error (opcional, no implementado para simplicidad)
        
        // Reiniciar después de un breve delay
        setTimeout(() => {
            resetSequence();
            seqStatus.textContent = '🔄 Secuencia reiniciada. Intenta de nuevo.';
            seqStatus.className = 'challenge-card__status';
            sequenceLocked = false;
        }, 1000);
        
    } else if (result === true) {
        // Secuencia completada correctamente
        sequenceLocked = true;
        
        // Marcar todos los botones como correctos
        seqButtons.forEach(btn => {
            btn.classList.add('seq-btn--correct');
        });
        
        seqStatus.textContent = '✅ ¡Secuencia correcta! Desafío 1 completado.';
        seqStatus.className = 'challenge-card__status challenge-card__status--success';
        
        // Desbloquear el Desafío 2
        setTimeout(() => {
            completeChallenge1();
        }, 800);
        
    } else {
        // Secuencia parcialmente correcta (null)
        button.classList.add('seq-btn--correct');
        const remaining = correctSequence.length - currentSequence.length;
        seqStatus.textContent = `👍 Correcto. Faltan ${remaining} botón(es).`;
        seqStatus.className = 'challenge-card__status';
    }
}

/**
 * Marca el Desafío 1 como completado y desbloquea el siguiente.
 */
function completeChallenge1() {
    if (challenge1Completed) return;
    challenge1Completed = true;
    
    // Actualizar progreso
    updateProgress(1);
    
    // Desbloquear Desafío 2
    unlockChallengeCard(challenge2);
    enableInputs(riddleInput, riddleBtn);
    
    showToast('🔓 Desafío 1 superado. Desafío 2 desbloqueado.', 'success');
}

// Agregar event listeners a los botones de secuencia
seqButtons.forEach(button => {
    button.addEventListener('click', handleSequenceClick);
});

// ---------- DESAFÍO 2: ADIVINANZA ----------

/**
 * Verifica la respuesta de la adivinanza.
 */
function checkRiddle() {
    const userAnswer = riddleInput.value.trim().toLowerCase();
    
    if (!userAnswer) {
        riddleStatus.textContent = '⚠️ Escribe una respuesta.';
        riddleStatus.className = 'challenge-card__status challenge-card__status--error';
        return;
    }
    
    if (userAnswer === RIDDLE_ANSWER) {
        // Respuesta correcta
        riddleStatus.textContent = '✅ ¡Correcto! La luna ilumina la noche.';
        riddleStatus.className = 'challenge-card__status challenge-card__status--success';
        
        // Deshabilitar input y botón para evitar cambios
        riddleInput.disabled = true;
        riddleBtn.disabled = true;
        
        // Completar Desafío 2
        setTimeout(() => {
            completeChallenge2();
        }, 700);
        
    } else {
        // Respuesta incorrecta
        riddleStatus.textContent = '❌ Respuesta incorrecta. ¿Quién aúlla en la noche?';
        riddleStatus.className = 'challenge-card__status challenge-card__status--error';
        
        // Limpiar el input para reintentar
        riddleInput.value = '';
        riddleInput.focus();
        
        showToast('🤔 Respuesta incorrecta. ¡Piensa en la noche!', 'warning', 2000);
    }
}

/**
 * Marca el Desafío 2 como completado y desbloquea el siguiente.
 */
function completeChallenge2() {
    if (challenge2Completed) return;
    challenge2Completed = true;
    
    // Actualizar progreso
    updateProgress(2);
    
    // Desbloquear Desafío 3
    unlockChallengeCard(challenge3);
    enableInputs(codeInput, null); // El botón sigue bloqueado hasta escribir el código
    codeHint.style.display = 'block'; // Mostrar la pista del código
    
    showToast('🔓 Desafío 2 superado. Desafío 3 desbloqueado.', 'success');
}

// Event listener para el botón de verificar adivinanza
riddleBtn.addEventListener('click', checkRiddle);

// Permitir verificar presionando Enter en el input de adivinanza
riddleInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        event.preventDefault();
        checkRiddle();
    }
});

// ---------- DESAFÍO 3: CÓDIGO DE ACCESO ----------

/**
 * Verifica si el código ingresado es correcto y habilita/deshabilita el botón.
 */
function checkCodeInput() {
    const userCode = codeInput.value.trim().toLowerCase();
    
    if (userCode === SECRET_CODE) {
        // Código correcto: habilitar el botón de desbloqueo
        unlockBtn.classList.add('btn--enabled');
        unlockBtn.classList.remove('btn--blocked');
        unlockBtn.disabled = false;
        
        codeStatus.textContent = '🔑 Código correcto. Presiona el botón para desbloquear.';
        codeStatus.className = 'challenge-card__status challenge-card__status--success';
        
    } else if (userCode.length > 0) {
        // Código incorrecto pero hay texto
        unlockBtn.classList.remove('btn--enabled');
        unlockBtn.classList.add('btn--blocked');
        unlockBtn.disabled = true;
        
        codeStatus.textContent = '⏳ Código incorrecto. Revisa la pista.';
        codeStatus.className = 'challenge-card__status challenge-card__status--error';
    } else {
        // Campo vacío
        unlockBtn.classList.remove('btn--enabled');
        unlockBtn.classList.add('btn--blocked');
        unlockBtn.disabled = true;
        
        codeStatus.textContent = '';
        codeStatus.className = 'challenge-card__status';
    }
}

/**
 * Desbloquea el sistema y muestra el contenido oculto final.
 */
function unlockSystem() {
    if (!challenge2Completed) return; // Seguridad extra
    
    const userCode = codeInput.value.trim().toLowerCase();
    
    if (userCode !== SECRET_CODE) {
        showToast('⛔ Código incorrecto. No puedes desbloquear el sistema.', 'error');
        return;
    }
    
    // Desafío 3 completado
    challenge3Completed = true;
    
    // Actualizar progreso al máximo
    updateProgress(3);
    
    // Deshabilitar campos del desafío 3
    codeInput.disabled = true;
    unlockBtn.disabled = true;
    unlockBtn.classList.remove('btn--enabled');
    unlockBtn.classList.add('btn--blocked');
    
    codeStatus.textContent = '✅ Sistema desbloqueado con éxito.';
    codeStatus.className = 'challenge-card__status challenge-card__status--success';
    
    // Mostrar contenido oculto con animación
    hiddenContent.classList.add('hidden-content--visible');
    
    // Hacer scroll suave hacia el contenido revelado
    setTimeout(() => {
        hiddenContent.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 200);
    
    showToast('🎉 ¡ACCESO CONCEDIDO! Todos los sistemas desbloqueados.', 'success', 4000);
    
    // Ocultar scanlines después de desbloquear (más limpio)
    if (scanlines) {
        scanlines.style.opacity = '0';
        setTimeout(() => {
            scanlines.style.display = 'none';
        }, 500);
    }
}

// Event listener para el input del código (verificación en tiempo real)
codeInput.addEventListener('input', checkCodeInput);

// Event listener para el botón de desbloqueo final
unlockBtn.addEventListener('click', unlockSystem);

// Permitir desbloquear con Enter cuando el botón está habilitado
codeInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter' && !unlockBtn.disabled) {
        event.preventDefault();
        unlockSystem();
    }
});

// ---------- MODO OSCURO / CLARO ----------

/**
 * Alterna entre modo oscuro y modo claro.
 */
function toggleTheme() {
    const isDark = body.classList.contains('dark-mode');
    
    if (isDark) {
        // Cambiar a modo claro
        body.classList.remove('dark-mode');
        body.classList.add('light-mode');
        themeIcon.textContent = '🌙';
        themeText.textContent = 'Modo Oscuro';
        localStorage.setItem('escape-room-theme', 'light');
        
        showToast('☀️ Modo claro activado', 'info', 2000);
    } else {
        // Cambiar a modo oscuro
        body.classList.remove('light-mode');
        body.classList.add('dark-mode');
        themeIcon.textContent = '☀️';
        themeText.textContent = 'Modo Claro';
        localStorage.setItem('escape-room-theme', 'dark');
        
        // Restaurar scanlines
        if (scanlines && challenge3Completed === false) {
            scanlines.style.display = 'block';
            scanlines.style.opacity = '';
        }
        
        showToast('🌙 Modo oscuro activado', 'info', 2000);
    }
}

// Cargar tema guardado al iniciar
function loadSavedTheme() {
    const savedTheme = localStorage.getItem('escape-room-theme');
    
    if (savedTheme === 'light') {
        body.classList.remove('dark-mode');
        body.classList.add('light-mode');
        themeIcon.textContent = '🌙';
        themeText.textContent = 'Modo Oscuro';
    } else {
        // Por defecto modo oscuro
        body.classList.add('dark-mode');
        body.classList.remove('light-mode');
        themeIcon.textContent = '☀️';
        themeText.textContent = 'Modo Claro';
    }
}

themeToggle.addEventListener('click', toggleTheme);

// ---------- FORMULARIO DE CONTACTO ----------

/**
 * Maneja el envío del formulario de contacto.
 * @param {Event} event - El evento submit.
 */
function handleContactSubmit(event) {
    event.preventDefault();
    
    // Obtener valores
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();
    
    // Validación simple
    if (!name || !email || !message) {
        formFeedback.textContent = '⚠️ Todos los campos son obligatorios.';
        formFeedback.className = 'form-feedback form-feedback--error';
        formFeedback.style.display = 'block';
        return;
    }
    
    if (!isValidEmail(email)) {
        formFeedback.textContent = '⚠️ Ingresa un correo electrónico válido.';
        formFeedback.className = 'form-feedback form-feedback--error';
        formFeedback.style.display = 'block';
        return;
    }
    
    // Simulación de envío exitoso (no se envía realmente)
    formFeedback.textContent = '✅ Mensaje cifrado enviado con éxito. Nos pondremos en contacto pronto.';
    formFeedback.className = 'form-feedback form-feedback--success';
    formFeedback.style.display = 'block';
    
    // Limpiar formulario
    contactForm.reset();
    
    showToast('📨 Mensaje enviado correctamente.', 'success', 3000);
    
    // Ocultar feedback después de unos segundos
    setTimeout(() => {
        formFeedback.style.display = 'none';
    }, 4000);
}

/**
 * Valida formato básico de email.
 * @param {string} email - El email a validar.
 * @returns {boolean} - True si el formato es válido.
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

contactForm.addEventListener('submit', handleContactSubmit);

// ---------- INICIALIZACIÓN ----------

/**
 * Estado inicial de la página:
 * - Desafío 1: Activo
 * - Desafío 2: Bloqueado (overlay, inputs deshabilitados)
 * - Desafío 3: Bloqueado
 * - Contenido oculto: Oculto
 * - Progreso: 0/3
 */
function initializePage() {
    // Cargar tema guardado
    loadSavedTheme();
    
    // Asegurar estado inicial del Desafío 2
    challenge2.classList.add('challenge-card--locked');
    challenge2.classList.remove('challenge-card--unlocked');
    riddleInput.disabled = true;
    riddleBtn.disabled = true;
    
    // Asegurar estado inicial del Desafío 3
    challenge3.classList.add('challenge-card--locked');
    challenge3.classList.remove('challenge-card--unlocked');
    codeInput.disabled = true;
    unlockBtn.disabled = true;
    unlockBtn.classList.remove('btn--enabled');
    unlockBtn.classList.add('btn--blocked');
    codeHint.style.display = 'none';
    
    // Ocultar contenido final
    hiddenContent.classList.remove('hidden-content--visible');
    
    // Reiniciar secuencia
    resetSequence();
    seqStatus.textContent = 'Esperando secuencia...';
    seqStatus.className = 'challenge-card__status';
    
    // Limpiar estados
    riddleStatus.textContent = '';
    riddleStatus.className = 'challenge-card__status';
    codeStatus.textContent = '';
    codeStatus.className = 'challenge-card__status';
    
    // Resetear variables de estado
    challenge1Completed = false;
    challenge2Completed = false;
    challenge3Completed = false;
    
    // Actualizar progreso a 0
    updateProgress(0);
    
    // Asegurar que scanlines estén visibles
    if (scanlines) {
        scanlines.style.display = 'block';
        scanlines.style.opacity = '';
    }
    
    // Limpiar formulario y feedback
    contactForm.reset();
    formFeedback.style.display = 'none';
    
    console.log('🔒 Sistema bloqueado. Resuelve los 3 desafíos para acceder.');
}

// Iniciar la página
initializePage();

// ---------- MENSAJE EN CONSOLA PARA CURIOSOS (easter egg) ----------
console.log(
    '%c🕵️ %cACCESO RESTRINGIDO %c- Escape Room',
    'font-size: 1.2em;',
    'color: #C20F47; font-weight: bold; font-size: 1.4em;',
    'color: #a090b0;'
);
console.log(
    '%c💡 Pista para el Desafío 3: %cCuando el sol y la luna se encuentran...',
    'color: #f39c12;',
    'color: #e0d8e8; font-style: italic;'
);
console.log(
    '%c🔍 ¿Inspeccionando el código? ¡Bien hecho, agente!',
    'color: #2ecc71;'
);