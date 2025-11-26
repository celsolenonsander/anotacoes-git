/**
 * Validações para o aplicativo Git Notes
 */

export class Validators {
    /**
     * Valida o título de uma anotação
     * @param {string} titulo - Título a ser validado
     * @returns {Object} { isValid: boolean, message: string }
     */
    static validarTitulo(titulo) {
        if (!titulo || titulo.trim().length === 0) {
            return {
                isValid: false,
                message: 'O título é obrigatório'
            };
        }

        if (titulo.length > 100) {
            return {
                isValid: false,
                message: 'O título deve ter no máximo 100 caracteres'
            };
        }

        if (titulo.trim().length < 3) {
            return {
                isValid: false,
                message: 'O título deve ter pelo menos 3 caracteres'
            };
        }

        return {
            isValid: true,
            message: 'Título válido'
        };
    }

    /**
     * Valida o comando Git
     * @param {string} comando - Comando a ser validado
     * @returns {Object} { isValid: boolean, message: string }
     */
    static validarComando(comando) {
        if (!comando || comando.trim().length === 0) {
            return {
                isValid: false,
                message: 'O comando é obrigatório'
            };
        }

        if (comando.length > 1000) {
            return {
                isValid: false,
                message: 'O comando deve ter no máximo 1000 caracteres'
            };
        }

        if (comando.trim().length < 5) {
            return {
                isValid: false,
                message: 'O comando deve ter pelo menos 5 caracteres'
            };
        }

        // Verificar se parece ser um comando Git
        const linhas = comando.split('\n').filter(line => line.trim().length > 0);
        const temComandoGit = linhas.some(line => 
            line.trim().startsWith('git ') || 
            line.trim().startsWith('boss ') ||
            line.includes('<') || // Placeholders
            line.includes('${') // Template strings
        );

        if (!temComandoGit) {
            return {
                isValid: true, // Ainda é válido, mas com warning
                message: 'O comando não parece ser um comando Git típico',
                warning: true
            };
        }

        return {
            isValid: true,
            message: 'Comando válido'
        };
    }

    /**
     * Valida a descrição
     * @param {string} descricao - Descrição a ser validada
     * @returns {Object} { isValid: boolean, message: string }
     */
    static validarDescricao(descricao) {
        if (!descricao) {
            return {
                isValid: true,
                message: 'Descrição opcional'
            };
        }

        if (descricao.length > 500) {
            return {
                isValid: false,
                message: 'A descrição deve ter no máximo 500 caracteres'
            };
        }

        return {
            isValid: true,
            message: 'Descrição válida'
        };
    }

    /**
     * Valida a categoria
     * @param {string} categoria - ID da categoria
     * @param {Array} categoriasDisponiveis - Lista de categorias disponíveis
     * @returns {Object} { isValid: boolean, message: string }
     */
    static validarCategoria(categoria, categoriasDisponiveis = []) {
        if (!categoria) {
            return {
                isValid: false,
                message: 'A categoria é obrigatória'
            };
        }

        if (categoriasDisponiveis.length > 0) {
            const categoriaExiste = categoriasDisponiveis.some(cat => cat.id === categoria);
            if (!categoriaExiste) {
                return {
                    isValid: false,
                    message: 'Categoria selecionada não existe'
                };
            }
        }

        return {
            isValid: true,
            message: 'Categoria válida'
        };
    }

    /**
     * Valida o nome de uma categoria
     * @param {string} nome - Nome da categoria
     * @returns {Object} { isValid: boolean, message: string }
     */
    static validarNomeCategoria(nome) {
        if (!nome || nome.trim().length === 0) {
            return {
                isValid: false,
                message: 'O nome da categoria é obrigatório'
            };
        }

        if (nome.length > 50) {
            return {
                isValid: false,
                message: 'O nome da categoria deve ter no máximo 50 caracteres'
            };
        }

        if (nome.trim().length < 2) {
            return {
                isValid: false,
                message: 'O nome da categoria deve ter pelo menos 2 caracteres'
            };
        }

        // Validar caracteres permitidos
        const regex = /^[a-zA-Z0-9À-ÿ\s\-_]+$/;
        if (!regex.test(nome)) {
            return {
                isValid: false,
                message: 'O nome da categoria contém caracteres inválidos'
            };
        }

        return {
            isValid: true,
            message: 'Nome de categoria válido'
        };
    }

    /**
     * Valida a cor de uma categoria
     * @param {string} cor - Cor em formato hexadecimal
     * @returns {Object} { isValid: boolean, message: string }
     */
    static validarCorCategoria(cor) {
        if (!cor) {
            return {
                isValid: false,
                message: 'A cor é obrigatória'
            };
        }

        const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
        if (!hexRegex.test(cor)) {
            return {
                isValid: false,
                message: 'A cor deve estar no formato hexadecimal (#RRGGBB)'
            };
        }

        return {
            isValid: true,
            message: 'Cor válida'
        };
    }

