# Resume Coach

Paste a job description and your experience. Get a resume written for that role, a match score, and a list of skills to close the gap.

Resume Coach is a full-stack TypeScript app. Every AI feature is built around one idea: tailor a resume to one specific job, and be honest about where it falls short.

**Live demo:** coming soon

<!-- Add 3 or 4 screenshots here: landing page, resume detail with score rings, gap analysis, improve panel -->

## What it does

| Feature | What you get |
|---|---|
| **Tailored resume** | Enter your experience once, paste a job description, and get a resume reworded around that role. Nothing is invented, only emphasized. |
| **Job match score** | A 0 to 100 score with matched and missing keywords. |
| **Gap analysis** | The skills and experience the job wants that your resume does not show. |
| **Improve this resume** | Tick the gaps you truly have, add a line on how you used each, and get a new copy that includes only what you confirmed, with a fresh match score. |
| **Resume analysis** | Scores for clarity, impact, and formatting, with strengths, weaknesses, and suggestions. |
| **Bullet point rewriter** | Turns a weak line into three stronger versions, optionally tailored to a job description. |
| **PDF export** | Download any resume as a formatted PDF. |
| **My resumes** | A dashboard with every resume, its scores, and delete. |

### A design decision worth explaining

The "Improve this resume" flow does not try to fill every gap automatically. A tool that invents Docker or AWS experience to push a score to 95% produces a resume the candidate cannot defend in an interview. Instead, the AI may only add skills and experience the user explicitly confirms, and anything left unticked stays a gap. The score then reflects what is actually true.

## Tech stack

**Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Zustand, Axios, jsPDF

**Backend:** Node.js, Express 5, TypeScript, MongoDB with Mongoose, JWT authentication, bcrypt

**AI:** Google Gemini API, behind a small provider-agnostic service layer

## Architecture

```
React (Vite)  --->  Express API  --->  MongoDB Atlas
                        |
                        +--->  aiService  --->  Gemini API
```

- **One AI gateway.** All model calls go through `aiService.ts` (`askAI` for text, `askAIForJSON` for structured output). Swapping providers means changing one file. This was done once already, moving from the Claude API to Gemini, without touching any controller or route.
- **Prompts are separate from transport.** `resumePrompts.ts` holds every prompt, so wording can change without touching API code.
- **Structured outputs.** Analysis, match score, gap analysis, and rewrites are requested as JSON and parsed, then stored on the resume document.
- **Per-user data scoping.** Every resume query filters by both the resume id and the logged-in user, so one user cannot read or delete another user's resumes.
- **Session handling.** An Axios interceptor clears an expired token and sends the user back to login.

## API

All routes except health and auth require `Authorization: Bearer <token>`.

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/signup` | Create an account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/users/me` | Current user |
| POST | `/api/resumes/generate` | Create a tailored resume |
| GET | `/api/resumes` | List my resumes |
| GET | `/api/resumes/:id` | Get one resume |
| DELETE | `/api/resumes/:id` | Delete a resume |
| POST | `/api/resumes/:id/analyze` | Clarity, impact, formatting review |
| POST | `/api/resumes/:id/match-score` | Job match score |
| POST | `/api/resumes/:id/gap-analysis` | Skill and experience gaps |
| POST | `/api/resumes/:id/improve` | New copy using confirmed gaps |
| POST | `/api/resumes/rewrite-bullet` | Rewrite one bullet point |

## Project structure

```
backend/src
  config/        database connection
  controllers/   auth and resume logic
  middleware/    JWT protection
  models/        User, Resume
  routes/        auth, users, resumes
  services/      aiService, resumePrompts
  utils/         token generation
  server.ts

frontend/src
  components/    AuthShell, ImprovePanel, PageHeader, ScoreRing, ScoreBar, Reveal, CountUp, Spinner
  hooks/         useInView
  layouts/       AppLayout
  pages/         Landing, Login, Signup, Dashboard, ResumeBuilder, ResumeDetail, BulletRewriter
  services/      api client, auth and resume calls
  store/         auth state
  types/         shared types
  utils/         PDF export, shared styles
```

## Run it locally

You need Node.js 22, a MongoDB Atlas cluster, and a Gemini API key from Google AI Studio.

```bash
git clone https://github.com/faizantanwar16/ai-resume-coach.git
cd ai-resume-coach
```

**Backend**

```bash
cd backend
npm install
```

Create `backend/.env`:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_string
GEMINI_API_KEY=your_gemini_key
CLIENT_URL=http://localhost:5173
```

```bash
npm run dev
```

**Frontend** (in a second terminal)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. To point the frontend at a different API, set `VITE_API_URL` in `frontend/.env`.

## What I learned

- Designing around an AI provider I could not rely on staying the same: model names were retired while I built this, so a thin service layer paid off immediately.
- Treating model output as untrusted input: JSON is parsed defensively, and prompts tell the model what it may not invent.
- Writing prompts as product decisions. The truthfulness rule in the improve flow is a product choice, not just a prompt tweak.
- Debugging real tooling problems: a TypeScript major version that removed an option, an overwritten file recovered from git history, and a paused database cluster.

## Known limitations

- Scores come from a language model, so treat them as guidance, not measurements.
- The PDF layout is generated from the model's text structure and is a single clean template.
- The free Gemini tier has rate limits.

## Roadmap

- Application tracker linking each job to the resume version used
- Date-aware prompts so past roles are never flagged as future-dated
- Automated tests for the API
- Deployment

## Author

Faizan Tanwar. [GitHub](https://github.com/faizantanwar16) and [LinkedIn](https://linkedin.com/in/faizan-tanwar)
