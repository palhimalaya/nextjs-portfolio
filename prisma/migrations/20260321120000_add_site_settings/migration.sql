-- CreateTable
CREATE TABLE "site_settings" (
  "id" TEXT NOT NULL DEFAULT 'main',
  "profileImage" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "site_settings_pkey" PRIMARY KEY ("id")
);

-- Ensure singleton default row exists
INSERT INTO "site_settings" ("id", "createdAt", "updatedAt")
VALUES ('main', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;
