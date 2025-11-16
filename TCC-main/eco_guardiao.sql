use eco_guardiao;

select * from estados;
delete from usuarios where id = 5;
delete from progresso_niveis where id = 12;

-- DDL para adicionar a coluna 'regiao' na tabela 'estados'
ALTER TABLE estados ADD COLUMN regiao VARCHAR(50) NOT NULL DEFAULT 'Não Definida';

-- Exemplo de UPDATE para popular a coluna (faça para todos os estados!)
UPDATE estados SET regiao = 'Norte' WHERE uf IN ('AC', 'AP', 'AM', 'PA', 'RO', 'RR', 'TO');
UPDATE estados SET regiao = 'Nordeste' WHERE uf IN ('AL', 'BA', 'CE', 'MA', 'PB', 'PE', 'PI', 'RN', 'SE');
UPDATE estados SET regiao = 'Centro-Oeste' WHERE uf IN ('GO', 'MT', 'MS', 'DF');
UPDATE estados SET regiao = 'Sudeste' WHERE uf IN ('ES', 'MG', 'RJ', 'SP');
UPDATE estados SET regiao = 'Sul' WHERE uf IN ('PR', 'RS', 'SC');

CREATE TABLE usuarios (
  id int NOT NULL AUTO_INCREMENT,
  nome varchar(255) NOT NULL,
  email varchar(255) NOT NULL,
  idade varchar(50) NOT NULL,
  senha varchar(255) NOT NULL,
  estado_id int NOT NULL,
  criado_em timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  proximo_nivel int NOT NULL DEFAULT '1',
  PRIMARY KEY (id),
  UNIQUE KEY email (email),
  KEY estado_id (estado_id),
  CONSTRAINT usuarios_ibfk_1 FOREIGN KEY (estado_id) REFERENCES estados (id)
);

CREATE TABLE estados (
  id int NOT NULL AUTO_INCREMENT,
  uf char(2) NOT NULL,
  nome varchar(50) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY uf (uf),
  UNIQUE KEY nome (nome)
);

CREATE TABLE progresso_checklist (
  id int NOT NULL AUTO_INCREMENT,
  usuario_id int NOT NULL,
  item_id int NOT NULL,
  estrelas int NOT NULL DEFAULT '0',
  concluido tinyint(1) NOT NULL DEFAULT '1',
  data_conclusao timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_user_item (usuario_id,item_id),
  CONSTRAINT progresso_checklist_ibfk_1 FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE
);

CREATE TABLE progresso_niveis (
  id int NOT NULL AUTO_INCREMENT,
  usuario_id int NOT NULL,
  nivel int NOT NULL,
  estrelas int NOT NULL DEFAULT '0',
  PRIMARY KEY (id),
  UNIQUE KEY user_nivel_unique (usuario_id,nivel),
  CONSTRAINT progresso_niveis_ibfk_1 FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
);
