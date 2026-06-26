/*
  Warnings:

  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UserSettings` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the column `userId` on the `LibraryEntry` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "User_email_key";

-- DropIndex
DROP INDEX "UserSettings_userId_key";

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "User";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "UserSettings";
PRAGMA foreign_keys=on;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_LibraryEntry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "gameId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'BACKLOG',
    "userRating" INTEGER,
    "hoursPlayed" REAL,
    "hoursTotal" REAL,
    "playingDevice" TEXT,
    "steamDeck" TEXT,
    "priority" INTEGER NOT NULL DEFAULT 3,
    "addedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startedAt" DATETIME,
    "completedAt" DATETIME,
    "notes" TEXT,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "LibraryEntry_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_LibraryEntry" ("addedAt", "completedAt", "gameId", "hoursPlayed", "hoursTotal", "id", "notes", "playingDevice", "priority", "startedAt", "status", "steamDeck", "updatedAt", "userRating") SELECT "addedAt", "completedAt", "gameId", "hoursPlayed", "hoursTotal", "id", "notes", "playingDevice", "priority", "startedAt", "status", "steamDeck", "updatedAt", "userRating" FROM "LibraryEntry";
DROP TABLE "LibraryEntry";
ALTER TABLE "new_LibraryEntry" RENAME TO "LibraryEntry";
CREATE UNIQUE INDEX "LibraryEntry_gameId_key" ON "LibraryEntry"("gameId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
