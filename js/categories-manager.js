import { CATEGORIAS_PADRAO } from './utils/constants.js';
import { Helpers } from './utils/helpers.js';

export class CategoriesManager {
    constructor(storageManager) {
        this.storage = storageManager;
        this.categorias = [];
    }

    async carregarCategorias() {
        try {
            this.categorias = await this.storage.getCategorias();
            return this.categorias;
        } catch (error) {
            console.error('Erro ao carregar categorias:', error);
            throw error;
        }
    }

    async criarCategoria(dadosCategoria) {
        try {
            const categoria = {
                id: Helpers.slugify(dadosCategoria.nome),
                nome: dadosCategoria.nome.trim(),
                cor: dadosCategoria.cor,
                icone: dadosCategoria.icone || 'tag',
                dataCriacao: new Date().toISOString()
            };

            // Verificar se já existe
            if (this.categorias.find(c => c.id === categoria.id)) {
                throw new Error('Já existe uma categoria com este nome');
            }

            await this.storage.saveCategoria(categoria);
            this.categorias.push(categoria);

            return categoria;
        } catch (error) {
            console.error('Erro ao criar categoria:', error);
            throw error;
        }
    }

    async excluirCategoria(id) {
        try {
            // Verificar se é categoria padrão
            const categoriasPadrao = CATEGORIAS_PADRAO.map(c => c.id);
            if (categoriasPadrao.includes(id)) {
                throw new Error('Não é possível excluir categorias padrão');
            }

            await this.storage.deleteCategoria(id);
            this.categorias = this.categorias.filter(c => c.id !== id);

            return true;
        } catch (error) {
            console.error('Erro ao excluir categoria:', error);
            throw error;
        }
    }

    getCategoriaPorId(id) {
        return this.categorias.find(c => c.id === id);
    }

    getCategoriasParaSelect() {
        return this.categorias.map(cat => ({
            value: cat.id,
            text: cat.nome
        }));
    }

    categoriaExiste(nome) {
        const id = Helpers.slugify(nome);
        return this.categorias.some(c => c.id === id);
    }
}