const express = require('express');
const cors = require('cors');
const db = require('./db_config');

const app = express();
const porta = 3005;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const REGIAO_MAP_TO_ESTADO_ID = {
    'Norte': 1,
    'Nordeste': 5,
    'Centro-Oeste': 9,
    'Sudeste': 13,
    'Sul': 21
};


app.post('/register', (req, res) => {
    const { nome, email, faixaEtaria, senha, regiao } = req.body;

    if (!nome || !email || !faixaEtaria || !senha || !regiao) {
        return res.status(400).json({ success: false, message: 'Todos os campos são obrigatórios, incluindo a Região.' });
    }

    const estado_id = REGIAO_MAP_TO_ESTADO_ID[regiao];

    if (!estado_id) {
        return res.status(400).json({ success: false, message: 'Região inválida fornecida.' });
    }

    const query = 'INSERT INTO usuarios (nome, email, idade, senha, estado_id) VALUES (?, ?, ?, ?, ?)';

    db.query(query, [nome, email, faixaEtaria, senha, estado_id], (err, result) => {
        if (err) {
            console.error('Erro ao cadastrar usuário:', err);
            if (err.code === 'ER_DUP_ENTRY' && err.sqlMessage.includes('email')) {
                return res.status(409).json({ success: false, message: 'Este e-mail já está cadastrado.' });
            }
            return res.status(500).json({ success: false, message: 'Erro ao cadastrar usuário.' });
        }
        res.status(201).json({ success: true, message: 'Usuário cadastrado com sucesso!' });
    });
});


//-------------------------> ROTA DE LOGIN <------------------------------

app.post('/login', (req, res) => {
    const { email, senha } = req.body;

    const query = 'SELECT u.id, u.nome, u.email, u.idade, u.senha, e.nome AS estado_nome, e.uf AS estado_uf, e.regiao, u.estado_id, u.proximo_nivel FROM usuarios u JOIN estados e ON u.estado_id = e.id WHERE u.email = ? AND senha = ?';

    db.query(query, [email, senha], (err, results) => {
        if (err) {
            console.error('Erro ao fazer login:', err);
            return res.status(500).json({ success: false, message: 'Erro ao fazer login' });
        }

        if (results.length === 0) {
            return res.status(401).json({ success: false, message: 'E-mail ou senha incorretos' });
        } else {
            res.json({
                success: true,
                message: 'Login realizado com sucesso',
                user: results[0]
            });
        }
    });
});


// -------------------------> OBTER PERFIL COMPLETO (ID) <------------------------------

app.get('/perfil/:id', (req, res) => {
    const { id } = req.params;

    const query = 'SELECT u.id, u.nome, u.email, u.idade, u.senha, e.nome AS estado_nome, e.uf AS estado_uf, e.regiao, u.estado_id, u.proximo_nivel FROM usuarios u JOIN estados e ON u.estado_id = e.id WHERE u.id = ?';

    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Erro ao buscar perfil:', err);
            return res.status(500).json({ success: false, message: 'Erro ao buscar perfil.' });
        }

        if (results.length === 0) {
            return res.status(404).json({ success: false, message: 'Usuário não encontrado.' });
        }

        res.json({
            success: true,
            user: results[0]
        });
    });
});

app.get('/usuarios', (req, res) => {
    const query = `
        SELECT 
            u.id, 
            u.nome, 
            u.email,
            e.nome AS estado_nome
        FROM 
            usuarios u
        JOIN 
            estados e ON u.estado_id = e.id;
    `;

    db.query(query, (err, results) => {
        if (err) {
            console.error('Erro ao buscar usuários:', err);
            return res.status(500).json({ success: false, message: 'Erro ao buscar usuários.' });
        }
        res.json({ success: true, usuarios: results });
    });
});


//-------------------------> OBTER USUÁRIOS POR ID <------------------------------

