# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
# CryptoPulse

CryptoPulse is a frontend-only cryptocurrency market intelligence and paper-trading dashboard built with React, Vite, Recharts and CoinGecko public market data.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Production build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

1. Push this project to GitHub.
2. Import the repository in Vercel.
3. Vercel will detect Vite automatically. The included `vercel.json` sets the build command and SPA route rewrites.
4. Deploy with the default settings.

To deploy from the command line:

```bash
vercel
vercel --prod
```

No API key is required for the public CoinGecko endpoints used by the application. If a future API key is added, configure it in Vercel Project Settings under Environment Variables and access it through `import.meta.env`. Frontend environment variables remain visible to users.
