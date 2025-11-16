# Eco Guardião: Ecologia e Gamificação no Brasil

Um projeto web informativo e gamificado focado na ecologia brasileira, desenhado para educar os usuários sobre os biomas e desafios de cada uma das regiões do país (Norte, Nordeste, Centro-Oeste, Sudeste e Sul), enquanto engaja com elementos de jogo.

## O Que Você Encontra

O "Eco Guardião" combina conteúdo educacional com mecânicas de jogo para motivar a aprendizagem e a ação.

* **Conteúdo Regionalizado:** Ao se registrar, o usuário seleciona uma região do Brasil. O mapa e as informações exibidas são personalizados para destacar a ecologia, desafios e curiosidades daquela região específica.
* **Sistema de Níveis/Quizzes:** O projeto inclui um sistema de níveis onde os usuários podem testar seus conhecimentos sobre temas ambientais por meio de quizzes. O progresso é salvo, e a conclusão avança o usuário para o próximo nível.
* **Checklist de Ações:** Uma funcionalidade gamificada onde o usuário pode marcar tarefas ecológicas do dia a dia (e.g., separar lixo, usar ecobags) para ganhar estrelas e registrar seu impacto no mundo real.
* **Ranking Global:** Um sistema de ranking que classifica os usuários com base no total de estrelas acumuladas (tanto por quizzes quanto por tarefas do checklist), promovendo a competição saudável.
* **Gestão de Perfil:** Os usuários podem visualizar e atualizar suas informações de cadastro (nome, e-mail, região, senha) e, se desejarem, deletar sua conta.

## Tecnologias Utilizadas

O projeto é estruturado como uma aplicação cliente-servidor, utilizando:

* **Backend (API):** Node.js com **Express**.
* **Banco de Dados:** **MySQL** (utilizando o pacote `mysql2`).
* **Frontend:** HTML, CSS e **JavaScript** puro (interagindo com a API em `http://localhost:3005`).

## Como Iniciar

Siga os passos abaixo para configurar e executar o projeto em seu ambiente local.

### Pré-requisitos

Você precisará ter instalado em sua máquina:

1.  **Node.js**, **npm**, **cors** e **nodemon**.
2.  Um servidor de banco de dados **MySQL**.

### 1. Configuração do Banco de Dados

1.  Crie um banco de dados MySQL chamado `eco_guardiao`.
2.  É necessário criar a estrutura de tabelas. As tabelas necessárias incluem `usuarios`, `progresso_quiz`, `progresso_checklist` (e possivelmente outras como `estados`, se não estiverem embutidas). Você precisará criar o script SQL para as tabelas.

    **Nota:** O arquivo `db_config.js` está configurado para:
    ```javascript
    host: 'localhost',
    user: 'root',
    password: 'root', // Altere se sua senha for diferente
    database: 'eco_guardiao' 
    ```
    Altere as credenciais (`user` e `password`) no arquivo `db_config.js` se forem diferentes das suas.

### 2. Instalação e Execução do Backend (API)

1.  Navegue até o diretório que contém os arquivos do projeto.
2.  Instale as dependências do Node.js:

    ```bash
    npm install express cors mysql2 nodemon 
    ```

3.  Inicie o servidor da API, que será executado na porta `3005`:

    ```bash
    cd backend

    npm start
    ```

    O console deve exibir a mensagem de que o MySQL foi conectado e o servidor Express está rodando.

### 3. Execução do Frontend

O frontend é composto por arquivos HTML/CSS/JS.

1.  Certifique-se de que o servidor (passo 2) esteja rodando.
2.  Abra o arquivo principal do frontend (ex: `index.html` ou o arquivo principal da sua interface) diretamente no seu navegador.
3.  O frontend se conectará automaticamente à API rodando em `http://localhost:3005`.