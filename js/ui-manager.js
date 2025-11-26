import { Helpers } from './utils/helpers.js';

export class UIManager {
    constructor(notesManager, categoriesManager) {
        this.notesManager = notesManager;
        this.categoriesManager = categoriesManager;
        this.components = {};
    }

    // ===== INICIALIZAÇÃO =====
    async inicializar() {
        await this.carregarComponentes();
        this.configurarEventos();
        this.atualizarUI();
    }

    async carregarComponentes() {
        try {
            const components = ['header', 'note-form', 'notes-list', 'stats-cards', 'modals'];
            
            for (const component of components) {
                const response = await fetch(`./components/${component}.html`);
                if (response.ok) {
                    this.components[component] = await response.text();
                } else {
                    console.warn(`Componente ${component} não encontrado, usando fallback`);
                    this.components[component] = this.getFallbackComponent(component);
                }
            }

            this.renderizarComponentes();
        } catch (error) {
            console.error('Erro ao carregar componentes:', error);
            this.usarFallbackUI();
        }
    }

    renderizarComponentes() {
        // Renderizar cada componente no DOM
        Object.keys(this.components).forEach(componentId => {
            const container = document.getElementById(componentId);
            if (container) {
                container.innerHTML = this.components[componentId];
            }
        });

        // Inicializar componentes Bootstrap
        this.inicializarBootstrapComponents();
    }

    // ===== ATUALIZAÇÃO DE UI =====
    async atualizarUI() {
        await this.atualizarListaAnotacoes();
        this.atualizarEstatisticas();
        this.atualizarFiltrosCategoria();
        this.atualizarSelectCategorias();
    }

    async atualizarListaAnotacoes() {
        const container = document.getElementById('notes-list-container');
        if (!container) return;

        const anotacoes = this.notesManager.filtrarAnotacoes();
        const categorias = this.categoriesManager.categorias;

        if (anotacoes.length === 0) {
            container.innerHTML = this.getEmptyState();
            return;
        }

        container.innerHTML = anotacoes.map(anotacao => {
            const categoria = categorias.find(c => c.id === anotacao.categoria);
            return this.renderAnotacao(anotacao, categoria);
        }).join('');
    }

    atualizarEstatisticas() {
        const stats = this.notesManager.getEstatisticas();
        
        document.getElementById('totalNotesCount').textContent = stats.total;
        document.getElementById('recentNotesCount').textContent = stats.hoje;
        document.getElementById('favoriteNotesCount').textContent = stats.favoritas;
        document.getElementById('totalCategoriesCount').textContent = this.categoriesManager.categorias.length;
    }

    atualizarSelectCategorias() {
        const select = document.getElementById('categoria');
        if (!select) return;

        select.innerHTML = '<option value="">Selecione uma categoria</option>';
        
        this.categoriesManager.categorias.forEach(categoria => {
            const option = document.createElement('option');
            option.value = categoria.id;
            option.textContent = categoria.nome;
            select.appendChild(option);
        });
    }

    atualizarFiltrosCategoria() {
        const container = document.getElementById('category-filters');
        if (!container) return;

        const categorias = this.categoriesManager.categorias;
        container.innerHTML = categorias.map(categoria => `
            <button class="btn btn-sm btn-category" 
                    data-category="${categoria.id}"
                    style="border-color: ${categoria.cor}; color: ${categoria.cor}">
                <span class="category-color" style="background-color: ${categoria.cor}"></span>
                ${categoria.nome}
            </button>
        `).join('');
    }

    // ===== RENDERIZAÇÃO =====
    renderAnotacao(anotacao, categoria) {
        const cor = categoria ? categoria.cor : '#667eea';
        const nomeCategoria = categoria ? categoria.nome : anotacao.categoria;

        return `
            <div class="card note-card mb-3" data-note-id="${anotacao.id}">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h5 class="card-title">${anotacao.titulo}</h5>
                        <div>
                            <span class="badge category-badge" style="background-color: ${cor}; color: white;">
                                ${nomeCategoria}
                            </span>
                        </div>
                    </div>
                    
                    <div class="mb-3">
                        <pre class="command-code" onclick="Helpers.copyToClipboard(this.textContent)">${anotacao.comando}</pre>
                    </div>
                    
                    ${anotacao.descricao ? `
                        <p class="card-text text-muted">${anotacao.descricao}</p>
                    ` : ''}
                    
                    <div class="d-flex justify-content-between align-items-center mt-3">
                        <small class="text-muted">
                            ${Helpers.formatDate(anotacao.dataCriacao)}
                        </small>
                        <div class="d-flex gap-2">
                            <button class="btn btn-outline-primary btn-sm" onclick="app.editarAnotacao('${anotacao.id}')">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-outline-${anotacao.favorito ? 'warning' : 'secondary'} btn-sm" 
                                    onclick="app.toggleFavorito('${anotacao.id}')">
                                <i class="bi bi-star${anotacao.favorito ? '-fill' : ''}"></i>
                            </button>
                            <button class="btn btn-outline-danger btn-sm" onclick="app.excluirAnotacao('${anotacao.id}')">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getEmptyState() {
        return `
            <div class="text-center empty-state py-5">
                <i class="bi bi-inbox display-1 d-block mb-3"></i>
                <h4>Nenhuma anotação encontrada</h4>
                <p class="text-muted">Tente ajustar os filtros ou criar uma nova anotação</p>
            </div>
        `;
    }

    // ===== EVENTOS =====
    configurarEventos() {
        // Busca com debounce
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', Helpers.debounce((e) => {
                this.notesManager.setBusca(e.target.value);
                this.atualizarListaAnotacoes();
            }, 300));
        }

        // Filtros de categoria
        document.addEventListener('click', (e) => {
            if (e.target.closest('.btn-category')) {
                const categoria = e.target.closest('.btn-category').dataset.category;
                this.notesManager.setFiltro(categoria);
                this.atualizarListaAnotacoes();
                
                // Atualizar estado ativo
                document.querySelectorAll('.btn-category').forEach(btn => {
                    btn.classList.remove('active');
                });
                e.target.closest('.btn-category').classList.add('active');
            }
        });
    }

    // ===== FALLBACKS =====
    getFallbackComponent(componentName) {
        const fallbacks = {
            'header': '<div>Header - Carregando...</div>',
            'note-form': '<div>Formulário - Carregando...</div>',
            'notes-list': '<div>Lista - Carregando...</div>',
            'stats-cards': '<div>Estatísticas - Carregando...</div>',
            'modals': '<div>Modals - Carregando...</div>'
        };
        return fallbacks[componentName] || '<div>Componente não disponível</div>';
    }

    usarFallbackUI() {
        document.body.innerHTML = `
            <div class="container py-5">
                <div class="alert alert-warning">
                    <h4>Erro ao carregar a interface</h4>
                    <p>Alguns componentes não puderam ser carregados. Recarregue a página.</p>
                </div>
            </div>
        `;
    }

    inicializarBootstrapComponents() {
        // Inicializar tooltips, modals, etc.
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.map(function (tooltipTriggerEl) {
            return new bootstrap.Tooltip(tooltipTriggerEl);
        });
    }
}