app.get('/usuarios/:id', (req, res) => {
    const { id } = req.params;

    const query = `
        SELECT 
            u.id, 
            u.nome, 
            u.email,
            u.idade,
            e.nome AS estado_nome,
            e.uf AS estado_uf
        FROM 
            usuarios u
        JOIN 
            estados e ON u.estado_id = e.id
        WHERE 
            u.id = ?;
    `;

    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Erro ao buscar usuário:', err);
            return res.status(500).json({ success: false, message: 'Erro ao buscar usuário.' });
        }

        if (results.length === 0) {
            return res.status(404).json({ success: false, message: 'Usuário não encontrado.' });
        }

        res.json({ success: true, usuario: results[0] });
    });
});

app.get('/estados', (req, res) => {
    const query = 'SELECT id, nome, uf FROM estados ORDER BY nome ASC';

    db.query(query, (err, results) => {
        if (err) {
            console.error('Erro ao buscar estados:', err);
            return res.status(500).json({ success: false, message: 'Erro ao buscar a lista de estados.' });
        }
        res.json({ success: true, estados: results });
    });
});


//-------------------------> EDITAR USUÁRIOS <------------------------------

app.put('/usuarios/atualizar/:id', (req, res) => {
    const { id } = req.params;
    const body = req.body; 
    const camposParaAtualizar = {};
    for (const key in body) {
        if (body[key] !== undefined && key !== 'id' && key !== 'criado_em') {
            camposParaAtualizar[key] = body[key];
        }
    }

    if (Object.keys(camposParaAtualizar).length === 0) {
        return res.status(400).json({ success: false, message: 'Nenhum campo para atualizar.' });
    }

    const setClauses = Object.keys(camposParaAtualizar).map(key => `${key} = ?`).join(', ');
    const values = Object.values(camposParaAtualizar);

    const query = `UPDATE usuarios SET ${setClauses} WHERE id = ?`;
    values.push(id);

    db.query(query, values, (err, result) => {
        if (err) {
            console.error('Erro ao atualizar usuário:', err);
            if (err.code === 'ER_DUP_ENTRY' && err.sqlMessage.includes('email')) {
                return res.status(409).json({ success: false, message: 'Este e-mail já está cadastrado.' });
            }
            return res.status(500).json({ success: false, message: 'Erro ao atualizar usuário.' });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Usuário não encontrado.' });
        }

        res.json({ success: true, message: 'Usuário atualizado com sucesso!' });
    });
});

//-------------------------> ROTA DE CONCLUSÃO DE NÍVEL <------------------------------

app.post('/concluir_nivel', (req, res) => {
    const { userId, nivelConcluido } = req.body;

    const proximoNivel = nivelConcluido + 1;

    const query = 'UPDATE usuarios SET proximo_nivel = ? WHERE id = ? AND proximo_nivel = ?';


    const checkQuery = 'SELECT proximo_nivel FROM usuarios WHERE id = ?';
    db.query(checkQuery, [userId], (err, results) => {
        if (err || results.length === 0) {
            return res.status(500).json({ success: false, message: 'Erro ao verificar usuário.' });
        }

        const nivelEsperado = results[0].proximo_nivel;

        if (nivelConcluido !== nivelEsperado) {
            return res.status(400).json({ success: false, message: `Progresso inválido. Esperado Nível ${nivelEsperado}.` });
        }

        const updateQuery = 'UPDATE usuarios SET proximo_nivel = ? WHERE id = ?';

        db.query(updateQuery, [proximoNivel, userId], (err, result) => {
            if (err) {
                console.error('Erro ao atualizar nível:', err);
                return res.status(500).json({ success: false, message: 'Erro ao registrar progresso.' });
            }

            res.json({ success: true, message: `Nível ${nivelConcluido} concluído. Próximo: ${proximoNivel}`, proximo_nivel: proximoNivel });
        });
    });
});

