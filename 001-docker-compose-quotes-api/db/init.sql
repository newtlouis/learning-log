-- Runs once, when the Postgres volume is empty (docker-entrypoint-initdb.d).
CREATE TABLE quotes (
    id           serial PRIMARY KEY,
    customer     text        NOT NULL,
    item         text        NOT NULL,
    amount_cents integer     NOT NULL CHECK (amount_cents > 0),
    created_at   timestamptz NOT NULL DEFAULT now()
);
