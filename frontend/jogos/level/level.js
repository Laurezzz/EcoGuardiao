document.addEventListener('DOMContentLoaded', () => {
    const API_BASE_URL = 'http://localhost:3005';

    const userString = localStorage.getItem('user');
    let user = null;
    if (userString) {
        user = JSON.parse(userString);
    }
    const isUserLoggedIn = user && user.id;

    const nomeTxt = document.getElementById('name');
    if (user && user.nome) {
        nomeTxt.innerHTML = user.nome;
    } else {
        nomeTxt.innerHTML = 'Convidado';
    }

    let currentLevel = 0;
    let currentQuestionIndex = 0;
    let score = 0;
    const TOTAL_QUESTIONS = 5;

    const levelValueEl = document.getElementById('levelValue');
    const questionTitleEl = document.querySelector('.question .title');
    const questionTextEl = document.querySelector('.question p');
    const answersDiv = document.querySelector('.answers');
    const progressEl = document.getElementById('progress');
    const circles = document.querySelectorAll('.circle');
    const container = document.querySelector('.bottom');


    const quizData = {
        1: [
            { title: "Pergunta 1", question: "O que é educação ambiental?", answers: [{ text: "Um tipo de esporte ao ar livre", isCorrect: false }, { text: "O ensino sobre a natureza e como preservá-la", isCorrect: true }, { text: "Uma matéria de matemática", isCorrect: false }, { text: "Um curso sobre história", isCorrect: false }] },
            { title: "Pergunta 2", question: "O que significa “reciclar”?", answers: [{ text: "Jogar fora", isCorrect: false }, { text: "Queimar o lixo", isCorrect: false }, { text: "Reutilizar materiais para criar algo novo", isCorrect: true }, { text: "Guardar o lixo", isCorrect: false }] },
            { title: "Pergunta 3", question: "Por que alguns animais estão em risco de extinção?", answers: [{ text: "Porque vivem pouco", isCorrect: false }, { text: "Por causa da caça e destruição de habitats", isCorrect: true }, { text: "Porque não se adaptam ao frio", isCorrect: false }, { text: "Por serem muito pequenos", isCorrect: false }] },
            { title: "Pergunta 4", question: "O que acontece quando uma espécie entra em extinção?", answers: [{ text: "Ela aumenta em número", isCorrect: false }, { text: "Ela pode desaparecer da natureza", isCorrect: true }, { text: "Ela muda de cor", isCorrect: false }, { text: "Ela vira outro animal", isCorrect: false }] },
            { title: "Pergunta 5", question: "Por que a extinção de animais e a poluição são um problema para o planeta?", answers: [{ text: "Porque causa desequilíbrio na natureza", isCorrect: true }, { text: "Porque deixa o zoológico vazio", isCorrect: false }, { text: "Porque os animais não gostam disso", isCorrect: false }, { text: "Porque é algo natural", isCorrect: false }] },
        ],
        2: [
            { title: "Pergunta 1", question: "O que é sustentabilidade?", answers: [{ text: "Usar recursos sem acabar com eles", isCorrect: true }, { text: "Plantar uma árvore por ano", isCorrect: false }, { text: "Guardar energia em pilhas", isCorrect: false }, { text: "Gastar tudo que existe na natureza", isCorrect: false }] },
            { title: "Pergunta 2", question: "Qual é o melhor destino para o lixo orgânico?", answers: [{ text: "Aterro sanitário", isCorrect: false }, { text: "Composteira", isCorrect: true }, { text: "Lixeira azul", isCorrect: false }, { text: "Queimá-lo", isCorrect: false }] },
            { title: "Pergunta 3", question: "O que significa ter um estilo de vida sustentável?", answers: [{ text: "Produzir o máximo possível sem pensar no impacto", isCorrect: false }, { text: "Fazer escolhas que respeitam o meio ambiente", isCorrect: true }, { text: "Usar produtos descartáveis com frequência", isCorrect: false }, { text: "Comprar tudo o que é novo e moderno", isCorrect: false }] },
            { title: "Pergunta 4", question: "O que significa fazer consumo responsável?", answers: [{ text: "Pensar antes de comprar, evitando desperdícios e poluição", isCorrect: true }, { text: "Comprar o máximo possível", isCorrect: false }, { text: "Escolher produtos apenas pelo preço", isCorrect: false }, { text: "Trocar de celular todo ano", isCorrect: false }] },
            { title: "Pergunta 5", question: "Por que devemos separar o lixo em categorias (orgânico, reciclável, rejeito)?", answers: [{ text: "Facilita a reciclagem e evita poluição", isCorrect: true }, { text: "Para enfeitar a casa", isCorrect: false }, { text: "Porque o lixo misturado ocupa menos espaço", isCorrect: false }, { text: "Para confundir quem recolhe o lixo", isCorrect: false }] },
        ],
        3: [
            { title: "Pergunta 1", question: "O que é desmatamento?", answers: [{ text: "Cortar árvores", isCorrect: false }, { text: "Cortar florestas de forma descontrolada", isCorrect: true }, { text: "Caça ilegal de animais selvagens", isCorrect: false }, { text: "Cortar a grama", isCorrect: false }] },
            { title: "Pergunta 2", question: "O desmatamento contribui para a mudança climática porque:", answers: [{ text: "Apenas aumenta o espaço para agricultura", isCorrect: false }, { text: "Não tem relação com o clima", isCorrect: false }, { text: "Reduz a absorção de CO₂ e altera o ciclo da água", isCorrect: true }, { text: "Faz as cidades ficarem mais frias", isCorrect: false }] },
            { title: "Pergunta 3", question: "Como as queimadas em florestas contribuem para mudanças climáticas?", answers: [{ text: "Fertilizam o solo", isCorrect: false }, { text: "O fogo aumenta a temperatura da terra", isCorrect: false }, { text: "As queimadas tem apenas impacto regional e não contribuem para mudanças climáticas", isCorrect: false }, { text: "Liberam CO₂, destroem vegetação e reduzem capacidade de absorção de carbono", isCorrect: true }] },
            { title: "Pergunta 4", question: "Qual é o impacto da queima de combustíveis fósseis sobre o clima?", answers: [{ text: "Aumento dos gases do efeito estufa, elevando a temperatura global", isCorrect: true }, { text: "Aumento de dias muito frios no verão e muito quentes no inverno", isCorrect: false }, { text: "Produz chuva regularmente", isCorrect: false }, { text: "Produz menos chuva", isCorrect: false }] },
            { title: "Pergunta 5", question: "Por que a poluição por microplásticos é preocupante?", answers: [{ text: "Eles se acumulam em rios, oceanos e organismos, entrando na cadeia alimentar", isCorrect: true }, { text: "Porque deixam as águas de rios e mares sujas e com má aparência", isCorrect: false }, { text: "Porque podem prejudicar a saúde humana", isCorrect: false }, { text: "Quando descartados corretamente, os microplásticos não são preocupantes", isCorrect: false }] },
        ],
        4: [
            { title: "Pergunta 1", question: "O que é biodiversidade?", answers: [{ text: "Variedade de florestas em um lugar", isCorrect: false }, { text: "Variedade de seres vivos de um lugar", isCorrect: true }, { text: "Tipos de climas da Terra", isCorrect: false }, { text: "Variedade de animais de um lugar", isCorrect: false }] },
            { title: "Pergunta 2", question: "Por que a biodiversidade é importante?", answers: [{ text: "Porque possibilita o consumo desenfreado de recursos naturais", isCorrect: false }, { text: "Porque garante equilíbrio ecológico e fornece recursos essenciais como água limpa e ar puro", isCorrect: true }, { text: "Porque aumenta a quantidade de animais que existem na terra", isCorrect: false }, { text: "Porque diminui os impactos do aquecimento global", isCorrect: false }] },
            { title: "Pergunta 3", question: "Qual é a relação entre áreas protegidas e biodiversidade?", answers: [{ text: "Conservam espécies e ecossistemas, prevenindo extinções", isCorrect: true }, { text: "Garante a possibilidade de caça e diminui a biodiversidade", isCorrect: false }, { text: "São apenas para turismo", isCorrect: false }, { text: "São áreas feitas para cultivo e agricultura que contribuem para a biodiversidade de plantas", isCorrect: false }] },
            { title: "Pergunta 4", question: "Por que a diversidade genética é importante para as espécies?", answers: [{ text: "Permite a criação de novas espécies com apenas características físicas diferentes", isCorrect: false }, { text: "Reduz o risco de poluição", isCorrect: false }, { text: "Permite adaptação a mudanças ambientais e resistência a doenças", isCorrect: true }, { text: "Não tem impacto significativo", isCorrect: false }] },
            { title: "Pergunta 5", question: "Por que uma cadeia alimentar é importante para a biodiversidade?", answers: [{ text: "Porque mantém o equilíbrio entre predadores e presas, garantindo a sobrevivência das espécies", isCorrect: true }, { text: "Porque faz todos os animais comerem a mesma coisa", isCorrect: false }, { text: "Porque impede a entrada de outros animais nos territórios de espécies diferentes", isCorrect: false }, { text: "Porque aumenta a quantidade de espécies exóticas", isCorrect: false }] },
        ],
        5: [
            { title: "Pergunta 1", question: "Por que é importante reconhecer que a natureza opera além do controle humano?", answers: [{ text: "Porque nos ajuda a respeitar limites ecológicos e agir de forma consciente", isCorrect: true }, { text: "Porque nos faz ignorar os problemas ambientais", isCorrect: false }, { text: "Porque mostra que nada que fazemos importa", isCorrect: false }, { text: "Porque a natureza é controlada por humanos", isCorrect: false }] },
            { title: "Pergunta 2", question: "Por que preservar áreas naturais é mais do que proteger animais e plantas?", answers: [{ text: "Porque mantém espaço para construção de cidades", isCorrect: false }, { text: "Porque mantém o mundo um lugar bonito", isCorrect: false }, { text: "Porque nessas áreas vivem animais e plantas", isCorrect: false }, { text: "Porque garante equilíbrio de processos que sustentam toda a vida, inclusive a humana", isCorrect: true }] },
            { title: "Pergunta 3", question: "Por que é importante considerar os efeitos indiretos das nossas ações no meio ambiente?", answers: [{ text: "Não devemos, porque nada do que fazemos altera o ambiente", isCorrect: false }, { text: "Não devemos, porque apenas decisões governamentais importam", isCorrect: false }, { text: "Porque pequenas decisões podem causar grandes impactos em ecossistemas interconectados", isCorrect: true }, { text: "Porque todas as ações humanas são mais importantes do que as ações naturais", isCorrect: false }] },
            { title: "Pergunta 4", question: "Por que o respeito aos ciclos naturais é essencial?", answers: [{ text: "Porque garante que espécies e ecossistemas sobrevivam a longo prazo", isCorrect: true }, { text: "Porque facilita a construção de cidades", isCorrect: false }, { text: "Porque assim podemos prever o clima e catástrofes naturais", isCorrect: false }, { text: "Porque garante a sobrevivência humana", isCorrect: false }] },
            { title: "Pergunta 5", question: "Por que refletir sobre nossa pegada ecológica é importante?", answers: [{ text: "Porque apenas influencia o futuro da humanidade", isCorrect: false }, { text: "Porque podemos pedir para grandes empresas e governos serem mais sustentáveis", isCorrect: false }, { text: "Porque nos ajuda a reduzir impactos negativos e preservar sistemas naturais", isCorrect: true }, { text: "Porque a natureza se recupera sozinha e não precisa de ajuda humana", isCorrect: false }] },
        ],
        6: [
            { title: "Pergunta 1", question: "O que são políticas públicas ambientais?", answers: [{ text: "Leis e ações que visam proteger o meio ambiente e promover o uso sustentável dos recursos", isCorrect: true }, { text: "Regras de empresas privadas sobre o uso de recursos naturais", isCorrect: false }, { text: "Campanhas publicitárias sobre reciclagem", isCorrect: false }, { text: "Medidas apenas voltadas à economia", isCorrect: false }] },
            { title: "Pergunta 2", question: "Qual é o papel das ONGs na proteção ambiental?", answers: [{ text: "Apenas arrecadar dinheiro para governos", isCorrect: false }, { text: "Atuar em defesa do meio ambiente, promovendo educação, fiscalização e ações de conservação", isCorrect: true }, { text: "Controlar políticas econômicas", isCorrect: false }, { text: "Produzir relatórios de empresas", isCorrect: false }] },
            { title: "Pergunta 3", question: "Qual dessas ações é exemplo de política ambiental local?", answers: [{ text: "Criação de parques urbanos e áreas verdes protegidas", isCorrect: true }, { text: "Expansão de áreas industriais", isCorrect: false }, { text: "Incentivo à mineração em florestas", isCorrect: false }, { text: "Aumento da frota de veículos a diesel", isCorrect: false }] },
            { title: "Pergunta 4", question: "Por que a responsabilidade ambiental deve ser coletiva?", answers: [{ text: "Porque o impacto ambiental é compartilhado entre todos e exige cooperação global", isCorrect: true }, { text: "Não deve, pois o meio ambiente é responsabilidade apenas dos governos", isCorrect: false }, { text: "Não deve, pois somente as empresas podem resolver tudo", isCorrect: false }, { text: "Porque ações individuais não têm impacto no meio ambiente, portanto, só devemos ter atitudes sustentáveis se todos possuírem elas também", isCorrect: false }] },
            { title: "Pergunta 5", question: "Qual é a importância da participação da comunidade nas ações de educação ambiental?", answers: [{ text: "Garante que o conhecimento e as práticas sustentáveis sejam aplicados no dia a dia, fortalecendo a consciência coletiva", isCorrect: true }, { text: "Serve apenas para cumprir metas escolares e governamentais", isCorrect: false }, { text: "Não tem importância, pois apenas especialistas devem tratar de questões ambientais", isCorrect: false }, { text: "Dificulta o processo, já que cada pessoa tem uma opinião diferente", isCorrect: false }] },
        ],
        7: [
            { title: "Pergunta 1", question: "O que é economia circular?", answers: [{ text: "Modelo econômico que busca eliminar resíduos e manter produtos e materiais em uso pelo maior tempo possível", isCorrect: true }, { text: "Um ciclo econômico baseado apenas em exportações", isCorrect: false }, { text: "Modelo econômico baseado no ciclo de produzir, utilizar e descartar", isCorrect: false }, { text: "Modelo econômico que se baseia no aumento da produção industrial", isCorrect: false }] },
            { title: "Pergunta 2", question: "O que é o desenvolvimento sustentável?", answers: [{ text: "Crescimento econômico sem considerar impactos ambientais", isCorrect: false }, { text: "Desenvolvimento que atende às necessidades do presente sem comprometer as futuras gerações", isCorrect: true }, { text: "Estratégia para aumentar o consumo de produtos", isCorrect: false }, { text: "Política de incentivo ao uso de combustíveis fósseis", isCorrect: false }] },
            { title: "Pergunta 3", question: "O que significa “pegada de carbono”?", answers: [{ text: "Medida da quantidade de dióxido de carbono liberado direta ou indiretamente por nossas atividades", isCorrect: true }, { text: "Estilo de vida contrário ao estilo sustentável", isCorrect: false }, { text: "Pegadas deixadas por veículos", isCorrect: false }, { text: "Índice de qualidade do ar", isCorrect: false }] },
            { title: "Pergunta 4", question: "Por que empresas adotam práticas de sustentabilidade corporativa?", answers: [{ text: "Por exigência legal", isCorrect: false }, { text: "Para reduzir custos de curto prazo", isCorrect: false }, { text: "Para melhorar imagem e contribuir com o equilíbrio ambiental e social", isCorrect: true }, { text: "Para auxiliar a população a ter um estilo de vida sustentável", isCorrect: false }] },
            { title: "Pergunta 5", question: "Qual é a relação entre consumo e esgotamento de recursos naturais?", answers: [{ text: "Quanto maior o consumo, maior o uso de recursos e o risco de escassez", isCorrect: true }, { text: "O consumo não tem relação com o meio ambiente", isCorrect: false }, { text: "Quanto mais recursos naturais, mais podemos consumir de forma desenfreada pois não haverá risco de escassez", isCorrect: false }, { text: "O consumo auxilia na regeneração da natureza", isCorrect: false }] },
        ],
        8: [
            { title: "Pergunta 1", question: "O que é “justiça climática”?", answers: [{ text: "Conjunto de leis sobre controle de poluição nas cidades", isCorrect: false }, { text: "Sistema jurídico voltado apenas à sustentabilidade", isCorrect: false }, { text: "Movimento que relaciona desigualdades sociais e os impactos das mudanças climáticas", isCorrect: true }, { text: "Conjunto de leis que visa impor a sustentabilidade ao comércio e à indústria", isCorrect: false }] },
            { title: "Pergunta 2", question: "Quais são as consequências diretas do aquecimento global?", answers: [{ text: "Derretimento de geleiras, aumento do nível do mar e eventos climáticos extremos", isCorrect: true }, { text: "Diminuição do nível do mar, dias mais quentes no verão e superpopulação de animais marinhos", isCorrect: false }, { text: "Diminuição de dias frios no inverno e menor incidência de neve", isCorrect: false }, { text: "Aumento das florestas tropicais", isCorrect: false }] },
            { title: "Pergunta 3", question: "O que é a desertificação?", answers: [{ text: "Transformação de áreas férteis em áridas devido à exploração e mudanças climáticas", isCorrect: true }, { text: "Diminuição de áreas verdes pelo desmatamento", isCorrect: false }, { text: "Expansão de biomas de deserto", isCorrect: false }, { text: "Processo de retirada de parques em cidades", isCorrect: false }] },
            { title: "Pergunta 4", question: "O que caracteriza uma crise ambiental?", answers: [{ text: "Quando há muito lixo nas cidades", isCorrect: false }, { text: "Quando os problemas ambientais começam a afetar a humanidade", isCorrect: false }, { text: "Quando há aumento da população de uma espécie", isCorrect: false }, { text: "Quando há desequilíbrio ecológico grave que ameaça ecossistemas e qualidade de vida", isCorrect: true }] },
            { title: "Pergunta 5", question: "Por que os países desenvolvidos têm maior responsabilidade nas mudanças climáticas?", answers: [{ text: "Eles não têm maior responsabilidade pois, com o uso de tecnologias sustentáveis, não poluem o meio ambiente", isCorrect: false }, { text: "Porque historicamente emitem mais gases poluentes e possuem mais recursos para reduzir impactos", isCorrect: true }, { text: "Porque são países com territórios maiores", isCorrect: false }, { text: "Porque são países com uma população maior e que, portanto, polui mais", isCorrect: false }] },
        ],
        9: [
            { title: "Pergunta 1", question: "O que é ética ambiental?", answers: [{ text: "Conjunto de leis sobre agricultura", isCorrect: false }, { text: "Reflexão sobre o valor moral da natureza e a responsabilidade humana com o planeta", isCorrect: true }, { text: "Teoria sobre comportamento animal", isCorrect: false }, { text: "É uma corrente filosófica que fala sobre como agir da maneira certa com o meio ambiente", isCorrect: false }] },
            { title: "Pergunta 2", question: "Segundo a ética biocêntrica, o que deve ser valorizado?", answers: [{ text: "Todos os seres vivos, não apenas os humanos", isCorrect: true }, { text: "Apenas os recursos naturais úteis", isCorrect: false }, { text: "Somente os seres humanos", isCorrect: false }, { text: "Os conhecimentos que a humanidade tem sobre os animais", isCorrect: false }] },
            { title: "Pergunta 3", question: "O que significa “antropocentrismo”?", answers: [{ text: "Ideia de equilíbrio entre seres humanos e natureza", isCorrect: false }, { text: "Filosofia que defende direitos dos animais", isCorrect: false }, { text: "Visão que coloca o ser humano como centro e superior à natureza", isCorrect: true }, { text: "Prática de reciclagem intensiva", isCorrect: false }] },
            { title: "Pergunta 4", question: "Qual é o princípio da justiça intergeracional?", answers: [{ text: "As gerações atuais devem garantir um planeta habitável para as futuras gerações", isCorrect: true }, { text: "As gerações passadas são as únicas responsáveis pela crise ambiental", isCorrect: false }, { text: "Cada geração deve viver sem pensar na próxima", isCorrect: false }, { text: "O meio ambiente não pertence ao futuro", isCorrect: false }] },
            { title: "Pergunta 5", question: "O que significa o termo “ecocentrismo”?", answers: [{ text: "A natureza é o centro e todas as formas de vida têm valor intrínseco", isCorrect: true }, { text: "O ser humano é o centro de tudo", isCorrect: false }, { text: "A economia é o principal objetivo da sociedade", isCorrect: false }, { text: "A tecnologia substitui os ecossistemas", isCorrect: false }] },
        ],
        10: [
            { title: "Pergunta 1", question: "Qual é o papel da tecnologia na transição para um futuro sustentável?", answers: [{ text: "Substituir completamente a natureza", isCorrect: false }, { text: "Desenvolver soluções limpas e eficientes para reduzir impactos ambientais", isCorrect: true }, { text: "Aumentar a produção industrial", isCorrect: false }, { text: "Incentivar o consumo", isCorrect: false }] },
            { title: "Pergunta 2", question: "O que são energias renováveis?", answers: [{ text: "Fontes que se regeneram naturalmente, como solar, eólica e hídrica", isCorrect: true }, { text: "Energias geradas a partir de carvão e petróleo", isCorrect: false }, { text: "Fontes que se esgotam rapidamente", isCorrect: false }, { text: "Fontes artificiais e não naturais", isCorrect: false }] },
            { title: "Pergunta 3", question: "Qual é o maior desafio da sustentabilidade global atualmente?", answers: [{ text: "Conciliar crescimento econômico, equidade social e preservação ambiental", isCorrect: true }, { text: "Aumentar a população mundial", isCorrect: false }, { text: "Reduzir a biodiversidade", isCorrect: false }, { text: "Incentivar o consumo em massa", isCorrect: false }] },
            { title: "Pergunta 4", question: "O que é restauração ecológica?", answers: [{ text: "Processo de recuperar ecossistemas degradados para restabelecer seu equilíbrio natural", isCorrect: true }, { text: "Aumento do uso de fertilizantes químicos", isCorrect: false }, { text: "Expansão urbana planejada", isCorrect: false }, { text: "Construção de áreas de lazer em florestas", isCorrect: false }] },
            { title: "Pergunta 5", question: "Por que o consumo local pode ser considerado uma prática sustentável?", answers: [{ text: "Aumenta o poder de grandes monopólios e aumenta a variedade de produtos disponíveis", isCorrect: false }, { text: "Diminui a variedade de produtos disponíveis", isCorrect: false }, { text: "Não tem relação com sustentabilidade", isCorrect: false }, { text: "Reduz transporte, emissão de poluentes e fortalece economias regionais", isCorrect: true }] },
        ],

    };

    function initGame() {
        const urlParams = new URLSearchParams(window.location.search);
        const levelFromUrl = parseInt(urlParams.get('level'), 10);

        if (levelFromUrl && quizData[levelFromUrl]) {
            currentLevel = levelFromUrl;
            levelValueEl.textContent = currentLevel;
            loadQuestion(0);
        } else {
            alert("Nível de jogo inválido ou não encontrado!");
            window.location.href = '../jogos.html';
        }
    }


    function loadQuestion(index) {
        currentQuestionIndex = index;
        const currentQuiz = quizData[currentLevel][index];

        updateProgressBar(index + 1);

        questionTitleEl.textContent = `${currentQuiz.title}`;
        questionTextEl.textContent = currentQuiz.question;
        answersDiv.innerHTML = '';

        const topAnsDiv = document.createElement('div');
        topAnsDiv.classList.add('top-ans');
        const bottomAnsDiv = document.createElement('div');
        bottomAnsDiv.classList.add('bottom-ans');

        currentQuiz.answers.forEach((answer, i) => {
            const button = document.createElement('button');
            button.classList.add('btn');
            button.textContent = answer.text;
            button.setAttribute('data-correct', answer.isCorrect);
            button.addEventListener('click', () => handleAnswer(button, answer.isCorrect));

            if (i < 2) {
                topAnsDiv.appendChild(button);
            } else {
                bottomAnsDiv.appendChild(button);
            }
        });

        answersDiv.appendChild(topAnsDiv);
        answersDiv.appendChild(bottomAnsDiv);
    }


    function handleAnswer(clickedButton, isCorrect) {
        answersDiv.querySelectorAll('.btn').forEach(btn => {
            btn.disabled = true;
            if (btn.getAttribute('data-correct') === 'true') {
                btn.classList.add('correct');
            } else if (btn === clickedButton && !isCorrect) {
                clickedButton.classList.add('wrong');
            }
        });

        if (isCorrect) {
            score++;
            clickedButton.classList.add('correct');
        } else {
            clickedButton.classList.add('wrong');
        }

        setTimeout(() => {
            if (currentQuestionIndex < TOTAL_QUESTIONS - 1) {
                loadQuestion(currentQuestionIndex + 1);
            } else {
                showResultModal();
            }
        }, 1500);
    }


    function updateProgressBar(currentStage) {
        circles.forEach((circle, index) => {
            if (index < currentStage) {
                circle.classList.add('active');
            } else {
                circle.classList.remove('active');
            }
        });

        const actives = document.querySelectorAll('.circle.active');
        const progressWidth = (actives.length - 1) / (circles.length - 1);

        progress.style.transform = `scaleX(${progressWidth})`;
    }


    async function showResultModal() {
        container.style.pointerEvents = 'none';
        let stars = 0;
        if (score === 5) stars = 3;
        else if (score === 4) stars = 2;
        else if (score === 3) stars = 1;

        if (isUserLoggedIn) {
            try {
                const response = await fetch(`${API_BASE_URL}/registrar_progresso`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        userId: user.id,
                        nivel: currentLevel,
                        acertos: score
                    })
                });
                const data = await response.json();

                if (data.proximo_nivel) {
                    user.proximo_nivel = data.proximo_nivel;
                    localStorage.setItem('user', JSON.stringify(user));
                }

                console.log(data.message);

            } catch (error) {
                console.error('Erro ao enviar progresso:', error);
                alert("Erro ao salvar progresso. Jogue novamente!");
            }
        }

        const modal = document.createElement('div');
        modal.classList.add('result-modal');

        let starsHtml = '';
        for (let i = 1; i <= 3; i++) {
            starsHtml += `<i class="bi ${i <= stars ? 'bi-star-fill' : 'bi-star'}" style="color: gold; font-size: 2em;"></i>`;
        }

        modal.innerHTML = `
            <div class="modal-content">
                <h2>Nível ${currentLevel} Concluído!</h2>
                <p>Sua pontuação: ${score} de ${TOTAL_QUESTIONS} acertos.</p>
                <div class="stars-result">${starsHtml}</div>
                <p style="margin-top: 10px; font-weight: bold;">${score >= 3 ? 'Parabéns!' : 'Tente Novamente!'}</p>
                <button id="closeModalBtn">Voltar para o Mapa</button>
            </div>
        `;
        document.body.appendChild(modal);

        document.getElementById('closeModalBtn').addEventListener('click', () => {
            document.body.removeChild(modal);
            window.location.href = '../jogos.html';
        });
    }


    initGame();
});
