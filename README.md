# React + Vite

## ConceptLab account setup

1. Copy `.env.example` to `.env.local`. Fill in the project URL and browser publishable key from your Supabase project's Connect dialog.
2. Enable the Email provider in Supabase Authentication. Set the Site URL to your deployed app. Add the app's email confirmation URL to the redirect allow list, including `http://localhost:5173/?account=` for local development and the corresponding URL for your deployment.
3. Run `npm install` and `npm run dev`. Open **Sign in** in ConceptLab to register or sign in. With email confirmation enabled, follow the link sent by Supabase to finish registration.

### Google sign-in

1. Create a Web application OAuth client in Google Cloud and configure its consent screen.
2. In Supabase Authentication, open the Google provider, copy its callback URL, and add it to the Google client's **Authorized redirect URIs**.
3. Enable the Google provider in Supabase and enter the Google client ID and secret there. In Supabase's **URL Configuration**, allow `http://localhost:5173/?account=` for local development and the matching `/?account=` URL on your deployed app. For a different local port, allow its exact URL as well.

Follow the [Supabase Google sign-in guide](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) for the full provider setup.

Visitors can browse the catalog. Opening any lab, including through a direct link, requires a verified Supabase sign-in. The account page shows the student profile and sign-in methods. This is an application-level gate for the static site.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Cloud tutor

The signed-in lab pages offer **AI tutor & practice tests**. The tutor uses the lab’s class and topic to explain questions and generate three multiple-choice questions with feedback. Cloudflare Workers AI receives question text and performs safety checks. The browser provides dictation and read-aloud where supported and may send microphone audio to its speech service.

- Deploy the Vite project with its root `api/study.js` Vercel Function. Keep `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, and `CLOUDFLARE_AI_MODEL` in Vercel’s server environment. For local inference, use the ignored `.env.local` file. The token needs permission to run Workers AI models for the account.
- The API verifies the student’s Supabase session. Apply `supabase/study-quota.sql` to any new Supabase environment before enabling the tutor there. The database reserves each attempt before inference. Limits are one attempt per 10 seconds, eight attempts per account per UTC day, and 100 attempts across ConceptLab per UTC day. Provider limits are separate.
- The API reads `CLOUDFLARE_AI_MODEL`. The deprecated `@cf/qwen/qwen3-30b-a3b-fp8` setting uses the documented Chat Completions model `@cf/openai/gpt-oss-20b`. Set the environment variable directly to the replacement to make the production setting match the model used.
