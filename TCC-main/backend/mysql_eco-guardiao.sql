create database eco_guardiao;
use eco_guardiao;

CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

insert into usuarios (email, senha)
VALUES ('teste@exemplo.com', 'senha123');

select * from usuarios