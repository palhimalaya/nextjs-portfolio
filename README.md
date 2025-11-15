# 🚀 Modern Portfolio Website

A beautiful, fully-featured portfolio website built with the latest tech stack to showcase your projects with style.

## ✨ Features

- 🎨 **Modern UI**: Built with Next.js 15, React 19, and shadcn/ui components
- 🌓 **Dark/Light Theme**: Seamless theme switching with next-themes
- 🎭 **Smooth Animations**: Powered by Framer Motion
- 📱 **Fully Responsive**: Works perfectly on all devices
- 🖼️ **Multiple Images**: Support for multiple project images via Cloudflare R2
- 🗄️ **Database**: PostgreSQL with Prisma ORM
- 🔄 **React Query**: Efficient data fetching and caching
- 📝 **Contact Form**: Let clients reach out to you
- 🔐 **Admin Panel**: Easy project management interface
- ☁️ **Cloud Storage**: Cloudflare R2 (S3-compatible) for image hosting
- ⚡ **React Compiler**: Automatic optimization enabled
- 🚀 **Turbopack**: Fast development experience

## 🛠️ Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Data Fetching**: TanStack React Query
- **Animations**: Framer Motion
- **Theme**: next-themes
- **Cloud Storage**: Cloudflare R2 (AWS SDK)
- **Icons**: Lucide React

## 📋 Prerequisites

- Node.js 18+ installed
- PostgreSQL database
- Cloudflare R2 account (or any S3-compatible storage)

## 🚀 Getting Started

### 1. Set Up Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and add your credentials:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/portfolio?schema=public"

# Cloudflare R2 Configuration
R2_ACCOUNT_ID="your-account-id"
R2_ACCESS_KEY_ID="your-access-key-id"
R2_SECRET_ACCESS_KEY="your-secret-access-key"
R2_BUCKET_NAME="your-bucket-name"
R2_PUBLIC_URL="https://your-public-url.r2.dev"
```

### 2. Set Up the Database

Run Prisma migrations to create your database tables:

```bash
npx prisma migrate dev --name init
```

Generate Prisma Client:

```bash
npx prisma generate
```

### 3. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see your portfolio!

## 📁 Project Structure

```
portfolio/
├── app/
│   ├── api/              # API routes
│   │   ├── projects/     # Project CRUD operations
│   │   ├── contact/      # Contact form submission
│   │   └── upload/       # Image upload to R2
│   ├── admin/            # Admin panel for managing projects
│   ├── projects/         # Projects showcase page
│   ├── contact/          # Contact page
│   ├── layout.tsx        # Root layout with providers
│   └── page.tsx          # Homepage
├── components/
│   ├── ui/               # shadcn/ui components
│   ├── navbar.tsx        # Navigation bar
│   ├── footer.tsx        # Footer component
│   ├── project-card.tsx  # Project card component
│   ├── project-grid.tsx  # Project grid with React Query
│   ├── theme-provider.tsx# Theme context provider
│   └── theme-toggle.tsx  # Dark/light mode toggle
├── lib/
│   ├── prisma.ts         # Prisma client instance
│   ├── r2.ts             # Cloudflare R2 utilities
│   ├── utils.ts          # Utility functions
│   └── query-client.ts   # React Query configuration
├── prisma/
│   └── schema.prisma     # Database schema
└── package.json
```

## 🔑 Setting Up Cloudflare R2

1. **Create an R2 Bucket:**
   - Go to Cloudflare Dashboard → R2
   - Click "Create bucket"
   - Note your bucket name

2. **Get API Credentials:**
   - Navigate to R2 → Manage R2 API Tokens
   - Create a new API token with read/write permissions
   - Save your Access Key ID and Secret Access Key

3. **Configure Public Access:**
   - Go to your bucket settings
   - Enable public access or set up a custom domain
   - Note your public URL

4. **Add to Environment Variables:**
   - Add all R2 credentials to your `.env` file

## 💼 Using the Admin Panel

1. Navigate to `/admin` in your browser
2. Fill out the project form with:
   - Title and description
   - Upload multiple images
   - Add technologies (comma-separated)
   - Add demo and GitHub URLs
   - Mark as featured if desired
3. Click "Create Project"
4. Manage existing projects from the right panel

## 📊 Database Management

### View Database with Prisma Studio

```bash
npx prisma studio
```

### Create New Migration

```bash
npx prisma migrate dev --name your_migration_name
```

## 🚢 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy!

---

Built with ❤️ using the latest web technologies
