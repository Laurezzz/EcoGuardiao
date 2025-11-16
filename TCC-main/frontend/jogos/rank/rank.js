const API_URL = 'http://localhost:3005';

document.addEventListener('DOMContentLoaded', () => {
    const userString = localStorage.getItem('user');

    if (userString) {
        const user = JSON.parse(userString);
        const nomeTxt = document.getElementById('name');
        if (nomeTxt) {
            nomeTxt.innerHTML = user.nome;
        }
    } else {
        const nomeTxt = document.getElementById('name');
        if (nomeTxt) nomeTxt.innerHTML = 'Visitante';
    }

    const dropdown = document.querySelector('.dropdown');
    const dropdownToggle = dropdown.querySelector('.dropdown-main-link');

    dropdownToggle.addEventListener('click', (ev) => {
        ev.preventDefault();
        dropdown.classList.toggle('show');
    });

    document.addEventListener('click', (e) => {
        const isClickInside = e.target.closest('.dropdown');
        if (!isClickInside && dropdown && dropdown.classList.contains('show')) {
            dropdown.classList.remove('show');
        }
    });

    loadRanking();
});

async function loadRanking() {
    const rankingContainer = document.getElementById('ranking-container');
    const itemsExistentes = rankingContainer.querySelectorAll('.ranking-item');
    itemsExistentes.forEach(item => item.remove());

    try {
        const response = await fetch(`${API_URL}/ranking`);
        const data = await response.json();

        if (data.success && data.ranking.length > 0) {

            let htmlRanking = '';

            data.ranking.forEach((jogador, index) => {
                const posicao = index + 1;
                const isPrimeiro = posicao === 1 ? 'primeiro' : '';

                const posicaoTexto = `${posicao}º`;

                htmlRanking += `
                    <div class="ranking-item ${isPrimeiro}">
                        <span class="posicao">${posicaoTexto}</span>
                        <span class="nome">${jogador.nome_jogador}</span>
                        <span class="estrelas">
                            <i class="bi bi-star-fill"></i>
                            <span class="contagem-estrelas">${jogador.total_estrelas}</span>
                        </span>
                    </div>
                `;
            });

            rankingContainer.insertAdjacentHTML('beforeend', htmlRanking);

        } else {
            rankingContainer.insertAdjacentHTML('beforeend',
                '<div class="ranking-item" style="justify-content: center; font-family: \'GRT\', sans-serif;">Nenhum dado de ranking encontrado. Jogue para aparecer!</div>'
            );
        }

    } catch (error) {
        console.error('Erro ao carregar o ranking:', error);
        rankingContainer.insertAdjacentHTML('beforeend',
            '<div class="ranking-item" style="justify-content: center; color: red; font-family: \'GRT\', sans-serif;">Erro ao conectar com o servidor.</div>'
        );
    }
}