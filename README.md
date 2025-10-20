# AI Photo Enhancement Suite - Powered by Gemini

A comprehensive AI-powered photo enhancement application that can restore, colorize, enhance, and transform your photos using Google's Gemini 2.5 Flash Image (aka "Nano Banana") technology.

[![Face Photo Restorer](./public/screenshot.png)](https://restorephotos.io/)

## Features

This application offers multiple AI-powered image enhancement operations:

- **Restore Old/Damaged Photos** - Repair tears, scratches, and damage; restore faded areas
- **Colorize Black & White** - Add natural, historically accurate colors to B&W photos
- **Enhance Quality & Clarity** - Increase sharpness, improve contrast, and boost overall quality
- **Remove Scratches & Defects** - Clean up spots, stains, tears, and imperfections
- **Remove Background** - Extract subjects from backgrounds or replace them
- **Custom Edits** - Describe any transformation you want with natural language

## How it works

This application uses Google's **Gemini 2.5 Flash Image** API (also known as "Nano Banana"), which provides:

- Advanced image-to-image transformations
- Natural language-based image editing
- High-quality photo restoration and enhancement
- Multi-modal AI understanding for complex edits

The app is built with Next.js, featuring:
- Image upload handling via Upload.io
- Real-time AI processing with Gemini API
- Before/after comparison sliders
- Rate limiting with Upstash Redis
- Authentication via Google OAuth

## Running Locally

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/ai-photo-restorer1.git
cd ai-photo-restorer1
```

### 2. Get a Google AI API key for Gemini

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key

### 3. Set up environment variables

Create a `.env` file in the root directory:

```bash
cp .example.env .env
```

Then edit `.env` and add your API keys:

```env
# Required: Google AI API Key for Gemini
GOOGLE_AI_API_KEY=your_gemini_api_key_here

# Optional: Upload.io for file uploads (or use "free" tier)
NEXT_PUBLIC_UPLOAD_API_KEY=your_upload_io_key_here

# Optional: For rate limiting (5 images/day per user)
UPSTASH_REDIS_REST_URL=your_redis_url
UPSTASH_REDIS_REST_TOKEN=your_redis_token

# Optional: For Google OAuth authentication
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
DATABASE_URL=your_database_url
SHADOW_DATABASE_URL=your_shadow_database_url
```

**Note:**
- **GOOGLE_AI_API_KEY** is required for the app to work
- Rate limiting and auth are optional but recommended for production
- You can run without auth for local testing

### 4. Install dependencies

```bash
npm install
```

### 5. Run the development server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

## Tech Stack

This application is powered by:

- **[Google Gemini 2.5 Flash Image](https://ai.google.dev/)** - AI image generation and editing ("Nano Banana")
- **[Next.js](https://nextjs.org/)** - React framework for production
- **[Upload.io](https://upload.io)** - File upload and storage
- **[Vercel](https://vercel.com)** - Hosting and serverless functions
- **[NextAuth.js](https://authjs.dev/)** - Authentication
- **[Prisma](https://www.prisma.io/)** + **[Neon](https://neon.tech/)** - Database ORM and PostgreSQL
- **[Upstash Redis](https://upstash.com/)** - Rate limiting
- **[TensorFlow.js](https://www.tensorflow.org/js)** + **[NSFWJS](https://nsfwjs.com/)** - Content moderation
- **[Tailwind CSS](https://tailwindcss.com/)** - Styling

## Cost Comparison

**Gemini 2.5 Flash Image:**
- ~$0.039 per image (1,290 tokens at $30/1M output tokens)
- Faster processing (no polling required)
- More capabilities (6 different operations + custom edits)

**Previous GFPGAN (Replicate):**
- Variable pricing, often higher
- Single operation (restore only)
- Polling-based, slower response times

## API Usage

The main API endpoint is `/api/generate`:

```typescript
POST /api/generate
{
  "imageUrl": "https://...",
  "operation": "restore" | "colorize" | "enhance" | "remove-defects" | "remove-background" | "custom",
  "customPrompt": "optional custom instruction"
}
```

## Deployment

Deploy to Vercel:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

Make sure to add all required environment variables in your Vercel project settings.

## License

MIT
