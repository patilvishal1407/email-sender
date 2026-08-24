# Job Mailer

Job Mailer is a production-oriented Next.js application for sending professional job application emails with reusable templates, uploaded resumes, SMTP delivery, and searchable application history.

## Tech Stack

- Next.js 15 App Router
- TypeScript
- TailwindCSS with shadcn/ui-style local components
- React Hook Form and Zod
- Prisma ORM and PostgreSQL
- Nodemailer
- Vercel-ready deployment

## Installation

```bash
npm install
```

Create an environment file:

```bash
cp .env.example .env
```

Set:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/job_mailer?schema=public"
EMAIL="your-smtp-email@example.com"
APP_PASSWORD="your-smtp-app-password"
```

## Database Setup

Create the PostgreSQL database, then run:

```bash
npm run prisma:migrate
npm run prisma:seed
```

Useful Prisma commands:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:deploy
npm run prisma:seed
```

## Running Locally

```bash
npm run dev
```

Open `http://localhost:3000`.

## Email Setup

Nodemailer reads SMTP credentials from `EMAIL` and `APP_PASSWORD`. The current transport uses Gmail app-password authentication. Do not commit real credentials.

## Folder Structure

```text
src/
  app/                 Next.js pages and route handlers
  components/          App shell and reusable UI primitives
  features/            Feature-based modules
    applications/
    dashboard/
    emails/
    history/
    resumes/
    settings/
    templates/
  lib/                 Prisma, API helpers, request guards
  hooks/
  utils/
  types/
prisma/
  schema.prisma
  migrations/
  seed.ts
public/uploads/resumes/
```

## Deployment to Vercel

1. Provision a PostgreSQL database.
2. Add `DATABASE_URL`, `EMAIL`, and `APP_PASSWORD` to Vercel project environment variables.
3. Run `npm run prisma:deploy` during deployment or from a trusted CI step.
4. Run `npm run prisma:seed` once for default statuses and templates.
5. Deploy the Next.js app to Vercel.

Uploaded resumes are stored under `public/uploads/resumes` for local usage. For production on Vercel, move resume storage to durable object storage such as Vercel Blob, S3, or another persistent storage provider before relying on uploads across deployments.

hiiiii