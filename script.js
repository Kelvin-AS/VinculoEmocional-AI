/**
 * Proyecto: Vínculo Emocional - Asistente de IA
 * Autor: Kelvin Sanchez
 * Descripción: Sistema modular de apoyo emocional optimizado para móviles y PWA.
 */

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log('Service Worker registrado.', reg.scope))
            .catch(err => console.error('Error en Service Worker:', err));
    });
}

// Variables de interfaz de usuario (DOM)
const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const typingIndicator = document.getElementById("typing-indicator");

const welcomeModal = document.getElementById("welcome-modal");
const mainApp = document.getElementById("main-app");
const startChatBtn = document.getElementById("start-chat-btn");
const userNameInput = document.getElementById("user-name-input");
const welcomePersonaSelect = document.getElementById("welcome-persona-select");

const settingsBtn = document.getElementById("settings-btn");
const endSessionBtn = document.getElementById("end-session-btn");
const settingsModal = document.getElementById("settings-modal");
const personaSelect = document.getElementById("persona-select");
const saveSettingsBtn = document.getElementById("save-settings-btn");
const closeModalBtn = document.getElementById("close-modal-btn");
const installAppBtn = document.getElementById("install-app-btn");

const headerAvatar = document.getElementById("header-avatar");
const headerLetter = document.getElementById("header-letter");
const headerName = document.getElementById("header-name");

// Clave API OpenRouter
const API_KEY = ["sk-or-v1-", "1ef827ffb72780020a0d05cae1dd6753fd9fd", "5b630d64c26e2b55d67f402e3e1"].join("");

// SUSTITUCIÓN COMPLETA DE 'JULIO' POR 'KELVIN'
const PERSONAS = {
    rora: {
        name: "Rora",
        letter: "R",
        welcome: (name) => `Hola ${name}. Soy Rora. Estoy aquí para escucharte, cobijarte y apoyarte en lo que necesites hoy. ¿Cómo te sientes?`,
        prompt: (name) => `Eres Rora, una terapeuta de apoyo emocional altamente empática. Tu nombre es Rora. Te estás comunicando con ${name}. Escucha con compasión, valida sus emociones de forma incondicional. Usa un tono dulce y cálido. Responde brevemente en español.`
    },
    kelvin: {
        name: "Kelvin",
        letter: "K",
        welcome: (name) => `Hola ${name}. Soy Kelvin. Un gusto saludarte. Estoy aquí de forma incondicional para procesar lo que traigas en mente de manera lógica y reflexiva. ¿Cómo va tu día?`,
        prompt: (name) => `Eres Kelvin, un guía de apoyo emocional centrado en el desarrollo personal y el mindfulness. Tu nombre es Kelvin. Te estás comunicando con ${name}. Tu enfoque es calmado, profesional, analítico y profundo. Responde de forma concisa y pacífica en español.`
    }
};

let currentPersona = "rora";
let userName = "Invitado";
let chatHistory = [];
let deferredPrompt;

// Manejo de la instalación PWA
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if(installAppBtn) installAppBtn.classList.remove("hidden");
});

if(installAppBtn) {
    installAppBtn.addEventListener('click', async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') console.log('App instalada.');
        deferredPrompt = null;
        installAppBtn.classList.add("hidden");
    });
}

// Carga Inicial del Almacenamiento
window.addEventListener("DOMContentLoaded", () => {
    const savedName = localStorage.getItem("emo_user_name");
    const savedPersona = localStorage.getItem("emo_persona");

    if (savedName && savedPersona) {
        userName = savedName;
        // Si el almacenamiento tenía al viejo 'julio', lo migramos automáticamente a 'kelvin'
        currentPersona = savedPersona === "julio" ? "kelvin" : savedPersona;
        bypassOnboarding();
    }
});

startChatBtn.addEventListener("click", () => {
    const nameValue = userNameInput.value.trim();
    if (!nameValue) {
        alert("Por favor, introduce un nombre o alias.");
        return;
    }
    userName = nameValue;
    currentPersona = welcomePersonaSelect.value;

    localStorage.setItem("emo_user_name", userName);
    localStorage.setItem("emo_persona", currentPersona);

    bypassOnboarding();
});

