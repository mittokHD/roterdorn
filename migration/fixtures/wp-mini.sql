-- Erfundene Mini-WordPress-Datenbank für die Pipeline. Enthält keine echten Daten.
-- Nur die Tabellen und Spalten, die migrate.js und legacy-source.js lesen.
SET NAMES utf8mb4;

CREATE TABLE wp_users (ID INT PRIMARY KEY, display_name VARCHAR(100));
CREATE TABLE wp_posts (
  ID INT PRIMARY KEY, post_title VARCHAR(200), post_name VARCHAR(200), post_type VARCHAR(20),
  post_status VARCHAR(20), post_date DATETIME, post_author INT, post_content LONGTEXT
) CHARACTER SET utf8mb4;
CREATE TABLE wp_postmeta (post_id INT, meta_key VARCHAR(100), meta_value LONGTEXT) CHARACTER SET utf8mb4;
CREATE TABLE wp_terms (term_id INT PRIMARY KEY, name VARCHAR(200), slug VARCHAR(200)) CHARACTER SET utf8mb4;
CREATE TABLE wp_term_taxonomy (term_taxonomy_id INT PRIMARY KEY, term_id INT, taxonomy VARCHAR(50));
CREATE TABLE wp_term_relationships (object_id INT, term_taxonomy_id INT);

INSERT INTO wp_users VALUES (1, 'Testredaktion');

INSERT INTO wp_posts VALUES
  (1, 'Testbuch Eins', 'testbuch-alt', 'buch', 'publish', '2020-01-01 12:00:00', 1, 'Erster Absatz mit Umlauten: äöü.\n\nZweiter Absatz.'),
  (2, 'Testfilm', 'testfilm', 'film', 'publish', '2020-02-01 12:00:00', 1, 'Text zum Film.'),
  (3, 'Testalbum', 'testalbum', 'musik', 'publish', '2020-03-01 12:00:00', 1, 'Text zum Album.'),
  (4, 'Testspiel', 'testspiel', 'spiel', 'publish', '2020-04-01 12:00:00', 1, 'Text zum Spiel.'),
  (5, 'Testkonzert', 'testkonzert', 'event', 'publish', '2020-05-01 12:00:00', 1, 'Text zum Konzert.'),
  (6, 'Testmeldung', 'testmeldung', 'post', 'publish', '2020-06-01 12:00:00', 1, 'Text der Meldung.');

INSERT INTO wp_postmeta VALUES
  (1, 'isbn', '978-0-00-000000-0'),
  (1, 'rating', '8'),
  (1, 'amazon_asin', 'B000000000');

INSERT INTO wp_terms VALUES
  (5, 'Konzert', 'konzert'),
  (10, 'News', 'news'),
  (20, 'Erika Beispiel', 'erika-beispiel'),
  (30, 'Testband', 'testband');

INSERT INTO wp_term_taxonomy VALUES
  (5, 5, 'category'),
  (10, 10, 'category'),
  (20, 20, 'buchautor'),
  (30, 30, 'musiker');

INSERT INTO wp_term_relationships VALUES (5, 5), (6, 10), (1, 20), (3, 30);
