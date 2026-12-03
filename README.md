# AutoMate AI

AutoMate AI is a full-stack workspace for building and chatting with AI agents. Agents answer questions, search recent news, and work with connected accounts. Sending email, creating calendar events, and publishing to Instagram require explicit approval in the chat.

**Deployment status:** Planned for Render. The React frontend will run as a Render Static Site and the Express API as a Render Web Service.

## Features

- **Agent workspace.** Create and manage agents with custom instructions, model selection, and temperature settings.
- **Chat and conversation state.** Use standard chat or a custom agent. LangGraph stores conversation checkpoints in MongoDB, including paused actions awaiting approval.
- **Live news search.** Configured agents use Tavily to retrieve recent coverage and cite sources.
- **Google Workspace.** Connect Gmail to search, read, and send messages, and Google Calendar to list or create events.
- **Instagram and images.** Analyze uploaded images with Gemini and review proposed Instagram posts before publishing.
- **Accounts and credits.** Google sign-in uses Firebase Authentication. Razorpay handles credit purchases, and the server checks the balance before running paid actions.

## Architecture

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Frontend | React, Vite, React Router, Redux Toolkit, Tailwind CSS | UI, route protection, session hydration, chat and approval cards |
| API | Node.js, Express, Axios, Firebase Admin | Application sessions, protected routes, integrations, credit accounting |
| Agent runtime | LangGraph, LangChain, Groq, Tavily | Model requests, search, tool routing, and approval checkpoints |
| Tool server | Model Context Protocol over stdio | Gmail, Google Calendar, Instagram, time, and image analysis |
| Storage and providers | MongoDB and Mongoose, Cloudinary, Razorpay | Users, agents, integration tokens, checkpoints, uploads, and payments |

The browser exchanges its Firebase ID token for an application session. The API verifies the Firebase token and issues an HttpOnly JWT cookie. On refresh, the frontend calls `GET /api/auth/me` before rendering protected routes. Connecting Gmail or Calendar is a separate Google OAuth flow. Those integration tokens are encrypted before being stored in MongoDB.

```text
backend/
  config/         Database, Firebase, OAuth, payment and cookie configuration
  controllers/    Authentication, chat, agents, integrations and payments
  mcp/            MCP server and client adapter
  middleware/     JWT cookie authentication
  models/         Mongoose schemas
  routes/         Express routers
  services/       Standard and custom agent graphs
  utils/          Credit accounting and token encryption
frontend/
  src/
    components/   Login form and shared UI
    features/     API client functions
    hooks/        Session hydration
    pages/        Chat, agents, integrations and pricing
    redux/        Authentication state
```

## Local setup

Use Node.js 24, npm, and a MongoDB database reachable from your development machine. Enable Google sign-in in Firebase. The Firebase web configuration in `frontend/src/firebase.js` points to the project's Firebase instance. If you use your own instance, update that configuration and use a service account from the same Firebase project.

```sh
git clone https://github.com/Hrushithar/AI-Automation-Platform.git
cd AI-Automation-Platform
npm --prefix backend ci
npm --prefix frontend ci
```

Create `backend/.env` and configure the values below. Generate independent random values for `JWT_SECRET` and `AUTOMATE_MCP_SECRET`. `ENCRYPTION_KEY` must be exactly 64 hexadecimal characters. Keep it stable after connecting integrations because it is used to decrypt stored tokens.

| Backend variable | Purpose |
| --- | --- |
| `PORT` | Use `8000` locally to match the frontend |
| `CLIENT_URL` | Exact frontend origin, usually `http://localhost:5173`. `FRONTEND_URL` is supported as a fallback |
| `MONGODB_URI` | MongoDB connection string with the intended database name |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Firebase Admin service account JSON. Alternatively, set `GOOGLE_APPLICATION_CREDENTIALS` to a credential file path or use an ignored `backend/serviceAccountKey.json` locally |
| `JWT_SECRET`, `AUTOMATE_MCP_SECRET` | Separate secrets for browser sessions and internal tool calls |
| `GROQ_API_KEY` | Groq key for standard chat and custom agents |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Payment credentials required by the current API startup. Use test credentials locally |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | Google web OAuth client for Gmail and Calendar |
| `ENCRYPTION_KEY` | Encryption key for integration tokens |
| `TAVILY_API_KEY` | Enables live news search in custom agents |
| `GOOGLE_API_KEY`, `GEMINI_VISION_MODEL` | Gemini image analysis key and optional model override |
| `INSTAGRAM_APP_ID`, `INSTAGRAM_APP_SECRET`, `INSTAGRAM_CONFIG_ID`, `INSTAGRAM_REDIRECT_URI` | Meta OAuth configuration for Instagram |
| `INSTAGRAM_GRAPH_VERSION` | Optional Meta Graph API version override |
| `NODE_ENV`, `COOKIE_SAME_SITE` | Use `NODE_ENV=production` on Render. For HTTPS frontend and API under the same site, set `COOKIE_SAME_SITE=lax` |

