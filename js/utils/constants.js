// App Constants
export const CATEGORIAS_PADRAO = [
    { id: 'branch', nome: 'Branch', cor: '#198754', icone: 'diagram-3' },
    { id: 'commit', nome: 'Commit', cor: '#0dcaf0', icone: 'check-circle' },
    { id: 'push', nome: 'Push', cor: '#ffc107', icone: 'upload' },
    { id: 'remote', nome: 'Remote', cor: '#6f42c1', icone: 'cloud' },
    { id: 'config', nome: 'Configuração', cor: '#fd7e14', icone: 'gear' },
    { id: 'clone', nome: 'Clone', cor: '#20c997', icone: 'download' },
    { id: 'reset', nome: 'Reset', cor: '#dc3545', icone: 'arrow-counterclockwise' },
    { id: 'tag', nome: 'Tag', cor: '#6c757d', icone: 'tag' }
];

export const ANOTACOES_PADRAO = [
    {
        id: '1',
        titulo: "Trocar de branch",
        categoria: "branch",
        comando: "git checkout <branch>\ngit fetch && git checkout <branch>",
        descricao: "Muda para uma branch existente",
        favorito: true,
        dataCriacao: new Date().toISOString()
    },
    {
        id: '2', 
        titulo: "Criar branch local",
        categoria: "branch",
        comando: "git checkout -b <branch> origin/<branch>",
        descricao: "Cria uma nova branch baseada na branch remota",
        favorito: true,
        dataCriacao: new Date().toISOString()
    },
    {
        id: '3',
        titulo: "Atualizar / sincronizar",
        categoria: "commit", 
        comando: "git fetch\ngit pull origin main --rebase",
        descricao: "Sincroniza com o repositório remoto",
        favorito: true,
        dataCriacao: new Date().toISOString()
    },
    {
        id: '4',
        titulo: "Committar TODOS os arquivos alterados",
        categoria: "commit",
        comando: "git add .\ngit commit -m \"mensagem\"\n# (ou tudo junto)\ngit add . && git commit -m \"mensagem\"",
        descricao: "Adiciona e commita todos os arquivos modificados", 
        favorito: true,
        dataCriacao: new Date().toISOString()
    },
    {
        id: '5',
        titulo: "Committar apenas um arquivo",
        categoria: "commit",
        comando: "git add <arquivo>\ngit commit -m \"mensagem\"",
        descricao: "Committa apenas um arquivo específico",
        favorito: false,
        dataCriacao: new Date().toISOString()
    },
    {
        id: '6',
        titulo: "Push",
        categoria: "push",
        comando: "git push origin <branch>", 
        descricao: "Envia commits para o repositório remoto",
        favorito: true,
        dataCriacao: new Date().toISOString()
    },
    {
        id: '7',
        titulo: "Push forçado", 
        categoria: "push",
        comando: "git push -f",
        descricao: "Força o push (use com cuidado)",
        favorito: false,
        dataCriacao: new Date().toISOString()
    },
    {
        id: '8',
        titulo: "Voltar commit",
        categoria: "reset",
        comando: "git reset <hash>\ngit push -f", 
        descricao: "Volta para um commit específico",
        favorito: false,
        dataCriacao: new Date().toISOString()
    },
    {
        id: '9',
        titulo: "Clonar repositório",
        categoria: "clone",
        comando: "git clone <URL>",
        descricao: "Clona um repositório remoto",
        favorito: true,
        dataCriacao: new Date().toISOString()
    },
    {
        id: '10',
        titulo: "Clonar branch específica",
        categoria: "clone", 
        comando: "git clone -b <branch> --single-branch <URL>",
        descricao: "Clona apenas uma branch específica",
        favorito: false,
        dataCriacao: new Date().toISOString()
    },
    {
        id: '11',
        titulo: "Remover tag",
        categoria: "tag",
        comando: "git tag --delete <tag>\ngit push --delete origin <tag>",
        descricao: "Remove uma tag local e remotamente",
        favorito: false,
        dataCriacao: new Date().toISOString()
    },
    {
        id: '12', 
        titulo: "Limpar cache Boss",
        categoria: "config",
        comando: "boss config cache rm",
        descricao: "Comando específico do sistema Boss",
        favorito: false,
        dataCriacao: new Date().toISOString()
    },
    {
        id: '13',
        titulo: "Criar repo local e vincular remoto",
        categoria: "remote",
        comando: "git init\ngit remote add origin <URL>",
        descricao: "Inicializa repositório local e conecta com remoto",
        favorito: true,
        dataCriacao: new Date().toISOString()
    }
];

export const STORAGE_KEYS = {
    USER_PREFERENCES: 'userPreferences',
    OFFLINE_DATA: 'offlineData'
};