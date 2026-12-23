CREATE TABLE IF NOT EXISTS films (
    id uuid PRIMARY KEY,
    rating double precision NOT NULL,
    director text NOT NULL,
    tags text NOT NULL DEFAULT '',
    title text NOT NULL,
    about text NOT NULL,
    description text NOT NULL,
    image text NOT NULL,
    cover text NOT NULL
);

CREATE TABLE IF NOT EXISTS schedules (
    id uuid PRIMARY KEY,
    "filmId" uuid NOT NULL REFERENCES films(id) ON DELETE CASCADE,
    daytime text NOT NULL,
    hall integer NOT NULL,
    rows integer NOT NULL,
    seats integer NOT NULL,
    price double precision NOT NULL,
    taken text NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS schedules_film_id_idx ON schedules ("filmId");