app.post('/registrar_progresso', (req, res) => {
    const { userId, nivel, acertos } = req.body;
    let estrelasGanhadas = 0;

    if (acertos === 5) {
        estrelasGanhadas = 3;
    } else if (acertos === 4) {
        estrelasGanhadas = 2;
    } else if (acertos === 3) {
        estrelasGanhadas = 1;
    } else {
        return res.json({
            success: true,
            message: `Nível ${nivel} Reprovado (${acertos}/5). Tente novamente!`,
            estrelas: 0
        });
    }

    const checkStarsQuery = 'SELECT estrelas FROM progresso_niveis WHERE usuario_id = ? AND nivel = ?';
    db.query(checkStarsQuery, [userId, nivel], (err, results) => {
        if (err) {
            console.error('Erro ao verificar estrelas:', err);
            return res.status(500).json({ success: false, message: 'Erro interno ao verificar progresso.' });
        }

        const estrelasAnteriores = results.length > 0 ? results[0].estrelas : 0;

        if (estrelasGanhadas <= estrelasAnteriores) {
            return res.json({
                success: true,
                message: `Nível ${nivel} Concluído. Você já tinha ${estrelasAnteriores} estrelas.`,
                estrelas: estrelasAnteriores
            });
        }

        const upsertStarsQuery = `
            INSERT INTO progresso_niveis (usuario_id, nivel, estrelas)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE estrelas = VALUES(estrelas)
        `;
        db.query(upsertStarsQuery, [userId, nivel, estrelasGanhadas], (err, result) => {
            if (err) {
                console.error('Erro ao salvar estrelas:', err);
                return res.status(500).json({ success: false, message: 'Erro interno ao salvar progresso.' });
            }

            if (estrelasGanhadas >= 1) {
                const checkProximoNivelQuery = 'SELECT proximo_nivel FROM usuarios WHERE id = ?';
                db.query(checkProximoNivelQuery, [userId], (err, userResults) => {
                    if (err || userResults.length === 0) {
                        return res.status(500).json({ success: false, message: 'Erro ao verificar progresso do usuário.' });
                    }

                    const proximoNivelAtual = userResults[0].proximo_nivel;

                    if (nivel === proximoNivelAtual && nivel < 10) {
                        const novoProximoNivel = nivel + 1;
                        const updateProximoNivelQuery = 'UPDATE usuarios SET proximo_nivel = ? WHERE id = ?';
                        db.query(updateProximoNivelQuery, [novoProximoNivel, userId], (err, updateResult) => {
                            if (err) {
                                console.error('Erro ao atualizar proximo_nivel:', err);
                                return res.status(500).json({ success: false, message: 'Erro ao avançar nível.' });
                            }
                            return res.json({
                                success: true,
                                message: `Nível ${nivel} concluído com ${estrelasGanhadas} estrelas! Próximo: ${novoProximoNivel}`,
                                estrelas: estrelasGanhadas,
                                proximo_nivel: novoProximoNivel
                            });
                        });
                    } else {
                        return res.json({
                            success: true,
                            message: `Nível ${nivel} concluído com ${estrelasGanhadas} estrelas.`,
                            estrelas: estrelasGanhadas
                        });
                    }
                });
            }
        });
    });
});


//-------------------------> ROTA DO RANKING GERAL <------------------------------

app.get('/ranking', (req, res) => {
    const query = `
        SELECT 
            u.id AS usuario_id,
            u.nome AS nome_jogador,
            -- Soma estrelas do quiz (progresso_niveis)
            COALESCE(SUM(pn.estrelas), 0) + 
            -- Soma estrelas do checklist (progresso_checklist)
            (SELECT COALESCE(SUM(pc.estrelas), 0) FROM progresso_checklist pc WHERE pc.usuario_id = u.id) 
            AS total_estrelas
        FROM 
            usuarios u
        LEFT JOIN 
            progresso_niveis pn ON u.id = pn.usuario_id
        GROUP BY 
            u.id, u.nome
        ORDER BY 
            total_estrelas DESC, 
            u.nome ASC;
    `;

    db.query(query, (err, results) => {
        if (err) {
            console.error('Erro ao buscar ranking:', err);
            return res.status(500).json({ success: false, message: 'Erro ao buscar o ranking.' });
        }
        res.json({ success: true, ranking: results });
    });
});


