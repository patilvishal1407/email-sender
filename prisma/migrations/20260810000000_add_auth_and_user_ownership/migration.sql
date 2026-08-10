CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'USER');
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'DISABLED');

ALTER TABLE "User" ADD COLUMN "passwordHash" TEXT;
ALTER TABLE "User" ADD COLUMN "role" "UserRole" NOT NULL DEFAULT 'USER';
ALTER TABLE "User" ADD COLUMN "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE';

INSERT INTO "User" ("id", "name", "email", "passwordHash", "role", "status", "createdAt", "updatedAt")
VALUES (
  'vishal-admin',
  'Vishal Patil',
  'patilvishalvenkatrao@gmail.com',
  'temporary-password-run-seed',
  'ADMIN',
  'ACTIVE',
  NOW(),
  NOW()
)
ON CONFLICT ("email") DO UPDATE SET
  "name" = EXCLUDED."name",
  "role" = 'ADMIN',
  "status" = 'ACTIVE',
  "passwordHash" = COALESCE("User"."passwordHash", EXCLUDED."passwordHash"),
  "updatedAt" = NOW();

UPDATE "User"
SET "passwordHash" = 'temporary-password-run-seed'
WHERE "passwordHash" IS NULL;

ALTER TABLE "Resume" ADD COLUMN "userId" TEXT;
ALTER TABLE "EmailTemplate" ADD COLUMN "userId" TEXT;
ALTER TABLE "Application" ADD COLUMN "userId" TEXT;
ALTER TABLE "Settings" ADD COLUMN "userId" TEXT;
ALTER TABLE "Settings" ADD COLUMN "smtpHost" TEXT;
ALTER TABLE "Settings" ADD COLUMN "smtpPort" INTEGER;
ALTER TABLE "Settings" ADD COLUMN "smtpUser" TEXT;
ALTER TABLE "Settings" ADD COLUMN "smtpPassword" TEXT;

UPDATE "Resume" SET "userId" = (SELECT "id" FROM "User" WHERE "email" = 'patilvishalvenkatrao@gmail.com' LIMIT 1);
UPDATE "EmailTemplate" SET "userId" = (SELECT "id" FROM "User" WHERE "email" = 'patilvishalvenkatrao@gmail.com' LIMIT 1);
UPDATE "Application" SET "userId" = (SELECT "id" FROM "User" WHERE "email" = 'patilvishalvenkatrao@gmail.com' LIMIT 1);
UPDATE "Settings" SET "userId" = (SELECT "id" FROM "User" WHERE "email" = 'patilvishalvenkatrao@gmail.com' LIMIT 1);

ALTER TABLE "User" ALTER COLUMN "passwordHash" SET NOT NULL;
ALTER TABLE "Resume" ALTER COLUMN "userId" SET NOT NULL;
ALTER TABLE "EmailTemplate" ALTER COLUMN "userId" SET NOT NULL;
ALTER TABLE "Application" ALTER COLUMN "userId" SET NOT NULL;
ALTER TABLE "Settings" ALTER COLUMN "userId" SET NOT NULL;

CREATE UNIQUE INDEX "Settings_userId_key" ON "Settings"("userId");
CREATE INDEX "Resume_userId_idx" ON "Resume"("userId");
CREATE INDEX "EmailTemplate_userId_idx" ON "EmailTemplate"("userId");
CREATE INDEX "Application_userId_idx" ON "Application"("userId");

ALTER TABLE "Resume" ADD CONSTRAINT "Resume_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "EmailTemplate" ADD CONSTRAINT "EmailTemplate_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Application" ADD CONSTRAINT "Application_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Settings" ADD CONSTRAINT "Settings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
