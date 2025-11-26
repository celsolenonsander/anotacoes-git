import { CATEGORIAS_PADRAO, ANOTACOES_PADRAO } from './utils/constants.js';

export class StorageManager {
    constructor() {
        this.userId = null;
    }

    setUser(user) {
        this.userId = user ? user.uid : null;
    }

    // ===== ANOTAÇÕES =====
    async getAnotacoes() {
        if (!this.userId) throw new Error('Usuário não autenticado');

        try {
            const snapshot = await db.collection('users')
                .doc(this.userId)
                .collection('anotacoes')
                .orderBy('dataCriacao', 'desc')
                .get();

            if (snapshot.empty) {
                await this.criarDadosPadrao();
                return ANOTACOES_PADRAO;
            }

            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            console.error('Erro ao carregar anotações:', error);
            throw error;
        }
    }

    async saveAnotacao(anotacao) {
        if (!this.userId) throw new Error('Usuário não autenticado');

        const anotacaoRef = db.collection('users')
            .doc(this.userId)
            .collection('anotacoes')
            .doc(anotacao.id);

        await anotacaoRef.set(anotacao);
        return anotacao;
    }

    async deleteAnotacao(id) {
        if (!this.userId) throw new Error('Usuário não autenticado');

        await db.collection('users')
            .doc(this.userId)
            .collection('anotacoes')
            .doc(id)
            .delete();
    }

    // ===== CATEGORIAS =====
    async getCategorias() {
        if (!this.userId) throw new Error('Usuário não autenticado');

        try {
            const snapshot = await db.collection('users')
                .doc(this.userId)
                .collection('categorias')
                .get();

            if (snapshot.empty) {
                await this.criarDadosPadrao();
                return CATEGORIAS_PADRAO;
            }

            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            console.error('Erro ao carregar categorias:', error);
            throw error;
        }
    }

    async saveCategoria(categoria) {
        if (!this.userId) throw new Error('Usuário não autenticado');

        const categoriaRef = db.collection('users')
            .doc(this.userId)
            .collection('categorias')
            .doc(categoria.id);

        await categoriaRef.set(categoria);
        return categoria;
    }

    async deleteCategoria(id) {
        if (!this.userId) throw new Error('Usuário não autenticado');

        await db.collection('users')
            .doc(this.userId)
            .collection('categorias')
            .doc(id)
            .delete();
    }

    // ===== DADOS PADRÃO =====
    async criarDadosPadrao() {
        if (!this.userId) return;

        const batch = db.batch();
        const userRef = db.collection('users').doc(this.userId);

        // Salvar categorias padrão
        CATEGORIAS_PADRAO.forEach(categoria => {
            const catRef = userRef.collection('categorias').doc(categoria.id);
            batch.set(catRef, categoria);
        });

        // Salvar anotações padrão
        ANOTACOES_PADRAO.forEach(anotacao => {
            const noteRef = userRef.collection('anotacoes').doc(anotacao.id);
            batch.set(noteRef, anotacao);
        });

        await batch.commit();
    }

    // ===== EXPORT/IMPORT =====
    async exportData() {
        const [anotacoes, categorias] = await Promise.all([
            this.getAnotacoes(),
            this.getCategorias()
        ]);

        return {
            anotacoes,
            categorias,
            exportadoEm: new Date().toISOString(),
            versao: '1.0.0'
        };
    }

    async importData(data) {
        if (!data.anotacoes || !data.categorias) {
            throw new Error('Dados inválidos para importação');
        }

        const batch = db.batch();
        const userRef = db.collection('users').doc(this.userId);

        // Limpar dados existentes
        const [anotacoesSnapshot, categoriasSnapshot] = await Promise.all([
            userRef.collection('anotacoes').get(),
            userRef.collection('categorias').get()
        ]);

        anotacoesSnapshot.docs.forEach(doc => batch.delete(doc.ref));
        categoriasSnapshot.docs.forEach(doc => batch.delete(doc.ref));

        // Adicionar novos dados
        data.categorias.forEach(categoria => {
            const catRef = userRef.collection('categorias').doc(categoria.id);
            batch.set(catRef, categoria);
        });

        data.anotacoes.forEach(anotacao => {
            const noteRef = userRef.collection('anotacoes').doc(anotacao.id);
            batch.set(noteRef, anotacao);
        });

        await batch.commit();
    }
}