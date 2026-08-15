CREATE TABLE products (
    id SERIAL PRIMARY KEY,

    product_name VARCHAR(255) NOT NULL,

    sku VARCHAR(100) UNIQUE NOT NULL,

    available_quantity INTEGER NOT NULL DEFAULT 0,

    low_stock_threshold INTEGER NOT NULL,

    cost_price DECIMAL(10, 2) NOT NULL,

    supplier_name VARCHAR(255) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);