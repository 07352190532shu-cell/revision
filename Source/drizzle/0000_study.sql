CREATE TABLE study_records (owner TEXT PRIMARY KEY, revision INTEGER NOT NULL, payload TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE study_inbox (owner TEXT NOT NULL, receipt TEXT NOT NULL, submitted INTEGER NOT NULL, packet TEXT, PRIMARY KEY(owner,receipt));
