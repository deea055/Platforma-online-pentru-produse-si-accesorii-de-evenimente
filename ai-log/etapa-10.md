# Etapa 10 – Persistenta si CRUD complet (MariaDB)

## 1. Obiectiv
Implementarea persistentei datelor pentru platforma Event Boutique folosind MariaDB, Docker Compose si un backend Node.js cu Express.

## 2. Tehnologii utilizate
- MariaDB 11.4
- Docker si Docker Compose
- Node.js si Express
- mysql2/promise
- dotenv
- React

## 3. Structura bazei de date
Au fost create trei tabele:
- `users` – stocheaza utilizatorii;
- `categorii` – stocheaza categoriile produselor;
- `produse` – stocheaza produsele platformei.

Au fost definite chei primare, chei straine si relatii intre tabele. Produsele sunt asociate unui utilizator si unei categorii.

## 4. Configurarea conexiunii
Baza de date ruleaza intr-un container MariaDB gestionat prin Docker Compose. Configurarea conexiunii este realizata prin variabile de mediu, iar backendul utilizeaza un pool de conexiuni prin `mysql2/promise`.

Au fost create fisiere `.env.example`, iar fisierele `.env` sunt excluse din Git.

## 5. Operatii CRUD
Backendul permite:
- listarea produselor;
- obtinerea unui produs dupa ID;
- adaugarea unui produs;
- modificarea unui produs;
- stergerea unui produs;
- listarea categoriilor disponibile.

Interogarile SQL care primesc date externe utilizeaza parametri. Datele sunt validate inainte de executarea operatiilor.

## 6. Integrarea frontendului
Frontendul React comunica cu backendul Express prin functii API. Formularul permite selectarea categoriei din baza de date, adaugarea produselor si editarea produselor existente.

Functionalitatile existente ale paginilor de detalii si personalizare au fost pastrate.

## 7. Testare si verificare
Au fost realizate urmatoarele verificari:
- conectarea backendului la MariaDB;
- obtinerea categoriilor prin endpointul `/categorii`;
- listarea produselor prin endpointul `/produse`;
- adaugarea, modificarea si stergerea unui produs de test;
- verificarea persistentei datelor dupa repornirea backendului;
- verificarea persistentei datelor dupa oprirea si repornirea containerului MariaDB;
- verificarea utilizarii interogarilor SQL parametrizate;
- verificarea excluderii fisierelor `.env` din Git.

Dupa repornirea containerului, produsele existente au ramas salvate in baza de date.

## 8. Concluzie
Etapa 10 a permis trecerea de la stocarea temporara a datelor la persistenta acestora intr-o baza de date MariaDB. Operatiile CRUD sunt integrate in backend si frontend, iar datele sunt pastrate dupa repornirea serviciilor.