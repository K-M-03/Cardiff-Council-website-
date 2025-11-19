CREATE TABLE IF NOT EXISTS userMessage (
UserID INTEGER,
message TEXT NOT NULL,
timestamp datetime CURRENT_TIMESTAMP,--store date and time of entry
FOREIGN KEY (UserID) REFERENCES users(UserID) --links to user table 
); 