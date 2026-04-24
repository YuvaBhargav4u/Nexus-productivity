-- CreateTable
CREATE TABLE "Goal" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "targetValue" REAL,
    "currentValue" REAL DEFAULT 0,
    "deadline" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE'
);

-- CreateTable
CREATE TABLE "TimeLog" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "taskId" INTEGER,
    "description" TEXT NOT NULL,
    "startTime" DATETIME NOT NULL,
    "endTime" DATETIME,
    "duration" INTEGER
);

-- CreateTable
CREATE TABLE "JournalEntry" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "date" DATETIME NOT NULL,
    "content" TEXT NOT NULL,
    "mood" TEXT
);

-- CreateTable
CREATE TABLE "AnalyticsData" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "financialScore" REAL NOT NULL,
    "productivityScore" REAL NOT NULL,
    "habitConsistencyScore" REAL NOT NULL,
    "dateComputed" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
