CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,

    product_id INTEGER
        REFERENCES products(id)
        ON DELETE CASCADE,

    message TEXT NOT NULL,

    is_read BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);