    /**
     * Valida dados de importação JSON
     * @param {Object} data - Dados a serem validados
     * @returns {Object} { isValid: boolean, message: string, errors: Array }
     */
    static validarDadosImportacao(data) {
        const errors = [];

        if (!data) {
            return {
                isValid: false,
                message: 'Arquivo vazio ou inválido',
                errors: ['O arquivo está vazio ou é inválido']
            };
        }

        // Verificar estrutura básica
        if (typeof data !== 'object') {
            errors.push('O arquivo deve conter um objeto JSON válido');
        }

        // Verificar anotações
        if (!data.anotacoes || !Array.isArray(data.anotacoes)) {
            errors.push('O arquivo deve conter um array "anotacoes"');
        } else {
            // Validar cada anotação
            data.anotacoes.forEach((anotacao, index) => {
                if (!anotacao.id) errors.push(`Anotação ${index + 1}: ID é obrigatório`);
                if (!anotacao.titulo) errors.push(`Anotação ${index + 1}: Título é obrigatório`);
                if (!anotacao.categoria) errors.push(`Anotação ${index + 1}: Categoria é obrigatória`);
                if (!anotacao.comando) errors.push(`Anotação ${index + 1}: Comando é obrigatório`);
                
                if (anotacao.titulo && anotacao.titulo.length > 100) {
                    errors.push(`Anotação ${index + 1}: Título muito longo (máx. 100 caracteres)`);
                }
            });
        }

        // Verificar categorias
        if (!data.categorias || !Array.isArray(data.categorias)) {
            errors.push('O arquivo deve conter um array "categorias"');
        } else {
            // Validar cada categoria
            data.categorias.forEach((categoria, index) => {
                if (!categoria.id) errors.push(`Categoria ${index + 1}: ID é obrigatório`);
                if (!categoria.nome) errors.push(`Categoria ${index + 1}: Nome é obrigatório`);
                if (!categoria.cor) errors.push(`Categoria ${index + 1}: Cor é obrigatória`);
                
                const corValida = this.validarCorCategoria(categoria.cor);
                if (!corValida.isValid) {
                    errors.push(`Categoria ${index + 1}: ${corValida.message}`);
                }
            });
        }

        return {
            isValid: errors.length === 0,
            message: errors.length === 0 ? 'Dados válidos' : 'Dados inválidos',
            errors: errors
        };
    }

    /**
     * Valida email (para futuras funcionalidades)
     * @param {string} email - Email a ser validado
     * @returns {Object} { isValid: boolean, message: string }
     */
    static validarEmail(email) {
        if (!email) {
            return {
                isValid: false,
                message: 'Email é obrigatório'
            };
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return {
                isValid: false,
                message: 'Email inválido'
            };
        }

        return {
            isValid: true,
            message: 'Email válido'
        };
    }

    /**
     * Valida se uma string é um JSON válido
     * @param {string} str - String a ser validada
     * @returns {Object} { isValid: boolean, data: any, message: string }
     */
    static validarJSON(str) {
        try {
            const data = JSON.parse(str);
            return {
                isValid: true,
                data: data,
                message: 'JSON válido'
            };
        } catch (error) {
            return {
                isValid: false,
                data: null,
                message: 'JSON inválido: ' + error.message
            };
        }
    }

    /**
     * Valida o tamanho de um arquivo
     * @param {File} file - Arquivo a ser validado
     * @param {number} maxSizeMB - Tamanho máximo em MB
     * @returns {Object} { isValid: boolean, message: string }
     */
    static validarTamanhoArquivo(file, maxSizeMB = 10) {
        const maxSizeBytes = maxSizeMB * 1024 * 1024;
        
        if (file.size > maxSizeBytes) {
            return {
                isValid: false,
                message: `O arquivo deve ter no máximo ${maxSizeMB}MB`
            };
        }

        if (file.size === 0) {
            return {
                isValid: false,
                message: 'O arquivo está vazio'
            };
        }

        return {
            isValid: true,
            message: 'Tamanho de arquivo válido'
        };
    }

    /**
     * Valida o tipo de arquivo
     * @param {File} file - Arquivo a ser validado
     * @param {Array} allowedTypes - Tipos permitidos
     * @returns {Object} { isValid: boolean, message: string }
     */
    static validarTipoArquivo(file, allowedTypes = ['application/json']) {
        if (!allowedTypes.includes(file.type)) {
            return {
                isValid: false,
                message: `Tipo de arquivo não permitido. Permitidos: ${allowedTypes.join(', ')}`
            };
        }

        return {
            isValid: true,
            message: 'Tipo de arquivo válido'
        };
    }

    /**
     * Validação em tempo real com feedback visual
     * @param {HTMLElement} input - Elemento de input
     * @param {Function} validator - Função de validação
     * @param {any} validatorArgs - Argumentos para o validador
     */
    static configurarValidacaoEmTempoReal(input, validator, validatorArgs = []) {
        const feedbackElement = input.parentNode.querySelector('.valid-feedback, .invalid-feedback') ||
                              this.criarElementoFeedback(input);

        input.addEventListener('input', () => {
            const resultado = validator(input.value, ...validatorArgs);
            this.atualizarEstadoValidacao(input, feedbackElement, resultado);
        });

        // Validar inicialmente
        const resultadoInicial = validator(input.value, ...validatorArgs);
        this.atualizarEstadoValidacao(input, feedbackElement, resultadoInicial);
    }

    /**
     * Cria elemento de feedback para validação
     * @param {HTMLElement} input - Elemento de input
     * @returns {HTMLElement} Elemento de feedback
     */
    static criarElementoFeedback(input) {
        const feedback = document.createElement('div');
        feedback.className = 'invalid-feedback';
        input.parentNode.appendChild(feedback);
        return feedback;
    }

    /**
     * Atualiza o estado visual da validação
     * @param {HTMLElement} input - Elemento de input
     * @param {HTMLElement} feedback - Elemento de feedback
     * @param {Object} resultado - Resultado da validação
     */
    static atualizarEstadoValidacao(input, feedback, resultado) {
        input.classList.remove('is-valid', 'is-invalid');
        feedback.classList.remove('valid-feedback', 'invalid-feedback');

        if (resultado.isValid) {
            input.classList.add('is-valid');
            feedback.classList.add('valid-feedback');
            feedback.textContent = resultado.message;
            
            if (resultado.warning) {
                feedback.style.color = '#ffc107'; // Amarelo para warnings
            }
        } else {
            input.classList.add('is-invalid');
            feedback.classList.add('invalid-feedback');
            feedback.textContent = resultado.message;
        }
    }
}