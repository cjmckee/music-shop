-- id is a hash of the recovery code, so nobody can read the codes here. data is the save as the game wrote it.
CREATE TABLE saves (id TEXT PRIMARY KEY, rev INTEGER NOT NULL, at INTEGER NOT NULL, device TEXT NOT NULL, data TEXT NOT NULL) WITHOUT ROWID;
-- What was there before. kept is 1 for a shop that was replaced by another one, and 0 for the copy of a day.
CREATE TABLE older (id TEXT NOT NULL, rev INTEGER NOT NULL, at INTEGER NOT NULL, kept INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY (id, rev)) WITHOUT ROWID;