Create `frontend/.env`:

```dotenv
VITE_SERVER_URL=http://localhost:8000
VITE_FIREBASE_API_KEY=your_firebase_web_api_key
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
```

Cloudinary values are needed for image uploads. Vite exposes `VITE_*` values in the browser bundle. Keep private keys, OAuth client secrets, database credentials, and provider secrets on the backend.

Run these commands in separate terminals from the repository root:

```sh
npm --prefix backend run dev
npm --prefix frontend run dev
```

Open [http://localhost:5173](http://localhost:5173). To use Gmail or Calendar, enable the relevant Google APIs and register `http://localhost:8000/api/integrations/google/callback` as an **Authorized redirect URI** on the web OAuth client. Then open **Integrations** in AutoMate AI and complete consent for the service you want. For Instagram, configure the Meta app and register `http://localhost:8000/api/integrations/instagram/callback`.

## API overview

| Route group | Endpoints |
| --- | --- |
| Authentication | `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout` |
| Agents | `GET /api/agents`, `POST /api/agents`, `GET/PUT/DELETE /api/agents/:id` |
| Chat | `POST /api/chat`, `POST /api/agent-chat`, `POST /api/agent-chat/approve-email` |
| Integrations | `GET /api/integrations`, Google and Instagram connect, callback, and disconnect routes |
| Credits | `POST /api/payment/create`, `POST /api/payment/verify` |

The approval endpoint resumes the same conversation that produced the approval card. Its existing path also handles calendar and Instagram decisions. A pending approval returns HTTP `202`; an insufficient balance returns HTTP `402`.

## Planned Render deployment

Connect this GitHub repository to Render and use the `main` branch for both services.

| Setting | Backend Web Service | Frontend Static Site |
| --- | --- | --- |
| Root directory | `backend` | `frontend` |
| Build command | `npm ci` | `npm ci && npm run build` |
| Start command | `node index.js` | — |
| Publish directory | — | `dist` |

1. Set the backend environment variables in Render. Set `NODE_ENV=production`, configure Node.js 24, and let Render provide `PORT`. Store the Firebase service account in Render as a secret.
2. Set the frontend's `VITE_SERVER_URL` to the public HTTPS backend URL. Set the backend's `CLIENT_URL` to the public frontend origin. Vite reads its environment variables at build time, so redeploy the frontend after changing them.
3. Add a frontend rewrite from `/*` to `/index.html` so refreshing a React Router page loads the app.
4. Add the frontend hostname to Firebase Authentication's authorized domains. Set `GOOGLE_REDIRECT_URI` to `https://<backend-host>/api/integrations/google/callback` and register that exact URL on the Google OAuth client. Update the Instagram redirect similarly if enabled.
5. For reliable cookie sessions, use HTTPS custom domains under the same parent domain, such as `app.example.com` and `api.example.com`, with `COOKIE_SAME_SITE=lax`. If you deploy across different sites, browser third-party cookie settings can prevent sessions from persisting.

See [Render Web Services](https://render.com/docs/web-services), [Render Static Sites](https://render.com/docs/static-sites), and [Render's React routing rewrite example](https://render.com/docs/deploy-create-react-app).

## Checks and troubleshooting

```sh
npm --prefix frontend run build
npm --prefix frontend run lint
```

- **Sign-in loops or disappears on refresh.** Check that the frontend and backend URLs match the deployed origins and that the browser sends the session cookie with `/api/auth/me`.
- **Google reports `redirect_uri_mismatch`.** Compare the configured callback with the OAuth client's authorized redirect URI, including scheme, hostname, port, and path.
- **Gmail is disconnected.** Finish the Google authorization flow from **Integrations** and confirm the Gmail card shows **Connected** before approving a draft.
- **Chat requires credits.** Check the balance in the profile menu and use **Pricing** to add credits.
- **News search is unavailable.** Check that `TAVILY_API_KEY` is set on the backend and the selected agent is active.

Keep local `.env` files and service account JSON outside version control. Rotate any credential that has been committed or shared.