app.get('/progresso/:userId', (req, res) => {
    const { userId } = req.params;

    const query = 'SELECT nivel, estrelas FROM progresso_niveis WHERE usuario_id = ?';
    db.query(query, [userId], (err, results) => {
        if (err) {
            console.error('Erro ao buscar progresso:', err);
            return res.status(500).json({ success: false, message: 'Erro ao buscar progresso.' });
        }

        res.json({ success: true, progresso: results });
    });
});


//-------------------------> DELETAR USUÁRIOS (COM TRANSAÇÃO) <------------------------------

app.delete('/usuarios/deletar/:id', (req, res) => {
    const { id } = req.params;

    db.beginTransaction(err => {
        if (err) {
            console.error('Erro ao iniciar transação:', err);
            return res.status(500).json({ success: false, message: 'Erro interno do servidor.' });
        }

        const deleteProgressoQuery = 'DELETE FROM progresso_niveis WHERE usuario_id = ?';
        db.query(deleteProgressoQuery, [id], (err, result) => {
            if (err) {
                return db.rollback(() => {
                    console.error('Erro ao deletar progresso:', err);
                    res.status(500).json({ success: false, message: 'Erro ao deletar progresso do usuário.' });
                });
            }

            const deleteUsuarioQuery = 'DELETE FROM usuarios WHERE id = ?';
            db.query(deleteUsuarioQuery, [id], (err, result) => {
                if (err) {
                    return db.rollback(() => {
                        console.error('Erro ao deletar usuário:', err);
                        res.status(500).json({ success: false, message: 'Erro ao deletar usuário.' });
                    });
                }

                db.commit(err => {
                    if (err) {
                        return db.rollback(() => {
                            console.error('Erro ao confirmar transação:', err);
                            res.status(500).json({ success: false, message: 'Erro ao finalizar transação.' });
                        });
                    }
                    if (result.affectedRows === 0) {
                        return res.status(404).json({ success: false, message: 'Usuário não encontrado.' });
                    }
                    res.json({ success: true, message: 'Usuário e progresso deletados com sucesso!' });
                });
            });
        });
    });
});


//-------------------------> OBTER PROGRESSO DO CHECKLIST <------------------------------

app.get('/progresso_checklist/:userId', (req, res) => {
    const { userId } = req.params;

    const query = 'SELECT item_id, estrelas, concluido FROM progresso_checklist WHERE usuario_id = ?';
    db.query(query, [userId], (err, results) => {
        if (err) {
            console.error('Erro ao buscar progresso do checklist:', err);
            return res.status(500).json({ success: false, message: 'Erro ao buscar progresso do checklist.' });
        }

        res.json({ success: true, progresso: results });
    });
});


//-------------------------> REGISTRO E ATUALIZAÇÃO DO CHECKLIST <------------------------------

app.post('/registrar_checklist', (req, res) => {
    const { userId, itemId, concluido, estrelasValor } = req.body; 
    const estrelasGanhadas = estrelasValor || 3; 
    const estrelasParaSalvar = concluido ? estrelasGanhadas : 0;
    const statusConcluido = concluido ? 1 : 0;

    const upsertQuery = `
        INSERT INTO progresso_checklist (usuario_id, item_id, estrelas, concluido)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE estrelas = VALUES(estrelas), concluido = VALUES(concluido);
    `;

    db.query(upsertQuery, [userId, itemId, estrelasParaSalvar, statusConcluido, estrelasParaSalvar, statusConcluido], (err, result) => {
        if (err) {
            console.error('Erro ao salvar checklist:', err);
            return res.status(500).json({ success: false, message: 'Erro interno ao salvar progresso.' });
        }

        const message = concluido
            ? `Tarefa ${itemId} concluída! Você ganhou ${estrelasParaSalvar} estrelas.`
            : `Tarefa ${itemId} desmarcada. Estrelas removidas.`;

        res.json({ success: true, message: message, estrelas: estrelasParaSalvar });
    });
});

app.listen(porta, () => console.log(`Servidor rodando na porta ${porta}`));