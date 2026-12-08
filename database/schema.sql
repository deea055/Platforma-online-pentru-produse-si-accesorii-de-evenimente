
-- Schema bazei de date Event Boutique - Etapa 10
-- Scriptul ruleaza automat la prima pornire a containerului MariaDB.

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS event_boutique
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE event_boutique;

-- Stergem tabelele in ordinea corecta pentru a respecta cheile straine.
DROP TABLE IF EXISTS produse;
DROP TABLE IF EXISTS categorii;
DROP TABLE IF EXISTS users;

-- Tabela utilizatorilor.
-- Autentificarea va fi implementata in Etapa 11.
CREATE TABLE users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nume VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    parola_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Tabela categoriilor de produse.
CREATE TABLE categorii (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nume VARCHAR(50) NOT NULL UNIQUE
);

-- Tabela produselor.
CREATE TABLE produse (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    categorie_id INT UNSIGNED NULL,
    nume VARCHAR(100) NOT NULL,
    indisponibil BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_produse_user
        FOREIGN KEY (user_id)
        REFERENCES users (id)
        ON DELETE CASCADE,

    CONSTRAINT fk_produse_categorie
        FOREIGN KEY (categorie_id)
        REFERENCES categorii (id)
        ON DELETE SET NULL,

    INDEX idx_produse_user (user_id)
);

-- Categorii initiale.
INSERT INTO categorii (id, nume) VALUES
    (1, 'Invitatii'),
    (2, 'Lumanari'),
    (3, 'Accesorii');

-- Utilizator demo pentru Etapa 10.
INSERT INTO users (id, nume, email, parola_hash)
VALUES (1, 'Utilizator Demo', 'demo@eventboutique.local', 'not-set-until-s11');

-- Produse initiale.
INSERT INTO produse (id, user_id, categorie_id, nume, indisponibil) VALUES
    (1, 1, 1, 'Invitatie de nunta', FALSE),
    (3, 1, 3, 'Cutie cadou personalizata', FALSE),
    (5, 1, 2, 'Lumanare personalizata', FALSE);
