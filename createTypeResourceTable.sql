CREATE TABLE IF NOT EXISTS typeResource (
resource TEXT PRIMARY KEY,
accessLevel INTEGER,
FOREIGN KEY (accessLevel) REFERENCES accessLevel(level)
);