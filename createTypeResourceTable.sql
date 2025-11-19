CREATE TABLE IF NOT EXISTS typeResource (
resource TEXT PRIMARY KEY,
accessLevel INTEGER,
FOREIGN KEY (accessLevel) REFERENCES accessLevel(level)
);
INSERT INTO typeResource 
(resource, accessLevel)
VALUES --default
("Meeting", 1),
("Training",2),
("LessonPlan",2),
("Workshop",1),
("Advice", 1),
("Powerpoint", 2),
("Media",1),
("Handouts",1);
