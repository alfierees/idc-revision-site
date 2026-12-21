"""Builds public/sql/sakila.sqlite.gz, the database the Databases & SQL course's
Run buttons query in the browser (see src/lib/sqlrun).

Input: the course's own MySQL Sakila dump (sakila-schema.sql + sakila-data.sql,
from the course's "SQL code/sakila-db" folder). Run by hand when the dump
changes; the output is committed, so the site build doesn't need the dump.
It is gzipped (about 1.4 MB instead of 4.7 MB) and the browser unzips it:

    python3 scripts/sql/build-sakila.py "<path to sakila-db folder>"

The data rows are loaded unchanged. The schema is the same 16 tables, columns
and keys, translated to SQLite:
- text columns use COLLATE NOCASE, so `=`, ORDER BY, GROUP BY and DISTINCT
  ignore case the way MySQL's default collation does (the lectures write
  WHERE first_name = 'Tom' against names stored as 'TOM');
- single-column AUTO_INCREMENT keys become INTEGER PRIMARY KEY, so INSERTs
  without an id get the next one, as in MySQL;
- ENUM/SET become TEXT, YEAR becomes INTEGER, DECIMAL stays numeric;
- address.location (a GEOMETRY column no lecture uses) is left out;
- the views, triggers and stored procedures (MySQL-only syntax) are left out;
  film_text is filled from film, as the dump's trigger would.
"""

import gzip
import re
import sqlite3
import tempfile
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / "public" / "sql" / "sakila.sqlite.gz"

T = "TEXT COLLATE NOCASE"
SCHEMA = f"""
CREATE TABLE actor (
  actor_id INTEGER PRIMARY KEY,
  first_name {T} NOT NULL,
  last_name {T} NOT NULL,
  last_update {T} NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_actor_last_name ON actor (last_name);

CREATE TABLE country (
  country_id INTEGER PRIMARY KEY,
  country {T} NOT NULL,
  last_update {T} NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE city (
  city_id INTEGER PRIMARY KEY,
  city {T} NOT NULL,
  country_id INTEGER NOT NULL REFERENCES country (country_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  last_update {T} NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_fk_country_id ON city (country_id);

CREATE TABLE address (
  address_id INTEGER PRIMARY KEY,
  address {T} NOT NULL,
  address2 {T} DEFAULT NULL,
  district {T} NOT NULL,
  city_id INTEGER NOT NULL REFERENCES city (city_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  postal_code {T} DEFAULT NULL,
  phone {T} NOT NULL,
  last_update {T} NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_fk_city_id ON address (city_id);

CREATE TABLE category (
  category_id INTEGER PRIMARY KEY,
  name {T} NOT NULL,
  last_update {T} NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE language (
  language_id INTEGER PRIMARY KEY,
  name {T} NOT NULL,
  last_update {T} NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE staff (
  staff_id INTEGER PRIMARY KEY,
  first_name {T} NOT NULL,
  last_name {T} NOT NULL,
  address_id INTEGER NOT NULL REFERENCES address (address_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  picture BLOB DEFAULT NULL,
  email {T} DEFAULT NULL,
  store_id INTEGER NOT NULL REFERENCES store (store_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  active INTEGER NOT NULL DEFAULT 1,
  username {T} NOT NULL,
  password TEXT DEFAULT NULL,
  last_update {T} NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_fk_staff_store_id ON staff (store_id);
CREATE INDEX idx_fk_staff_address_id ON staff (address_id);

CREATE TABLE store (
  store_id INTEGER PRIMARY KEY,
  manager_staff_id INTEGER NOT NULL UNIQUE REFERENCES staff (staff_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  address_id INTEGER NOT NULL REFERENCES address (address_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  last_update {T} NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_fk_store_address_id ON store (address_id);

CREATE TABLE customer (
  customer_id INTEGER PRIMARY KEY,
  store_id INTEGER NOT NULL REFERENCES store (store_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  first_name {T} NOT NULL,
  last_name {T} NOT NULL,
  email {T} DEFAULT NULL,
  address_id INTEGER NOT NULL REFERENCES address (address_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  active INTEGER NOT NULL DEFAULT 1,
  create_date {T} NOT NULL,
  last_update {T} DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_fk_customer_store_id ON customer (store_id);
CREATE INDEX idx_fk_customer_address_id ON customer (address_id);
CREATE INDEX idx_last_name ON customer (last_name);

CREATE TABLE film (
  film_id INTEGER PRIMARY KEY,
  title {T} NOT NULL,
  description {T} DEFAULT NULL,
  release_year INTEGER DEFAULT NULL,
  language_id INTEGER NOT NULL REFERENCES language (language_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  original_language_id INTEGER DEFAULT NULL REFERENCES language (language_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  rental_duration INTEGER NOT NULL DEFAULT 3,
  rental_rate NUMERIC NOT NULL DEFAULT 4.99,
  length INTEGER DEFAULT NULL,
  replacement_cost NUMERIC NOT NULL DEFAULT 19.99,
  rating {T} DEFAULT 'G' CHECK (rating IN ('G','PG','PG-13','R','NC-17')),
  special_features {T} DEFAULT NULL,
  last_update {T} NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_title ON film (title);
CREATE INDEX idx_fk_language_id ON film (language_id);
CREATE INDEX idx_fk_original_language_id ON film (original_language_id);

CREATE TABLE film_actor (
  actor_id INTEGER NOT NULL REFERENCES actor (actor_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  film_id INTEGER NOT NULL REFERENCES film (film_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  last_update {T} NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (actor_id, film_id)
);
CREATE INDEX idx_fk_film_actor_film_id ON film_actor (film_id);

CREATE TABLE film_category (
  film_id INTEGER NOT NULL REFERENCES film (film_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  category_id INTEGER NOT NULL REFERENCES category (category_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  last_update {T} NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (film_id, category_id)
);

CREATE TABLE film_text (
  film_id INTEGER PRIMARY KEY,
  title {T} NOT NULL,
  description {T}
);

CREATE TABLE inventory (
  inventory_id INTEGER PRIMARY KEY,
  film_id INTEGER NOT NULL REFERENCES film (film_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  store_id INTEGER NOT NULL REFERENCES store (store_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  last_update {T} NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_fk_inventory_film_id ON inventory (film_id);
CREATE INDEX idx_store_id_film_id ON inventory (store_id, film_id);

CREATE TABLE rental (
  rental_id INTEGER PRIMARY KEY,
  rental_date {T} NOT NULL,
  inventory_id INTEGER NOT NULL REFERENCES inventory (inventory_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  customer_id INTEGER NOT NULL REFERENCES customer (customer_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  return_date {T} DEFAULT NULL,
  staff_id INTEGER NOT NULL REFERENCES staff (staff_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  last_update {T} NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (rental_date, inventory_id, customer_id)
);
CREATE INDEX idx_fk_inventory_id ON rental (inventory_id);
CREATE INDEX idx_fk_rental_customer_id ON rental (customer_id);
CREATE INDEX idx_fk_rental_staff_id ON rental (staff_id);

CREATE TABLE payment (
  payment_id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customer (customer_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  staff_id INTEGER NOT NULL REFERENCES staff (staff_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  rental_id INTEGER DEFAULT NULL REFERENCES rental (rental_id) ON DELETE SET NULL ON UPDATE CASCADE,
  amount NUMERIC NOT NULL,
  payment_date {T} NOT NULL,
  last_update {T} DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_fk_payment_staff_id ON payment (staff_id);
CREATE INDEX idx_fk_payment_customer_id ON payment (customer_id);
"""

