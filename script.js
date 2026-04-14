/**
 * TalkFree - Engine Versão Lite (Sem Storage)
 * Focado em performance e estabilidade no GitHub Pages
 */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getDatabase, ref, push, onValue, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyB_TFJrKRL4M3_yewpOIKQBmQzmzCQvkKc",
    authDomain: "testechat-16172.firebaseapp.com",
    projectId: "testechat-16172",
    storageBucket: "testechat-16172.firebasestorage.app",
    messagingSenderId: "464961911833",
    appId: "1:464961911833:web:97dc9cf1f08ea34dd87e88"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

const loginBtn = document.getElementById('loginBtn');
const sendBtn = document.getElementById('sendBtn');

// --- AUTENTICAÇÃO ---
if (loginBtn) {
    loginBtn.onclick = async () => {
        const email = document.getElementById('email').value;
        const pass = document.getElementById('password').value;
        try {
            await signInWithEmailAndPassword(auth, email, pass);
            window.location.href = 'chat.html';
        } catch (e) { 
            console.error("[ERROR] Falha no login", e);
            alert("Erro: Certifique-se de que habilitou o login por E-mail no console do Firebase."); 
        }
    };

    document.getElementById('registerBtn').onclick = async () => {
        const email = document.getElementById('email').value;
        const pass = document.getElementById('password').value;
        try {
            await createUserWithEmailAndPassword(auth, email, pass);
            alert("Cadastro realizado!");
        } catch (e) { alert("Erro ao cadastrar: " + e.message); }
    };
}

// --- CHAT ---
if (sendBtn) {
    const messageInput = document.getElementById('messageInput');
    const messagesList = document.getElementById('messagesList');

    onAuthStateChanged(auth, (user) => {
        if (!user) window.location.href = 'index.html';
        else startRealtimeChat();
    });

    sendBtn.onclick = async () => {
        const text = messageInput.value.trim();
        if (!text) return;

        try {
            await push(ref(db, 'messages'), {
                sender: auth.currentUser.email,
                text: text,
                timestamp: serverTimestamp()
            });
            messageInput.value = "";
            console.log("[INFO] Mensagem enviada para o banco.");
        } catch (e) { console.error("[ERROR] Falha ao enviar", e); }
    };

    function startRealtimeChat() {
        onValue(ref(db, 'messages'), (snap) => {
            messagesList.innerHTML = "";
            snap.forEach(child => {
                const data = child.val();
                const isMe = data.sender === auth.currentUser.email;
                const div = document.createElement('div');
                div.className = `msg ${isMe ? 'sent' : 'received'}`;
                div.innerHTML = `<small>${data.sender}</small>${data.text}`;
                messagesList.appendChild(div);
            });
            messagesList.scrollTop = messagesList.scrollHeight;
        });
    }

    document.getElementById('logoutBtn').onclick = () => {
        signOut(auth).then(() => window.location.href = 'index.html');
    };
}
