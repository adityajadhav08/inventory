CREATE TABLE otp_verifications (
    id SERIAL PRIMARY KEY,

    reorder_id INTEGER NOT NULL
        REFERENCES reorders(id)
        ON DELETE CASCADE,

    otp VARCHAR(10) NOT NULL,

    expires_at TIMESTAMP NOT NULL,

    verified BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);