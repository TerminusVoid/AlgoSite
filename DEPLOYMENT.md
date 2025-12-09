# 🚀 Deployment Guide

## Deploy to Vercel (Recommended)

Vercel is the company behind Next.js and offers the best hosting experience.

### Method 1: Using Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel
```

Follow the prompts:
- Set up and deploy? **Y**
- Which scope? Select your account
- Link to existing project? **N**
- Project name? **banking-system** (or your choice)
- Directory? **./** (press Enter)
- Want to override settings? **N**

Your app will be deployed and you'll get a URL like: `https://banking-system-xyz.vercel.app`

### Method 2: Using Vercel Dashboard

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click **"New Project"**
4. Import your GitHub repository
5. Click **"Deploy"**

Done! Vercel automatically detects Next.js and configures everything.

---

## Deploy to Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build the project
npm run build

# Deploy
netlify deploy --prod
```

**Important:** Add a `netlify.toml` file:

```toml
[build]
  command = "npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"
```

---

## Deploy to GitHub Pages

Not recommended for Next.js apps with server features. Use Vercel or Netlify instead.

---

## Environment Variables

If you add any environment variables later:

1. Create `.env.local`:
```env
NEXT_PUBLIC_API_URL=https://api.example.com
```

2. Add to Vercel:
   - Go to Project Settings
   - Environment Variables
   - Add your variables

---

## Custom Domain

### On Vercel:
1. Go to Project Settings
2. Domains
3. Add your domain
4. Update DNS records as instructed

### On Netlify:
1. Domain Settings
2. Add custom domain
3. Follow DNS instructions

---

## Performance Tips

### Enable Analytics
```bash
# Vercel Analytics
npm install @vercel/analytics

# Add to layout.tsx:
import { Analytics } from '@vercel/analytics/react'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
```

### Enable Image Optimization
Already configured in Next.js!

### Add PWA Support (Optional)
```bash
npm install next-pwa
```

---

## Monitoring

### Vercel Monitoring
- Automatic performance monitoring
- Error tracking
- Real User Monitoring (RUM)

### Alternative: Sentry
```bash
npm install @sentry/nextjs

# Run setup
npx @sentry/wizard -i nextjs
```

---

## Production Checklist

- [ ] Test all features in production build (`npm run build && npm start`)
- [ ] Check mobile responsiveness
- [ ] Test on different browsers (Chrome, Firefox, Safari, Edge)
- [ ] Verify all validations work
- [ ] Check error handling
- [ ] Test localStorage persistence
- [ ] Review security (no sensitive data exposed)
- [ ] Check loading speeds
- [ ] Test with slow 3G network
- [ ] Verify all links work
- [ ] Check console for errors

---

## Backup & Recovery

### Export Data
Add this feature to download all banking data:

```typescript
function exportData() {
  const bank = getBankingSystem();
  const data = bank.serialize();
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `banking-data-${Date.now()}.json`;
  a.click();
}
```

### Import Data
```typescript
function importData(file: File) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const data = e.target?.result as string;
    const bank = getBankingSystem();
    bank.restore(data);
  };
  reader.readAsText(file);
}
```

---

**Your banking system is ready for production! 🎉**

