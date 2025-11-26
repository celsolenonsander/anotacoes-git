import { AuthManager } from './auth.js';
import { StorageManager } from './storage-manager.js';
import { NotesManager } from './notes-manager.js';
import { CategoriesManager } from './categories-manager.js';
import { UIManager } from './ui-manager.js';
import { Helpers } from './utils/helpers.js';
import { Validators } from './utils/validators.js';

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
            // Registrar Service Worker para PWA
            if ('serviceWorker' in navigator) {
                try {
                    const registration = await navigator.serviceWorker.register('/sw.js');
                    console.log('Service Worker registrado:', registration);
                    
                    // Verificar atualizações do Service Worker
                    registration.addEventListener('updatefound', () => {
                        const newWorker = registration.installing;
                        console.log('Nova versão do Service Worker encontrada:', newWorker);
                        
                        newWorker.addEventListener('statechange', () => {
                            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                                Helpers.showToast('Nova versão disponível! Recarregue a página.', 'info');
                            }
                        });
                    });
                } catch (error) {
                    console.log('Falha ao registrar Service Worker:', error);
                }
            }

            // Configurar eventos globais
            this.configurarEventosGlobais();
            
            // Inicializar UI
            await this.uiManager.inicializar();
            
            // Configurar auth state listener
            this.configurarAuthListener();
            
            // Configurar validações em tempo real
            this.configurarValidacoesEmTempoReal();
            
            console.log('Git Notes App inicializado com sucesso!');
            
        } catch (error) {
            console.error('Erro ao inicializar app:', error);
            Helpers.showToast('Erro ao carregar aplicação', 'danger');
        }
    }

    configurarEventosGlobais() {
        // Eventos de autenticação
        window.addEventListener('userAuthenticated', (event) => {
            const user = event.detail;
            this.storageManager.setUser(user);
            this.carregarDadosUsuario();
            document.body.classList.add('user-logged-in');
        });

        window.addEventListener('userSignedOut', () => {
            this.storageManager.setUser(null);
            this.limparDados();
            document.body.classList.remove('user-logged-in');
        });

        // Eventos de formulário
        document.addEventListener('submit', (e) => {
            if (e.target.id === 'noteForm') {
                e.preventDefault();
                this.salvarAnotacao();
            }
            if (e.target.id === 'categoryForm') {
                e.preventDefault();
                this.adicionarCategoria();
            }
        });

        // Eventos de botão
        document.addEventListener('click', (e) => {
            if (e.target.id === 'loginBtn') {
                this.authManager.loginWithGoogle();
            }
            if (e.target.closest('#userInfo button')) {
                this.authManager.logout();
            }
            if (e.target.id === 'btnClearFilters') {
                this.limparFiltros();
            }
            if (e.target.id === 'btnExport') {
                this.exportarDados();
            }
            if (e.target.id === 'btnImport') {
                document.getElementById('fileInput').click();
            }
            if (e.target.id === 'btnReset') {
                this.restaurarPadrao();
            }
            if (e.target.id === 'btnCancel') {
                this.cancelarEdicao();
            }
        });

        // Evento de importação de arquivo
        document.getElementById('fileInput').addEventListener('change', (e) => {
            this.importarDados(e.target.files[0]);
        });

        // Evento para cor da categoria
        document.getElementById('categoriaCor')?.addEventListener('input', (e) => {
            this.atualizarPreviewCorCategoria(e.target.value);
        });

        // Prevenir F5 e Ctrl+R para melhor experiência PWA
        window.addEventListener('beforeunload', (e) => {
            if (this.notesManager.anotacoes.length > 0) {
                e.returnValue = 'Tem certeza que deseja sair? Suas alterações podem ser perdidas.';
            }
        });

        // Sincronização quando voltar online
        window.addEventListener('online', () => {
            Helpers.showToast('Conexão restaurada - sincronizando dados...', 'success');
            this.verificarSincronizacao();
        });

        window.addEventListener('offline', () => {
            Helpers.showToast('Você está offline - modo local ativado', 'warning');
        });
    }

    configurarAuthListener() {
        // Listener para mudanças de autenticação
        this.authManager.init();
    }

    configurarValidacoesEmTempoReal() {
        // Configurar validações em tempo real quando os elementos existirem
        setTimeout(() => {
            const tituloInput = document.getElementById('titulo');
            const comandoInput = document.getElementById('comando');
            const descricaoInput = document.getElementById('descricao');
            const categoriaInput = document.getElementById('categoria');

            if (tituloInput) {
                Validators.configurarValidacaoEmTempoReal(
                    tituloInput, 
                    Validators.validarTitulo
                );
            }

            if (comandoInput) {
                Validators.configurarValidacaoEmTempoReal(
                    comandoInput, 
                    Validators.validarComando
                );
            }

            if (descricaoInput) {
                Validators.configurarValidacaoEmTempoReal(
                    descricaoInput, 
                    Validators.validarDescricao
                );
            }

            if (categoriaInput) {
                categoriaInput.addEventListener('change', () => {
                    const resultado = Validators.validarCategoria(
                        categoriaInput.value,
                        this.categoriesManager.categorias
                    );
                    Validators.atualizarEstadoValidacao(
                        categoriaInput, 
                        categoriaInput.parentNode.querySelector('.invalid-feedback') || 
                        Validators.criarElementoFeedback(categoriaInput),
                        resultado
                    );
                });
            }
        }, 1000);
    }

    async carregarDadosUsuario() {
        try {
            Helpers.showToast('Carregando suas anotações...', 'info');
            
            const [anotacoes, categorias] = await Promise.all([
                this.notesManager.carregarAnotacoes(),
                this.categoriesManager.carregarCategorias()
            ]);

            await this.uiManager.atualizarUI();
            
            Helpers.showToast(`Carregadas ${anotacoes.length} anotações e ${categorias.length} categorias`, 'success');
            
        } catch (error) {
            console.error('Erro ao carregar dados:', error);
            
            if (error.message.includes('offline') || !navigator.onLine) {
                Helpers.showToast('Você está offline - usando dados locais', 'warning');
            } else {
                Helpers.showToast('Erro ao carregar dados: ' + error.message, 'danger');
            }
        }
    }

    async salvarAnotacao() {
        if (!this.authManager.isAuthenticated()) {
            Helpers.showToast('Faça login para salvar anotações', 'warning');
            return;
        }

        try {
            const formData = {
                titulo: document.getElementById('titulo').value,
                categoria: document.getElementById('categoria').value,
                comando: document.getElementById('comando').value,
                descricao: document.getElementById('descricao').value,
                favorito: document.getElementById('favorito').checked
            };

            // Validações
            const validacaoTitulo = Validators.validarTitulo(formData.titulo);
            const validacaoComando = Validators.validarComando(formData.comando);
            const validacaoCategoria = Validators.validarCategoria(
                formData.categoria, 
                this.categoriesManager.categorias
            );
            const validacaoDescricao = Validators.validarDescricao(formData.descricao);

            if (!validacaoTitulo.isValid) {
                Helpers.showToast(validacaoTitulo.message, 'warning');
                document.getElementById('titulo').focus();
                return;
            }

            if (!validacaoComando.isValid) {
                Helpers.showToast(validacaoComando.message, 'warning');
                document.getElementById('comando').focus();
                return;
            }

            if (!validacaoCategoria.isValid) {
                Helpers.showToast(validacaoCategoria.message, 'warning');
                document.getElementById('categoria').focus();
                return;
            }

            if (!validacaoDescricao.isValid) {
                Helpers.showToast(validacaoDescricao.message, 'warning');
                document.getElementById('descricao').focus();
                return;
            }

            // Se chegou aqui, todas as validações passaram
            const anotacao = await this.notesManager.salvarAnotacao(formData);
            
            await this.uiManager.atualizarUI();
            this.limparFormulario();
            
            const msg = this.notesManager.estaEditando() ? 'Anotação atualizada!' : 'Anotação salva!';
            Helpers.showToast(msg, 'success');
            
        } catch (error) {
            console.error('Erro ao salvar anotação:', error);
            
            if (error.message.includes('offline') || !navigator.onLine) {
                Helpers.showToast('Anotação salva localmente - sincronizará quando online', 'warning');
            } else {
                Helpers.showToast('Erro ao salvar anotação: ' + error.message, 'danger');
            }
        }
    }

    async editarAnotacao(id) {
        try {
            const anotacao = this.notesManager.prepararEdicao(id);
            if (anotacao) {
                document.getElementById('editId').value = anotacao.id;
                document.getElementById('titulo').value = anotacao.titulo;
                document.getElementById('categoria').value = anotacao.categoria;
                document.getElementById('comando').value = anotacao.comando;
                document.getElementById('descricao').value = anotacao.descricao || '';
                document.getElementById('favorito').checked = anotacao.favorito;
                
                document.getElementById('btnCancel').style.display = 'block';
                document.getElementById('formTitle').textContent = 'Editar Anotação';
                document.getElementById('submitText').textContent = 'Atualizar Anotação';
                
                // Aplicar validações visuais para os campos preenchidos
                this.aplicarValidacoesVisuais();
                
                document.getElementById('titulo').scrollIntoView({ behavior: 'smooth' });
            }
        } catch (error) {
            console.error('Erro ao editar anotação:', error);
            Helpers.showToast('Erro ao carregar anotação para edição', 'danger');
        }
    }

    aplicarValidacoesVisuais() {
        // Aplicar estado válido visual para campos preenchidos
        const inputs = ['titulo', 'comando', 'categoria'];
        inputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input && input.value) {
                input.classList.add('is-valid');
            }
        });
    }

    async excluirAnotacao(id) {
        if (!confirm('Tem certeza que deseja excluir esta anotação?')) {
            return;
        }

        try {
            await this.notesManager.excluirAnotacao(id);
            await this.uiManager.atualizarUI();
            Helpers.showToast('Anotação excluída!', 'warning');
        } catch (error) {
            console.error('Erro ao excluir anotação:', error);
            Helpers.showToast('Erro ao excluir anotação: ' + error.message, 'danger');
        }
    }

    async toggleFavorito(id) {
        try {
            await this.notesManager.toggleFavorito(id);
            await this.uiManager.atualizarListaAnotacoes();
            
            // Feedback visual imediato
            const anotacao = this.notesManager.anotacoes.find(a => a.id === id);
            if (anotacao) {
                const msg = anotacao.favorito ? 'Adicionada aos favoritos!' : 'Removida dos favoritos!';
                Helpers.showToast(msg, 'info');
            }
        } catch (error) {
            console.error('Erro ao alternar favorito:', error);
            Helpers.showToast('Erro ao atualizar favorito', 'danger');
        }
    }

    async adicionarCategoria() {
        try {
            const nomeInput = document.getElementById('novaCategoria');
            const corInput = document.getElementById('categoriaCor');
            
            const formData = {
                nome: nomeInput.value,
                cor: corInput.value
            };

            // Validações
            const validacaoNome = Validators.validarNomeCategoria(formData.nome);
            const validacaoCor = Validators.validarCorCategoria(formData.cor);

            if (!validacaoNome.isValid) {
                Helpers.showToast(validacaoNome.message, 'warning');
                nomeInput.focus();
                return;
            }

            if (!validacaoCor.isValid) {
                Helpers.showToast(validacaoCor.message, 'warning');
                return;
            }

            await this.categoriesManager.criarCategoria(formData);
            await this.uiManager.atualizarUI();
            
            document.getElementById('categoryForm').reset();
            this.atualizarPreviewCorCategoria('#667eea'); // Reset para cor padrão
            
            Helpers.showToast('Categoria criada com sucesso!', 'success');
            
            // Fechar modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('categoriasModal'));
            if (modal) {
                modal.hide();
            }
            
        } catch (error) {
            console.error('Erro ao criar categoria:', error);
            Helpers.showToast('Erro ao criar categoria: ' + error.message, 'danger');
        }
    }

    atualizarPreviewCorCategoria(cor) {
        const previewElement = document.getElementById('corSelecionada');
        if (previewElement) {
            previewElement.style.backgroundColor = cor;
            previewElement.textContent = cor;
            previewElement.style.color = this.getContrastColor(cor);
        }
    }

    getContrastColor(hexcolor) {
        // Função para determinar cor do texto com base no fundo
        hexcolor = hexcolor.replace("#", "");
        const r = parseInt(hexcolor.substr(0, 2), 16);
        const g = parseInt(hexcolor.substr(2, 2), 16);
        const b = parseInt(hexcolor.substr(4, 2), 16);
        const brightness = ((r * 299) + (g * 587) + (b * 114)) / 1000;
        return brightness > 128 ? '#000000' : '#FFFFFF';
    }

    limparFormulario() {
        document.getElementById('noteForm').reset();
        document.getElementById('editId').value = '';
        document.getElementById('btnCancel').style.display = 'none';
        document.getElementById('formTitle').textContent = 'Nova Anotação';
        document.getElementById('submitText').textContent = 'Salvar Anotação';
        
        // Limpar estados de validação visual
        const inputs = document.querySelectorAll('#noteForm .is-valid, #noteForm .is-invalid');
        inputs.forEach(input => {
            input.classList.remove('is-valid', 'is-invalid');
        });
        
        const feedbacks = document.querySelectorAll('.valid-feedback, .invalid-feedback');
        feedbacks.forEach(feedback => feedback.remove());
        
        this.notesManager.cancelarEdicao();
    }

    cancelarEdicao() {
        this.limparFormulario();
        Helpers.showToast('Edição cancelada', 'info');
    }

    limparFiltros() {
        this.notesManager.setFiltro('all');
        this.notesManager.setBusca('');
        document.getElementById('searchInput').value = '';
        this.uiManager.atualizarListaAnotacoes();
        Helpers.showToast('Filtros limpos', 'info');
    }

    limparDados() {
        this.notesManager.anotacoes = [];
        this.categoriesManager.categorias = [];
        this.uiManager.atualizarUI();
    }

    async exportarDados() {
        try {
            if (!this.authManager.isAuthenticated()) {
                Helpers.showToast('Faça login para exportar dados', 'warning');
                return;
            }

            const data = await this.storageManager.exportData();
            const dataStr = JSON.stringify(data, null, 2);
            const blob = new Blob([dataStr], { type: 'application/json' });
            
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `git-notes-backup-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            Helpers.showToast('Dados exportados com sucesso!', 'success');
        } catch (error) {
            console.error('Erro ao exportar dados:', error);
            Helpers.showToast('Erro ao exportar dados: ' + error.message, 'danger');
        }
    }

    async importarDados(file) {
        if (!file) return;

        try {
            // Validar arquivo
            const validacaoTamanho = Validators.validarTamanhoArquivo(file, 5); // 5MB max
            const validacaoTipo = Validators.validarTipoArquivo(file, ['application/json']);

            if (!validacaoTamanho.isValid) {
                Helpers.showToast(validacaoTamanho.message, 'warning');
                return;
            }

            if (!validacaoTipo.isValid) {
                Helpers.showToast(validacaoTipo.message, 'warning');
                return;
            }

            const text = await file.text();
            const validacaoJSON = Validators.validarJSON(text);
            
            if (!validacaoJSON.isValid) {
                Helpers.showToast(validacaoJSON.message, 'warning');
                return;
            }

            const data = validacaoJSON.data;
            const validacaoDados = Validators.validarDadosImportacao(data);
            
            if (!validacaoDados.isValid) {
                Helpers.showToast('Dados inválidos: ' + validacaoDados.errors[0], 'warning');
                return;
            }

            if (!confirm(`Isso substituirá todos os seus dados atuais. 
                \nSerão importadas: 
                \n- ${data.anotacoes.length} anotações
                \n- ${data.categorias.length} categorias
                \n\nContinuar?`)) {
                return;
            }

            await this.storageManager.importData(data);
            await this.carregarDadosUsuario();
            
            Helpers.showToast('Dados importados com sucesso!', 'success');
        } catch (error) {
            console.error('Erro ao importar dados:', error);
            Helpers.showToast('Erro ao importar dados: ' + error.message, 'danger');
        } finally {
            // Limpar input de arquivo
            document.getElementById('fileInput').value = '';
        }
    }

    async restaurarPadrao() {
        if (!confirm('⚠️ ATENÇÃO!\n\nIsso restaurará os dados padrão e removerá TODAS as suas anotações e categorias personalizadas.\n\nEsta ação não pode ser desfeita!\n\nContinuar?')) {
            return;
        }

        try {
            Helpers.showToast('Restaurando dados padrão...', 'info');
            
            // Limpar dados atuais
            await this.storageManager.criarDadosPadrao();
            await this.carregarDadosUsuario();
            
            Helpers.showToast('Dados padrão restaurados com sucesso!', 'success');
        } catch (error) {
            console.error('Erro ao restaurar padrão:', error);
            Helpers.showToast('Erro ao restaurar dados padrão: ' + error.message, 'danger');
        }
    }

    async verificarSincronizacao() {
        // Verificar se há dados pendentes de sincronização
        try {
            // Recarregar dados do Firestore para garantir sincronização
            await this.carregarDadosUsuario();
        } catch (error) {
            console.log('Erro na sincronização:', error);
        }
    }

    // Método para debug (remover em produção)
    debugInfo() {
        console.log('=== DEBUG INFO ===');
        console.log('Usuário:', this.authManager.user);
        console.log('Anotações:', this.notesManager.anotacoes.length);
        console.log('Categorias:', this.categoriesManager.categorias.length);
        console.log('Online:', navigator.onLine);
        console.log('Service Worker:', navigator.serviceWorker?.controller);
        console.log('==================');
    }
}

// Inicializar app quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    window.app = new GitNotesApp();
});

// Exportar para uso global
window.Helpers = Helpers;
window.Validators = Validators;

// Adicionar método de debug global (remover em produção)
window.debugApp = () => {
    if (window.app) {
        window.app.debugInfo();
    }
};

// Handler global de erros
window.addEventListener('error', (event) => {
    console.error('Erro global:', event.error);
    
    if (window.app) {
        Helpers.showToast('Ocorreu um erro inesperado', 'danger');
    }
});

// Handler para promises não tratadas
window.addEventListener('unhandledrejection', (event) => {
    console.error('Promise rejeitada não tratada:', event.reason);
    event.preventDefault();
});