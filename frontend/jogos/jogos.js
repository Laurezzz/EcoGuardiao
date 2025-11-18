document.addEventListener('DOMContentLoaded', () => {
    const API_BASE_URL = 'http://localhost:3005';

    const userString = localStorage.getItem('user');
    let user = null;
    let proximoNivel = 1;
    let userProgress = {};

    if (userString) {
        user = JSON.parse(userString);
        if (user && user.proximo_nivel) {
            proximoNivel = parseInt(user.proximo_nivel, 10);
        }
    }

    const isUserLoggedIn = user && user.id;

    const nomeTxt = document.getElementById('name');
    if (user && user.nome) {
        nomeTxt.innerHTML = user.nome;
    } else {
        nomeTxt.innerHTML = 'Convidado';
    }

    const MAX_LEVELS = 10;
    const container = document.querySelector('.container');
    const levelContentWrapper = document.querySelector('.level-content-wrapper');
    const levelsPerPage = 5;
    let currentPage = 1;

    const maxContainerWidth = 400;
    container.style.maxWidth = `${maxContainerWidth}px`;


    async function fetchUserProgress() {
        if (!isUserLoggedIn) {
            return;
        }
        try {
            const response = await fetch(`${API_BASE_URL}/progresso/${user.id}`);
            const data = await response.json();

            if (data.success) {
                userProgress = {};
                data.progresso.forEach(p => {
                    userProgress[p.nivel] = p.estrelas;
                });
                const startLevel = (currentPage - 1) * levelsPerPage + 1;
                generateLevels(startLevel);
            }
        } catch (error) {
            console.error('Erro ao buscar progresso do usuário:', error);
        }
    }


    function jogarNivel(levelNumber) {
        if (!isUserLoggedIn) {
            alert('Faça login para começar a jogar!');
            return;
        }

        if (levelNumber !== proximoNivel && levelNumber >= proximoNivel) {
            alert(`Você só pode jogar o Nível ${proximoNivel}. Este está bloqueado.`);
            return;
        }

        window.location.href = `./level/level.html?level=${levelNumber}`;
    }


    function generateLevels(startLevel) {
        const pageKey = `levelMap_page_${startLevel}`;
        let levelPositions = JSON.parse(localStorage.getItem(pageKey));

        container.innerHTML = '';

        const containerHeight = 530;
        const circleSize = 80;
        const radius = circleSize / 2;

        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute('class', 'level-svg');
        svg.setAttribute('viewBox', `0 0 ${maxContainerWidth} ${containerHeight}`);
        container.appendChild(svg);

        if (!levelPositions) {
            levelPositions = [];
            const padding = 50;
            const minTopSafe = padding;
            const maxTopSafe = containerHeight - circleSize - padding;
            const horizontalPattern = ['left', 'right', 'left', 'right', 'left'];

            for (let i = 0; i < levelsPerPage; i++) {
                const levelNumber = startLevel + i;
                if (levelNumber > MAX_LEVELS) break; 

                const segmentHeight = (maxTopSafe - minTopSafe) / (levelsPerPage - 1);
                let top = minTopSafe + (i * segmentHeight);

                const minLeftSafe = padding;
                const maxLeftSafe = maxContainerWidth - circleSize - padding;
                const spread = 80;
                let minX, maxX;

                if (horizontalPattern[i] === 'left') {
                    minX = minLeftSafe;
                    maxX = minLeftSafe + spread;
                } else {
                    minX = maxLeftSafe - spread;
                    maxX = maxLeftSafe;
                }

                const left = Math.random() * (maxX - minX) + minX;
                levelPositions.push({ id: levelNumber, top, left });
            }
            localStorage.setItem(pageKey, JSON.stringify(levelPositions));
        }

        const curveStrength = 10;
        const adjustmentFactor = 3;

        for (let i = 0; i < levelPositions.length - 1; i++) {
            const startPos = levelPositions[i];
            const endPos = levelPositions[i + 1];

            const centerX_A = startPos.left + radius;
            const centerY_A = startPos.top + radius;
            const centerX_B = endPos.left + radius;
            const centerY_B = endPos.top + radius;

            let controlX, controlY;
            controlY = (centerY_A + centerY_B) / 2;

            if (centerX_A < centerX_B) {
                controlX = Math.min(centerX_A, centerX_B) - curveStrength;
            } else {
                controlX = Math.max(centerX_A, centerX_B) + curveStrength;
            }

            const dx_CP_A = centerX_A - controlX;
            const dy_CP_A = centerY_A - controlY;
            const dist_CP_A = Math.sqrt(dx_CP_A * dx_CP_A + dy_CP_A * dy_CP_A);
            const dx_CP_B = centerX_B - controlX;
            const dy_CP_B = centerY_B - controlY;
            const dist_CP_B = Math.sqrt(dx_CP_B * dx_CP_B + dy_CP_B * dy_CP_B);

            const startX = centerX_A - (radius - adjustmentFactor) * (dx_CP_A / dist_CP_A);
            const startY = centerY_A - (radius - adjustmentFactor) * (dy_CP_A / dist_CP_A);
            const endX = centerX_B - (radius - adjustmentFactor) * (dx_CP_B / dist_CP_B);
            const endY = centerY_B - (radius - adjustmentFactor) * (dy_CP_B / dist_CP_B);

            const pathData = `M${startX},${startY} Q${controlX},${controlY} ${endX},${endY}`;

            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            path.setAttribute('d', pathData);
            path.setAttribute('fill', 'none');
            path.setAttribute('stroke', '#6B8E23');
            path.setAttribute('stroke-width', '4');
            path.setAttribute('stroke-dasharray', '10, 8');

            svg.appendChild(path);
        }

        levelPositions.forEach(pos => {
            const levelNumber = pos.id;

            if (levelNumber > MAX_LEVELS) return;

            const levelCircle = document.createElement('div');
            levelCircle.classList.add('level-circle');
            levelCircle.style.top = `${pos.top}px`;
            levelCircle.style.left = `${pos.left}px`;
            levelCircle.setAttribute('data-level', levelNumber);

            const levelNumberSpan = document.createElement('span');
            levelNumberSpan.textContent = levelNumber;
            levelNumberSpan.classList.add('level-number-text');
            levelCircle.appendChild(levelNumberSpan);

            const overlay = document.createElement('div');
            overlay.classList.add('level-overlay');

            const stars = userProgress[levelNumber] || 0;

            const starContainer = document.createElement('div');
            starContainer.classList.add('star-container');

            for (let i = 1; i <= 3; i++) {
                const star = document.createElement('i');
                star.classList.add('bi', stars >= i ? 'bi-star-fill' : 'bi-star');
                starContainer.appendChild(star);
            }
            levelCircle.appendChild(starContainer);


            const isLevelCompleted = stars > 0;
            const isCurrentPlayableLevel = (levelNumber === proximoNivel); 

            if (isLevelCompleted) {
                levelCircle.classList.add('level-completed');
                levelCircle.title = `Nível ${levelNumber} concluído! Estrelas: ${stars}/3. Clique para jogar novamente!`;

                overlay.innerHTML = '<i class="bi bi-check-lg"></i>'; 
                overlay.classList.add('completed-overlay');

                levelCircle.addEventListener('click', () => jogarNivel(levelNumber));

            } else if (isCurrentPlayableLevel && isUserLoggedIn) {

                levelCircle.classList.add('level-unlocked');
                levelCircle.title = `Clique para jogar o Nível ${levelNumber}`;
                levelCircle.addEventListener('click', () => jogarNivel(levelNumber));

                overlay.classList.add('unlocked-overlay');
                overlay.innerHTML = '';

            } else {
                levelCircle.classList.add('level-locked');
                if (!isUserLoggedIn) {
                    levelCircle.title = 'Faça login para começar a jogar.';
                } else {
                    levelCircle.title = `Nível ${levelNumber} bloqueado. Conclua o Nível ${proximoNivel} primeiro.`;
                }
                levelCircle.style.cursor = 'not-allowed';
                overlay.innerHTML = '<i class="bi bi-lock-fill"></i>';
                overlay.classList.add('locked-overlay');
            }

            levelCircle.appendChild(overlay);
            container.appendChild(levelCircle);
        });
    }


    function nextPage() {
        if ((currentPage * levelsPerPage) < MAX_LEVELS) {
            currentPage++;
            const newStartLevel = (currentPage - 1) * levelsPerPage + 1;
            generateLevels(newStartLevel);
            setupNavigationButtons();
        } else {
            alert("Você chegou à última página de níveis!");
        }
    }

    function prevPage() {
        if (currentPage > 1) {
            currentPage--;
            const newStartLevel = (currentPage - 1) * levelsPerPage + 1;
            generateLevels(newStartLevel);
            setupNavigationButtons();
        }
    }

    function setupNavigationButtons() {
        let navButtonsDiv = document.querySelector('.nav-buttons');
        let prevButton, nextButton;

        if (!navButtonsDiv) {
            navButtonsDiv = document.createElement('div');
            navButtonsDiv.classList.add('nav-buttons');

            prevButton = document.createElement('button');
            prevButton.textContent = '<< Página Anterior';
            prevButton.onclick = prevPage;

            nextButton = document.createElement('button');
            nextButton.textContent = 'Próxima Página >>';
            nextButton.onclick = nextPage;

            navButtonsDiv.appendChild(prevButton);
            navButtonsDiv.appendChild(nextButton);
            levelContentWrapper.appendChild(navButtonsDiv);
        } else {
            prevButton = navButtonsDiv.children[0];
            nextButton = navButtonsDiv.children[1];
        }

        const ultimoNivelDaPagina = currentPage * levelsPerPage;

        const isMaxPage = (currentPage * levelsPerPage) >= MAX_LEVELS;

        if (isMaxPage) {
            nextButton.disabled = true;
            nextButton.title = 'Não há mais níveis disponíveis.';
        } else if (proximoNivel > ultimoNivelDaPagina) {
            nextButton.disabled = false;
            nextButton.title = 'Próxima página de níveis.';
        } else {
            nextButton.disabled = true;
            nextButton.title = 'Conclua todos os níveis desta página para avançar.';
        }

        nextButton.style.opacity = nextButton.disabled ? '0.5' : '1';
        nextButton.style.cursor = nextButton.disabled ? 'not-allowed' : 'pointer';

        prevButton.disabled = (currentPage === 1);
        prevButton.style.opacity = prevButton.disabled ? '0.5' : '1';
        prevButton.style.cursor = prevButton.disabled ? 'not-allowed' : 'pointer';
    }


    setupNavigationButtons();
    fetchUserProgress().then(() => {
        generateLevels(1);
    });
}); 