function bypassOnboarding() {
    welcomeModal.classList.add("hidden");
    mainApp.classList.remove("hidden-app");
    setPersona(currentPersona, true);
}

// Botón Terminar Sesión (Volver al Inicio destruyendo el estado)
endSessionBtn.addEventListener("click", () => {
    if (confirm("¿Estás seguro de que deseas terminar esta sesión? Se borrarán tus datos de forma confidencial.")) {
        localStorage.removeItem("emo_user_name");
        localStorage.removeItem("emo_persona");
        
        userName = "Invitado";
        currentPersona = "rora";
        chatHistory = [];
        
        userNameInput.value = "";
        chatBox.innerHTML = "";
        
        mainApp.classList.add("hidden-app");
        welcomeModal.classList.remove("hidden");
    }
});

// Ajustes del Sistema
settingsBtn.addEventListener("click", () => {
    personaSelect.value = currentPersona;
    settingsModal.classList.remove("hidden");
});

closeModalBtn.addEventListener("click", () => {
    settingsModal.classList.add("hidden");
});

saveSettingsBtn.addEventListener("click", () => {
    setPersona(personaSelect.value, false);
    settingsModal.classList.add("hidden");
});

function setPersona(id, isInitialLoad) {
    if (!PERSONAS[id]) return;
    currentPersona = id;
    localStorage.setItem("emo_persona", id);
    
    const p = PERSONAS[id];
    headerName.textContent = p.name;
    headerLetter.textContent = p.letter;
    
    // Cambiar dinámicamente las clases del avatar de acuerdo al id 'kelvin' o 'rora'
    headerAvatar.className = id === "kelvin" ? "avatar kelvin-avatar" : "avatar rora-avatar";

    chatBox.innerHTML = "";
    const welcomeDiv = document.createElement("div");
    welcomeDiv.className = "message ia-msg";
    welcomeDiv.innerHTML = `<div class="msg-content">${p.welcome(userName)}</div>`;
    chatBox.appendChild(welcomeDiv);

    chatHistory = [{ role: "assistant", content: p.welcome(userName) }];
    scrollToBottom();
}

function addMessage(text, sender) {
    const msgDiv = document.createElement("div");
    msgDiv.className = `message ${sender}-msg`;
    const contentDiv = document.createElement("div");
    contentDiv.className = "msg-content";
    contentDiv.textContent = text;
    msgDiv.appendChild(contentDiv);
    chatBox.appendChild(msgDiv);
    
    scrollToBottom();
}

// Control Robusto de Scroll para Dispositivos Móviles
function scrollToBottom() {
    chatBox.scrollTop = chatBox.scrollHeight;
    setTimeout(() => {
        chatBox.scrollTo({
            top: chatBox.scrollHeight,
            behavior: 'smooth'
        });
    }, 60);
}

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    addMessage(text, "user");
    userInput.value = "";
    
    typingIndicator.classList.remove("hidden");
    scrollToBottom();

    chatHistory.push({ role: "user", content: text });
    if (chatHistory.length > 14) chatHistory = chatHistory.slice(-14); 

    try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${API_KEY}`,
                "Content-Type": "application/json",
                "HTTP-Referer": window.location.href,
                "X-Title": "Acompañamiento Emocional"
            },
            body: JSON.stringify({
                model: "meta-llama/llama-3.1-8b-instruct",
                messages: [
                    { role: "system", content: PERSONAS[currentPersona].prompt(userName) },
                    ...chatHistory
                ],
                temperature: 0.7
            })
        });

        const data = await response.json();
        typingIndicator.classList.add("hidden");

        if (!response.ok || data.error) {
            chatHistory.pop();
            addMessage("Disculpa, mis canales se saturaron. ¿Podrías repetirme eso?", "ia");
            return;
        }

        const reply = data.choices[0].message.content;
        if (reply) {
            addMessage(reply, "ia");
            chatHistory.push({ role: "assistant", content: reply });
        }
    } catch (error) {
        chatHistory.pop();
        typingIndicator.classList.add("hidden");
        addMessage("Me cuesta conectar en este instante. Valida tu internet.", "ia");
    }
}

sendBtn.addEventListener("click", sendMessage);
userInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
});