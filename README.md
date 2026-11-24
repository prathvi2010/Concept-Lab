# React + Vite

## ConceptLab account setup

1. Copy `.env.example` to `.env.local`. Fill in the project URL and browser publishable key from your Supabase project's Connect dialog.
2. Enable the Email provider in Supabase Authentication. Set the Site URL to your deployed app. Add the app's email confirmation URL to the redirect allow list, including `http://localhost:5173/?account=` for local development and the corresponding URL for your deployment.
3. Run `npm install` and `npm run dev`. Open **Sign in** in ConceptLab to register or sign in. With email confirmation enabled, follow the link sent by Supabase to finish registration.

The labs are available to visitors and signed-in users.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
