-- =========================
-- 🧱 Tabelas
-- =========================

CREATE TABLE users (
    id VARCHAR PRIMARY KEY,
    name VARCHAR NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE assets (
    symbol VARCHAR PRIMARY KEY,
    name VARCHAR NOT NULL,
    price NUMERIC(15,2) NOT NULL
);

CREATE TABLE orders (
    id VARCHAR PRIMARY KEY,
    user_id VARCHAR NOT NULL,
    symbol VARCHAR NOT NULL,
    type VARCHAR NOT NULL,
    quantity NUMERIC(15,2) NOT NULL,
    price NUMERIC(15,2) NOT NULL,
    status VARCHAR NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_order_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_order_asset FOREIGN KEY (symbol) REFERENCES assets(symbol)
);

CREATE TABLE positions (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR NOT NULL,
    symbol VARCHAR NOT NULL,
    quantity NUMERIC(15,2) NOT NULL,
    avg_price NUMERIC(15,2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_asset FOREIGN KEY (symbol) REFERENCES assets(symbol),

    CONSTRAINT unique_user_symbol UNIQUE (user_id, symbol)
);

-- =========================
-- 🌱 Seed
-- =========================

-- 👤 Usuário
INSERT INTO users (id, name) VALUES
('user-001', 'João Investidor');

-- 💰 Ativos
INSERT INTO assets (symbol, name, price) VALUES
('ITUB4', 'Itaú Unibanco PN', 32.80),
('ITUB3', 'Itaú Unibanco ON', 15.40),
('USDC', 'USD Coin', 5.50),
('SOL', 'Solana', 418.07),
('BTC', 'Bitcoin', 350000.00),
('ETH', 'Ethereum', 18500.00);

-- 📊 Posições iniciais
INSERT INTO positions (user_id, symbol, quantity, avg_price) VALUES
('user-001', 'ITUB4', 100, 30.00),
('user-001', 'USDC', 50, 3.94);
