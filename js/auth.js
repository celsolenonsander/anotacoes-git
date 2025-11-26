import { Helpers } from './utils/helpers.js';

export class AuthManager {
    constructor() {
        this.user = null;
        this.init();
    }

    init() {
        auth.onAuthStateChanged((user) => {
            this.user = user;
            this.updateUI();
            
            if (user) {
                console.log('Usuário logado:', user.displayName);
                // Disparar evento customizado para o app saber que usuário está logado
                window.dispatchEvent(new CustomEvent('userAuthenticated', { detail: user }));
            } else {
                console.log('Usuário deslogado');
                window.dispatchEvent(new CustomEvent('userSignedOut'));
            }
        });
    }

    async loginWithGoogle() {
        try {
            const provider = new firebase.auth.GoogleAuthProvider();
            provider.addScope('profile');
            provider.addScope('email');
            
            const result = await auth.signInWithPopup(provider);
            Helpers.showToast(`Bem-vindo, ${result.user.displayName}!`, 'success');
            return result.user;
        } catch (error) {
            console.error('Erro no login:', error);
            Helpers.showToast('Erro no login: ' + error.message, 'danger');
        }
    }

    async logout() {
        try {
            await auth.signOut();
            Helpers.showToast('Logout realizado!', 'info');
        } catch (error) {
            console.error('Erro no logout:', error);
            Helpers.showToast('Erro no logout: ' + error.message, 'danger');
        }
    }

    updateUI() {
        const loginBtn = document.getElementById('loginBtn');
        const userInfo = document.getElementById('userInfo');
        const userName = document.getElementById('userName');
        const userAvatar = document.getElementById('userAvatar');

        if (this.user) {
            loginBtn.style.display = 'none';
            userInfo.style.display = 'flex';
            userName.textContent = this.user.displayName;
            userAvatar.src = this.user.photoURL || './assets/images/default-avatar.png';
        } else {
            loginBtn.style.display = 'block';
            userInfo.style.display = 'none';
        }
    }

    getCurrentUser() {
        return this.user;
    }

    isAuthenticated() {
        return this.user !== null;
    }
}