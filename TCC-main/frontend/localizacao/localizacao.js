document.addEventListener('DOMContentLoaded', () => {
    const userString = localStorage.getItem('user');

    const imagemMapa = document.getElementById('map');
    const regiaoNome1 = document.getElementById('localizationTitle1');
    const regiaoNome2 = document.getElementById('localizationTitle2');
    const descricaoRegiao = document.getElementById('estDescription');
    const nomeTxt = document.getElementById('name');
    const regiaoSelect = document.getElementById('regiaoSelect');

    const REGIAO_TO_IMAGE_MAP = {
        'Norte': 'Norte',
        'Nordeste': 'Nordeste',
        'Centro-Oeste': 'CentroOeste',
        'Sudeste': 'Sudeste',
        'Sul': 'Sul'
    };

    const DESCRICOES = {
        'Norte': 'A Região Norte é marcada pela Floresta Amazônica e sua vasta biodiversidade. Os desafios ambientais incluem o desmatamento, a mineração e a proteção das terras indígenas. Grande potencial para ecoturismo sustentável.',
        'Nordeste': 'A Região Nordeste possui uma diversidade de biomas, incluindo a Caatinga, o Cerrado e a Mata Atlântica costeira. Enfrenta problemas com a seca (semiárido), desertificação e a exploração inadequada de recursos hídricos. ',
        'Centro-Oeste': 'O Centro-Oeste é dominado pelo Cerrado e abriga o Pantanal. É uma importante fronteira agrícola, o que gera pressão por desmatamento para a expansão da pecuária e da monocultura. A conservação do Pantanal é crucial.',
        'Sudeste': 'A Região Sudeste, a mais populosa e industrializada, apresenta remanescentes de Mata Atlântica. Os principais desafios são a poluição urbana, a gestão de resíduos e a escassez hídrica em grandes metrópoles.',
        'Sul': 'A Região Sul é caracterizada por clima subtropical, com biomas como o Pampa e a Mata de Araucárias. Sofre com a erosão do solo, o uso intensivo de agrotóxicos e eventos climáticos extremos, como as cheias. ',
        'Indefinida': 'Detalhes ambientais sobre esta região ainda estão sendo carregados. Fique ligado!'
    };

    function atualizarRegiao(regiaoSelecionada) {
        const nomeRegiao = regiaoSelecionada || 'Indefinida';
        
        const nomeArquivoMapa = REGIAO_TO_IMAGE_MAP[nomeRegiao] || 'MAPA';
        if (imagemMapa) {
            imagemMapa.src = `../../imgs/maps/${nomeArquivoMapa}.png`;
        }

        if (regiaoNome1) regiaoNome1.innerHTML = nomeRegiao;
        if (regiaoNome2) regiaoNome2.innerHTML = nomeRegiao;

        if (descricaoRegiao) {
            descricaoRegiao.innerHTML = DESCRICOES[nomeRegiao] || DESCRICOES['Indefinida'];
        }

        if (regiaoSelect && regiaoSelect.value !== nomeRegiao) {
            regiaoSelect.value = nomeRegiao;
        }
    }


    async function carregarLocalizacao() {
        if (!userString) {
            window.location.href = '../index.html';
            return;
        }
        
        const userLocalStorage = JSON.parse(userString);
        const userId = userLocalStorage.id;
        let user = userLocalStorage;

        if (!userId) {
            window.location.href = '../index.html';
            return;
        }

        try {
            const response = await fetch(`http://localhost:3005/perfil/${userId}`);
            const data = await response.json();

            if (response.ok && data.success) {
                user = data.user;
                localStorage.setItem('user', JSON.stringify(user));
            } else {
                console.error('Erro ao buscar perfil:', data.message);
                // alert('Não foi possível atualizar a localização. Usando dados salvos localmente.'); 
            }
        } catch (error) {
            console.error('Erro de conexão ao buscar perfil:', error);
            // alert('Erro de conexão. Usando dados salvos localmente.');
        }

        if (nomeTxt) nomeTxt.innerHTML = user.nome || 'Usuário';

        atualizarRegiao(user.regiao);

        const defaultOption = regiaoSelect.querySelector('option[disabled][selected]');
        if(defaultOption) {
            defaultOption.remove();
        }
    }

    if (regiaoSelect) {
        regiaoSelect.addEventListener('change', (e) => {
            const novaRegiao = e.target.value;
            atualizarRegiao(novaRegiao); 
        });
    }

    carregarLocalizacao();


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