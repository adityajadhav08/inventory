CREATE TABLE reorders (
    id SERIAL PRIMARY KEY,

    product_id INTEGER NOT NULL
        REFERENCES products(id)
        ON DELETE CASCADE,

    quantity_ordered INTEGER NOT NULL,

    supplier_name VARCHAR(255) NOT NULL,

    total_value DECIMAL(10, 2) NOT NULL,

    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);