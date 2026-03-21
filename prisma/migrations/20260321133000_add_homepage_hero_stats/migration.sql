-- AlterTable
ALTER TABLE "site_settings"
  ADD COLUMN "projectsBuiltValue" TEXT,
  ADD COLUMN "yearsExperienceValue" TEXT,
  ADD COLUMN "clientFocusValue" TEXT;

-- Seed sensible defaults for existing singleton row
UPDATE "site_settings"
SET
  "projectsBuiltValue" = COALESCE("projectsBuiltValue", '10+'),
  "yearsExperienceValue" = COALESCE("yearsExperienceValue", '3+'),
  "clientFocusValue" = COALESCE("clientFocusValue", '100%')
WHERE "id" = 'main';
