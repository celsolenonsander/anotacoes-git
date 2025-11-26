class GitNotesApp {
    constructor() {
        this.authManager = new AuthManager();
        this.storageManager = new StorageManager();
        this.notesManager = new NotesManager(this.storageManager);
        this.categoriesManager = new CategoriesManager(this.storageManager);
        this.uiManager = new UIManager(this.notesManager, this.categoriesManager);
        
        this.init();
    }

    async init() {
        try {
            console.log('🚀 Git Notes App inicializando...');
            
            // Inicializar UI primeiro
            await this.uiManager.inicializar();
            
            // Configurar auth state listener
            this.configurarAuthListener();
            
            console.log('✅ Git Notes App inicializado com sucesso!');
            
        } catch (error) {
            console.error('❌ Erro ao inicializar app:', error);
            Helpers.showToast('Erro ao carregar aplicação', 'danger');
        }
    }

    configurarAuthListener() {
        this.authManager.init();
    }

    // Métodos públicos para uso global
    salvarAnotacao() {
        if (this.notesManager) {
            // Implementação será adicionada depois
            console.log('Salvar anotação');
        }
    }

    editarAnotacao(id) {
        console.log('Editar anotação:', id);
        if (this.notesManager) {
            this.notesManager.prepararEdicao(id);
        }
    }

    excluirAnotacao(id) {
        console.log('Excluir anotação:', id);
        if (this.notesManager && confirm('Tem certeza?')) {
            this.notesManager.excluirAnotacao(id);
        }
    }

    toggleFavorito(id) {
        console.log('Toggle favorito:', id);
        if (this.notesManager) {
            this.notesManager.toggleFavorito(id);
        }
    }
}

// Inicializar app quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    window.app = new GitNotesApp();
});

// Debug helper
window.debugApp = () => {
    console.log('=== DEBUG APP ===');
    console.log('App:', window.app);
    console.log('Auth:', window.app?.authManager);
    console.log('Notes:', window.app?.notesManager);
    console.log('UI:', window.app?.uiManager);
    console.log('=================');
};

// Métodos globais para os event listeners do HTML
window.salvarAnotacao = () => window.app?.salvarAnotacao();
window.editarAnotacao = (id) => window.app?.editarAnotacao(id);
window.excluirAnotacao = (id) => window.app?.excluirAnotacao(id);
window.toggleFavorito = (id) => window.app?.toggleFavorito(id);