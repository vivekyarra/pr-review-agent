# PR Review Agent

AI-powered reviews for public GitHub pull requests. Paste a PR URL and get a structured review covering security, performance, maintainability, test coverage, and merge readiness.

## UI

### Landing page

![PR Review Agent landing page](docs/screenshots/landing-page.png)

### Review result

![PR Review Agent review result](docs/screenshots/review-result.png)

## Quick Start

### Backend

```bash
cd backend
pip install -r requirements.txt
copy .env.example .env
# set GROQ_API_KEY and optional GITHUB_TOKEN
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://127.0.0.1:5173` and submit a public GitHub PR URL.

## Environment Variables

The backend reads its configuration from `backend/.env`.

```env
GROQ_API_KEY=your_groq_api_key
GITHUB_TOKEN=your_github_token
```

- `GROQ_API_KEY` is required for AI reviews.
- `GITHUB_TOKEN` is optional, but recommended to avoid GitHub API rate limits.

## What Gets Analyzed

- Security risks such as exposed secrets, unsafe input handling, and common web vulnerabilities
- Performance problems such as repeated work, expensive loops, and request-path inefficiencies
- Architecture and maintainability concerns across code structure and separation of concerns
- Test coverage gaps, missing edge cases, and regression risk
- Actionable code-level fixes, plus an overall verdict and score breakdown

## Stack

FastAPI, React 18, Vite, Tailwind CSS, Groq API, and the GitHub REST API.

## Deploy

### Frontend

```bash
cd frontend
npm run build
```

Deploy the generated `frontend/dist` folder to any static host.

### Backend

Deploy the `backend` directory to a Python-compatible host and configure the same environment variables from `.env.example`.

## License

MIT
