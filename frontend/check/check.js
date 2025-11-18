document.addEventListener('DOMContentLoaded', () => {
    const userString = localStorage.getItem('user');

    if (!userString) {
        window.location.href = '/pagina_de_cadastro.html';
        return;
    }

    const user = JSON.parse(userString);
    const userId = user.id;
    const apiBaseUrl = 'http://localhost:3005';
    const checklistContainer = document.getElementById('checklistContainer');
    const nomeTxt = document.getElementById('name');
    if (nomeTxt) {
        nomeTxt.innerHTML = user.nome;
    }

    const checklistItems = [
        { id: 1, titulo: 'Substituir sacolas plásticas por ecobags', descricao: 'Ao fazer compras...', estrelas: 3 },
        { id: 2, titulo: 'Começar uma horta caseira', descricao: 'Cultive temperos...', estrelas: 3 },
        { id: 3, titulo: 'Adotar produtos Cruelty-Free', descricao: 'Verifique se os cosméticos...', estrelas: 3 },
        { id: 4, titulo: 'Separar e destinar o lixo corretamente', descricao: 'Implemente a separação...', estrelas: 3 },
    ];

    let userChecklistProgress = {}; 

    async function fetchProgressoAndRender() {
        try {
            const response = await fetch(`${apiBaseUrl}/progresso_checklist/${userId}`);
            const data = await response.json();

            if (data.success) {
                userChecklistProgress = {};
                data.progresso.forEach(p => {
                    userChecklistProgress[p.item_id] = !!p.concluido;
                });
            } else {
                console.error('Erro ao buscar progresso do checklist no backend:', data.message);
            }
        } catch (error) {
            console.error('Erro de rede ao buscar progresso do checklist. Exibindo como desmarcado.', error);
        }

        checklistContainer.innerHTML = ''; 

        checklistItems.forEach(item => {
            const isChecked = userChecklistProgress[item.id] === true;
            const checkedAttribute = isChecked ? 'checked' : '';

            const itemHtml = `
            <div class="container-check" data-item-id="${item.id}">
                <div class="title-check-div">
                    <input type="checkbox" id="cbx-${item.id}" class="checklist-cbx" style="display: none;" ${checkedAttribute} data-stars="${item.estrelas}">
                    <label for="cbx-${item.id}" class="check">
                        <svg width="25px" height="25px" viewBox="0 0 18 18">
                            <path d="M1,9 L1,3.5 C1,2 2,1 3.5,1 L14.5,1 C16,1 17,2 17,3.5 L17,14.5 C17,16 16,17 14.5,17 L3.5,17 C2,17 1,16 1,14.5 L1,9 Z"></path>
                            <polyline points="1 9 7 14 15 4"></polyline>
                        </svg>
                    </label>
                    <div class="txt-div">
                        <p>${item.titulo}</p>
                        <i class="bi bi-chevron-down"></i>
                    </div>
                </div>
                <div class="content-checkbox">
                    <p>${item.descricao}</p>
                    <h6>Vale:</h6>
                    <div class="estrelas">
                        <i class="bi bi-star-fill"></i>
                        <p>${item.estrelas} estrelas</p>
                    </div>
                </div>
            </div>
            `;
            checklistContainer.innerHTML += itemHtml;
        });

        attachEventListeners();
    }

    function attachEventListeners() {
        const checkContainers = document.querySelectorAll('.container-check');

        checkContainers.forEach(container => {
            const txtDiv = container.querySelector('.txt-div');
            const checkbox = container.querySelector('.checklist-cbx');

            txtDiv.addEventListener('click', () => {
                container.classList.toggle('expanded');
            });

            checkbox.addEventListener('change', () => {
                const itemId = parseInt(container.getAttribute('data-item-id'));
                const estrelasDaTask = parseInt(checkbox.getAttribute('data-stars'));
                const isChecked = checkbox.checked;

                registrarProgressoChecklist(itemId, estrelasDaTask, isChecked, container);
            });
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
    }


    async function registrarProgressoChecklist(itemId, estrelas, isChecked, containerElement) {

        try {
            const response = await fetch(`${apiBaseUrl}/registrar_checklist`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: userId,
                    itemId: itemId,
                    concluido: isChecked,
                    estrelasValor: estrelas 
                })
            });

            const data = await response.json();

            if (data.success) {
                userChecklistProgress[itemId] = isChecked;

                if (isChecked) {
                    alert(`Tarefa concluída! Você ganhou ${data.estrelas} estrelas.`);
                } else {
                    alert(`Tarefa desmarcada! ${estrelas} estrelas removidas do seu total.`);
                }
            } else {
                alert(`Erro ao atualizar tarefa: ${data.message}`);
                containerElement.querySelector('.checklist-cbx').checked = !isChecked;
            }
        } catch (error) {
            console.error('Erro de rede ao registrar checklist:', error);
            alert('Erro de conexão ao tentar registrar/atualizar a tarefa.');
            containerElement.querySelector('.checklist-cbx').checked = !isChecked;
        }
    }

    fetchProgressoAndRender();
});