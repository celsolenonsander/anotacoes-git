import { Helpers } from './utils/helpers.js';

export class NotesManager {
    constructor(storageManager) {
        this.storage = storageManager;
        this.anotacoes = [];
        this.filtroAtual = 'all';
        this.buscaAtual = '';
        this.editandoId = null;
    }

    async carregarAnotacoes() {
        try {
            this.anotacoes = await this.storage.getAnotacoes();
            return this.anotacoes;
        } catch (error) {
            console.error('Erro ao carregar anotações:', error);
            throw error;
        }
    }

    async salvarAnotacao(dadosAnotacao) {
        try {
            const anotacao = {
                id: this.editandoId || Helpers.generateId(),
                titulo: dadosAnotacao.titulo.trim(),
                categoria: dadosAnotacao.categoria,
                comando: dadosAnotacao.comando.trim(),
                descricao: dadosAnotacao.descricao.trim(),
                favorito: dadosAnotacao.favorito || false,
                dataCriacao: this.editandoId ? dadosAnotacao.dataCriacao : new Date().toISOString(),
                dataAtualizacao: new Date().toISOString()
            };

            await this.storage.saveAnotacao(anotacao);

            if (this.editandoId) {
                // Atualizar na lista
                const index = this.anotacoes.findIndex(a => a.id === this.editandoId);
                if (index !== -1) {
                    this.anotacoes[index] = anotacao;
                }
                this.editandoId = null;
            } else {
                // Adicionar nova
                this.anotacoes.unshift(anotacao);
            }

            return anotacao;
        } catch (error) {
            console.error('Erro ao salvar anotação:', error);
            throw error;
        }
    }

    async excluirAnotacao(id) {
        try {
            await this.storage.deleteAnotacao(id);
            this.anotacoes = this.anotacoes.filter(a => a.id !== id);
        } catch (error) {
            console.error('Erro ao excluir anotação:', error);
            throw error;
        }
    }

    async toggleFavorito(id) {
        try {
            const anotacao = this.anotacoes.find(a => a.id === id);
            if (anotacao) {
                anotacao.favorito = !anotacao.favorito;
                anotacao.dataAtualizacao = new Date().toISOString();
                await this.storage.saveAnotacao(anotacao);
                return anotacao;
            }
        } catch (error) {
            console.error('Erro ao alternar favorito:', error);
            throw error;
        }
    }

    // Filtros e Busca
    filtrarAnotacoes() {
        let anotacoesFiltradas = this.anotacoes;

        // Filtro por categoria
        if (this.filtroAtual !== 'all') {
            if (this.filtroAtual === 'favoritas') {
                anotacoesFiltradas = anotacoesFiltradas.filter(a => a.favorito);
            } else {
                anotacoesFiltradas = anotacoesFiltradas.filter(a => a.categoria === this.filtroAtual);
            }
        }

        // Busca
        if (this.buscaAtual) {
            const termo = this.buscaAtual.toLowerCase();
            anotacoesFiltradas = anotacoesFiltradas.filter(a => 
                a.titulo.toLowerCase().includes(termo) ||
                a.comando.toLowerCase().includes(termo) ||
                (a.descricao && a.descricao.toLowerCase().includes(termo))
            );
        }

        return anotacoesFiltradas;
    }

    setFiltro(filtro) {
        this.filtroAtual = filtro;
    }

    setBusca(termo) {
        this.buscaAtual = termo.toLowerCase();
    }

    // Estatísticas
    getEstatisticas() {
        const hoje = new Date().toDateString();
        const anotacoesHoje = this.anotacoes.filter(a => 
            new Date(a.dataCriacao).toDateString() === hoje
        );
        const favoritas = this.anotacoes.filter(a => a.favorito);

        return {
            total: this.anotacoes.length,
            hoje: anotacoesHoje.length,
            favoritas: favoritas.length
        };
    }

    // Edição
    prepararEdicao(id) {
        this.editandoId = id;
        return this.anotacoes.find(a => a.id === id);
    }

    cancelarEdicao() {
        this.editandoId = null;
    }

    estaEditando() {
        return this.editandoId !== null;
    }
}