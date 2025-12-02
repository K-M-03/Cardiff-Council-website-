CREATE TABLE IF NOT EXISTS accessLevel (
level INTEGER PRIMARY KEY NOT NULL,
description TEXT -- optional
);
INSERT INTO accessLevel
(level, description)
VALUES
(1,"Students"),
(2,"Teachers"),
(3,"Admin");
