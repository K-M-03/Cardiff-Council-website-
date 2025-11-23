CREATE TABLE IF NOT EXISTS typeResource (
resource TEXT PRIMARY KEY,
accessLevel INTEGER,
FOREIGN KEY (accessLevel) REFERENCES accessLevel(level)
);
INSERT INTO typeResource 
(resource, accessLevel)
VALUES --default
("Training",2),
("Lesson Plan",2),
("Workshop",1),
("Powerpoint", 2),
("Media",1),
("Handouts",1);