def dump_row_counts(dump: str) -> dict:
    """Rows per table in the dump (it writes one row per line)."""
    counts: dict = {}
    table = None
    for line in dump.splitlines():
        if line.startswith("INSERT INTO "):
            table = line.split()[2].strip("`")
        if table and (line.startswith("INSERT INTO ") or line.startswith("(")):
            counts[table] = counts.get(table, 0) + 1
    return counts


def insert_statements(dump: str):
    """Each INSERT statement in the data dump, made SQLite-ready."""
    for match in re.finditer(r"^INSERT INTO .*?;$", dump, re.M | re.S):
        statement = match.group(0)
        # address.location: drop the MySQL-version-gated geometry value.
        statement = re.sub(r"/\*!\d+ 0x[0-9A-F]+,\*/", "", statement)
        # staff.picture: MySQL hex literal -> SQLite blob literal.
        statement = re.sub(r",0x([0-9A-F]+),", lambda m: f",X'{m.group(1)}',", statement)
        yield statement


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    folder = Path(sys.argv[1])
    dump = (folder / "sakila-data.sql").read_text(encoding="utf8")
    database_path = Path(tempfile.mkdtemp()) / "sakila.sqlite"
    db = sqlite3.connect(database_path)
    db.executescript(SCHEMA)
    with db:
        for statement in insert_statements(dump):
            db.execute(statement)
        db.execute("INSERT INTO film_text (film_id, title, description) SELECT film_id, title, description FROM film")
    expected_rows = dump_row_counts(dump)
    expected_rows["film_text"] = expected_rows["film"]
    if len(expected_rows) != 16:
        sys.exit(f"expected 16 tables in the dump, found {sorted(expected_rows)}")
    for table, expected in expected_rows.items():
        (count,) = db.execute(f"SELECT COUNT(*) FROM {table}").fetchone()
        if count != expected:
            sys.exit(f"{table}: {count} rows, expected {expected}")
    problems = db.execute("PRAGMA foreign_key_check").fetchall()
    if problems:
        sys.exit(f"foreign key problems: {problems[:5]}")
    db.execute("VACUUM")
    db.close()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    # mtime=0 so rebuilding from the same dump gives the same bytes.
    OUT.write_bytes(gzip.compress(database_path.read_bytes(), compresslevel=9, mtime=0))
    print(f"wrote {OUT} ({OUT.stat().st_size // 1024} KB, {database_path.stat().st_size // 1024} KB unzipped)")


if __name__ == "__main__":
    main()
