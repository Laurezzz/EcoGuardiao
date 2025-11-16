document.addEventListener('DOMContentLoaded', () => {
    const userString = localStorage.getItem('user');

    if (!userString) {
        window.location.href = '../index.html';
        return;
    }

    let user = JSON.parse(userString);
    const userId = user.id;
    const apiBaseUrl = 'http://localhost:3005';

    const REGIAO_MAP_TO_ESTADO_ID = {
        'Norte': 1,
        'Nordeste': 5,
        'Centro-Oeste': 9,
        'Sudeste': 13,
        'Sul': 21
    };
    
    const ESTADO_ID_TO_REGIAO_MAP = Object.keys(REGIAO_MAP_TO_ESTADO_ID).reduce((acc, key) => {
        acc[REGIAO_MAP_TO_ESTADO_ID[key]] = key;
        return acc;
    }, {});


    function carregarInfosUsuario(usuarioData) {
        document.getElementById('inputNome').value = usuarioData.nome || '';
        document.getElementById('inputEmail').value = usuarioData.email || '';
        document.getElementById('inputFaixaEtaria').value = usuarioData.idade || '';
        document.getElementById('inputRegiao').value = usuarioData.regiao || '';
        document.getElementById('inputSenha').value = '********';
        const nomeTxt = document.getElementById('name');
        if (nomeTxt) nomeTxt.innerHTML = usuarioData.nome;
    }


    async function fetchUserData() {
        try {
            const response = await fetch(`${apiBaseUrl}/perfil/${userId}`); 
            const data = await response.json();

            if (data.success) {
                user = data.user; 

                localStorage.setItem('user', JSON.stringify(user));
                carregarInfosUsuario(user);

                await fetchProgressoAndRenderLevels();

            } else {
                console.error('Erro ao buscar dados do usuário:', data.message);
                alert('Erro ao carregar configurações. Por favor, faça login novamente.');
                handleLogout();
            }
        } catch (error) {
            console.error('Erro de rede ao buscar dados do usuário:', error);
            carregarInfosUsuario(user); 
            alert('Erro de conexão ao carregar configurações.');
        }
    }

    fetchUserData();

    async function fetchProgressoAndRenderLevels() {
        const proximoNivelEsperado = user.proximo_nivel || 1;
        const levelsContainerEsquerda = document.getElementById('levelsContainerEsquerda');
        const levelsContainerDireita = document.getElementById('levelsContainerDireita');
        const qtyStarElement = document.getElementById('qtyStar');
        const currentLevelElement = document.getElementById('currentLevel');

        const nivelConcluido = proximoNivelEsperado > 1 ? proximoNivelEsperado - 1 : 0;
        currentLevelElement.textContent = nivelConcluido < 10 ? nivelConcluido : 'Nível Máximo';
        if (nivelConcluido === 0) {
            currentLevelElement.textContent = 'Nenhum';
        }

        let progresso = [];
        try {
            const response = await fetch(`${apiBaseUrl}/progresso/${userId}`);
            const data = await response.json();

            if (data.success) {
                progresso = data.progresso;
            }
        } catch (error) {
            console.error('Erro ao buscar progresso:', error);
        }

        let totalEstrelas = 0;
        const estrelasPorNivel = {};

        progresso.forEach(item => {
            totalEstrelas += item.estrelas;
            estrelasPorNivel[item.nivel] = item.estrelas;
        });

        qtyStarElement.textContent = `${totalEstrelas} estrelas`;

        levelsContainerEsquerda.innerHTML = '';
        levelsContainerDireita.innerHTML = '';

        for (let nivel = 1; nivel <= 10; nivel++) {
            const isCompleted = nivel < proximoNivelEsperado;
            const nivelClass = isCompleted ? 'completed' : 'uncompleted';
            const estrelas = estrelasPorNivel[nivel] || 0;

            let estrelasHtml = '';
            if (isCompleted) {
                estrelasHtml = `<div class="nivel-stars-count">
                                    <i class="bi bi-star-fill"></i>
                                    <span>${estrelas}</span>
                                </div>`;
            }

            const levelHtml = `
                <div class="nivel ${nivelClass}" data-level="${nivel}">
                    <h3>Nível ${nivel}</h3>
                    ${estrelasHtml} </div>
            `;

            if (nivel <= 5) {
                levelsContainerEsquerda.innerHTML += levelHtml;
            } else {
                levelsContainerDireita.innerHTML += levelHtml;
            }
        }
    }

    function applySelectAnimation() {
        const selectElement = modalSelectContainer.querySelector('select');
        const selectIcon = modalSelectContainer.querySelector('.custom-select-icon');

        if (selectElement && selectIcon) {
            selectElement.addEventListener('focus', () => {
                selectIcon.classList.add('rotated');
            });

            selectElement.addEventListener('blur', () => {
                selectIcon.classList.remove('rotated');
            });

            selectElement.addEventListener('change', () => {
                setTimeout(() => {
                    selectIcon.classList.remove('rotated');
                }, 100);
            });
        }
    }

    const modal = document.getElementById('editModal');
    const modalInput = document.getElementById('modalInput');
    const modalSelectContainer = document.getElementById('modalSelectContainer');
    const modalTitle = document.getElementById('modalTitle');
    const modalInputContainer = document.getElementById('modalInputContainer');
    const btnSalvar = document.getElementById('modalSalvar');
    const btnCancelar = document.getElementById('modalCancelar');

    let campoSendoEditado = '';
    let tipoCampo = '';

    const titulosModal = {
        nome: 'Editar Nome',
        email: 'Editar E-mail',
        senha: 'Editar Senha',
        idade: 'Editar Faixa Etária',
        estado_id: 'Editar Região' 
    };

    document.querySelectorAll('.edit-icon').forEach(icon => {
        icon.addEventListener('click', async (e) => {
            const field = e.target.getAttribute('data-field');
            const type = e.target.getAttribute('data-type');
            campoSendoEditado = field;
            tipoCampo = type;

            modalTitle.textContent = titulosModal[field] || 'Editar Campo';
            modal.style.display = 'block';

            modalInputContainer.style.display = 'block';
            modalSelectContainer.style.display = 'none';
            modalSelectContainer.innerHTML = '';
            modalInput.removeAttribute('placeholder');

            let valorAtual = '';
            const inputId = `input${field.charAt(0).toUpperCase() + field.slice(1)}`.replace('Id', '');
            const inputElement = document.getElementById(inputId);
            if (inputElement) {
                valorAtual = inputElement.value;
            }

            if (type === 'select-idade') {
                modalInputContainer.style.display = 'none';
                modalSelectContainer.style.display = 'block';
                buildFaixaEtariaOptions(user.idade);
            } else if (type === 'select-regiao') { 
                modalInputContainer.style.display = 'none';
                modalSelectContainer.style.display = 'block';
                await buildRegiaoOptions(user.regiao);
            } else if (field === 'senha') {
                modalInput.type = 'password';
                modalInput.value = '';
                modalInput.placeholder = 'Digite a nova senha';
            } else {
                modalInput.type = type;
                modalInput.value = user[field];
            }
        });
    });

    function buildFaixaEtariaOptions(valorAtual) {
        const faixas = [
            { value: '-18', text: 'Abaixo de 18' },
            { value: '18-25', text: 'De 18 a 25' },
            { value: '26-35', text: 'De 26 a 35' },
            { value: '36-45', text: 'De 36 a 45' },
            { value: '+45', text: 'Acima de 45' }
        ];

        modalSelectContainer.innerHTML = '<div class="radio-group-modal"></div>';
        const radioGroup = modalSelectContainer.querySelector('.radio-group-modal');

        faixas.forEach(faixa => {
            const checked = faixa.value === valorAtual ? 'checked' : '';
            const radioHtml = `
                <label class="neon-checkbox radio-option">
                    <input type="radio" name="modalFaixaEtaria" id="idade-${faixa.value}" value="${faixa.value}" ${checked} />
                    <div class="neon-checkbox__frame">
                        <div class="neon-checkbox__box">
                            <div class="neon-checkbox__check-container">
                                <svg viewBox="0 0 24 24" class="neon-checkbox__check">
                                    <path d="M3,12.5l7,7L21,5"></path>
                                </svg>
                            </div>
                            <div class="neon-checkbox__glow"></div>
                            <div class="neon-checkbox__borders">
                                <span></span><span></span><span></span><span></span>
                            </div>
                        </div>
                        <div class="neon-checkbox__effects">
                            <div class="neon-checkbox__particles">
                                <span></span><span></span><span></span><span></span>
                                <span></span><span></span><span></span><span></span>
                                <span></span><span></span><span></span><span></span>
                            </div>
                            <div class="neon-checkbox__rings">
                                <div class="ring"></div>
                                <div class="ring"></div>
                                <div class="ring"></div>
                            </div>
                            <div class="neon-checkbox__sparks">
                                <span></span><span></span><span></span><span></span>
                            </div>
                        </div>
                    </div>
                    <span class="option-text">${faixa.text}</span>
                </label>
            `;
            radioGroup.innerHTML += radioHtml;
        });
    }

    async function buildRegiaoOptions(regiaoAtual) {
        const regioes = ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul'];
        let optionsHtml = '<option value="" disabled>Selecione uma Região</option>';

        regioes.forEach(regiao => {
            const selected = regiao === regiaoAtual ? 'selected' : ''; 
            optionsHtml += `<option value="${regiao}" ${selected}>${regiao}</option>`; 
        });

        let customSelectHtml = `
        <div class="custom-select-wrapper">
            <select id="modalSelectRegiao" name="regiao">
                ${optionsHtml}
            </select>
            <span class="bi bi-chevron-down custom-select-icon"></span>
        </div>
        `;

        modalSelectContainer.innerHTML = customSelectHtml;

        applySelectAnimation();
    }


    btnCancelar.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.onclick = function (event) {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    }

    btnSalvar.addEventListener('click', async () => {
        let novoValor;
        let campoBanco = campoSendoEditado;

        if (tipoCampo === 'select-idade') {
            const radioSelecionado = modalSelectContainer.querySelector('input[name="modalFaixaEtaria"]:checked');
            if (!radioSelecionado) {
                alert('Selecione uma faixa etária.');
                return;
            }
            novoValor = radioSelecionado.value;
            campoBanco = 'idade';
        } else if (tipoCampo === 'select-regiao') { 
            const selectRegiao = document.getElementById('modalSelectRegiao');
            if (!selectRegiao || !selectRegiao.value) {
                alert('Selecione uma região.');
                return;
            }
            const nomeRegiao = selectRegiao.value; 
            
            const estadoIdRegiao = REGIAO_MAP_TO_ESTADO_ID[nomeRegiao];

            if (!estadoIdRegiao) {
                alert('Erro interno: Região selecionada inválida.');
                return;
            }

            novoValor = estadoIdRegiao; 
            campoBanco = 'estado_id'; 
        } else {
            novoValor = modalInput.value;
            if (novoValor.trim() === '') {
                alert('O campo não pode ficar vazio.');
                return;
            }
        }

        const updateData = { [campoBanco]: novoValor };

        try {
            const response = await fetch(`${apiBaseUrl}/usuarios/atualizar/${userId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updateData)
            });

            const data = await response.json();

            if (data.success) {
                alert('Informação atualizada com sucesso!');
                modal.style.display = 'none';

                await fetchUserData(); 
            } else {
                alert(`Erro ao salvar: ${data.message}`);
            }
        } catch (error) {
            console.error('Erro de rede ao salvar:', error);
            alert('Erro de conexão ao salvar as alterações.');
        }
    });



    const btnLogout = document.getElementById('btnLogout');

    function handleLogout() {
        localStorage.removeItem('user');
        window.location.href = '../index.html';
    }

    btnLogout.addEventListener('click', handleLogout);

    const btnDeletarConta = document.getElementById('btnDeletarConta');

    btnDeletarConta.addEventListener('click', async () => {
        if (!confirm('Tem certeza que deseja DELETAR sua conta? Esta ação é irreversível.')) {
            return;
        }

        try {
            const response = await fetch(`${apiBaseUrl}/usuarios/deletar/${userId}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (data.success) {
                alert('Conta deletada com sucesso. Sentiremos sua falta!');
                handleLogout();
            } else {
                alert(`Erro ao deletar conta: ${data.message}`);
            }
        } catch (error) {
            console.error('Erro de rede ao deletar conta:', error);
            alert('Erro de conexão ao tentar deletar a conta.');
        }
    });

    const dropdown = document.querySelector('.dropdown');
    if (dropdown) {
        const dropdownToggle = dropdown.querySelector('.dropdown-main-link');
        dropdownToggle.addEventListener('click', (ev) => {
            ev.preventDefault();
            dropdown.classList.toggle('show');
        });

        document.addEventListener('click', (e) => {
            const isClickInside = e.target.closest('.dropdown');

            if (!isClickInside && dropdown.classList.contains('show')) {
                dropdown.classList.remove('show');
            }
        });
    }
});