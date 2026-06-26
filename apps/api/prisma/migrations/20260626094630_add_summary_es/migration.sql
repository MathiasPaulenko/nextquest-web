/*
  Warnings:

  - You are about to drop the column `duration100Hours` on the `Game` table. All the data in the column will be lost.
  - You are about to drop the column `durationExtraHours` on the `Game` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Game" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "externalSource" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "releaseYear" INTEGER,
    "coverUrl" TEXT,
    "summary" TEXT,
    "summaryEs" TEXT,
    "durationMainHours" REAL,
    "aggregatedRating" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Game" ("aggregatedRating", "coverUrl", "createdAt", "durationMainHours", "externalId", "externalSource", "id", "releaseYear", "slug", "summary", "title", "updatedAt") SELECT "aggregatedRating", "coverUrl", "createdAt", "durationMainHours", "externalId", "externalSource", "id", "releaseYear", "slug", "summary", "title", "updatedAt" FROM "Game";
DROP TABLE "Game";
ALTER TABLE "new_Game" RENAME TO "Game";
CREATE UNIQUE INDEX "Game_slug_key" ON "Game"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
