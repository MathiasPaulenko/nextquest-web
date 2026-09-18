-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_LibraryEntry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "gameId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'BACKLOG',
    "hoursPlayed" REAL,
    "hoursTotal" REAL,
    "durationSource" TEXT,
    "playingDevice" TEXT,
    "steamDeck" TEXT,
    "isFree" BOOLEAN NOT NULL DEFAULT true,
    "priority" INTEGER NOT NULL DEFAULT 3,
    "addedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startedAt" DATETIME,
    "completedAt" DATETIME,
    "notes" TEXT,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "LibraryEntry_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_LibraryEntry" ("addedAt", "completedAt", "durationSource", "gameId", "hoursPlayed", "hoursTotal", "id", "notes", "playingDevice", "priority", "startedAt", "status", "steamDeck", "updatedAt") SELECT "addedAt", "completedAt", "durationSource", "gameId", "hoursPlayed", "hoursTotal", "id", "notes", "playingDevice", "priority", "startedAt", "status", "steamDeck", "updatedAt" FROM "LibraryEntry";
DROP TABLE "LibraryEntry";
ALTER TABLE "new_LibraryEntry" RENAME TO "LibraryEntry";
CREATE UNIQUE INDEX "LibraryEntry_gameId_key" ON "LibraryEntry"("gameId");

-- Entries owned on Steam are paid; anything else is treated as free
UPDATE "LibraryEntry" SET "isFree" = false WHERE id IN (
    SELECT "entryId" FROM "LibraryEntryStore" WHERE "storeCode" = 'STEAM'
);

PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
