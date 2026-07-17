CREATE DATABASE controle_de_estoque;

CREATE TABLE produtos (
    id         SERIAL PRIMARY KEY,
    nome       VARCHAR(100) NOT NULL,
    categoria  VARCHAR(50)  NOT NULL,
    preco_uni  DECIMAL(10,2) NOT NULL,
    estoque    INTEGER DEFAULT 0
);

INSERT INTO produtos (nome, categoria, preco_uni, estoque) VALUES
	('Vassoura',        'Utensílio',      20.00, 24),
	('Detergente',        'Insumo',      8.00, 100),
	('Amaciante',        'Insumo',      10.00, 70),
	('Água Sanitária',        'Insumo',      16.80, 52),
	('Rodo',        'Utensílio',      30.00, 53);
	

SELECT * FROM produtos;

