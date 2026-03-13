from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
import os
import re
import json
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="PR Review Agent", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GITHUB_TOKEN = os.getenv("GITHUB_TOKEN")


class PRRequest(BaseModel):
    pr_url: str


def parse_github_pr_url(url: str):
    pattern = r"github\.com/([^/]+)/([^/]+)/pull/(\d+)"
    match = re.search(pattern, url)
    if not match:
        raise ValueError("Invalid GitHub PR URL")
    return match.group(1), match.group(2), int(match.group(3))


async def fetch_pr_data(owner: str, repo: str, pr_number: int):
    headers = {
        "Accept": "application/vnd.github.v3+json",
        "User-Agent": "PR-Review-Agent/1.0",
    }
    if GITHUB_TOKEN:
        headers["Authorization"] = f"token {GITHUB_TOKEN}"

    async with httpx.AsyncClient(timeout=30) as client:
        pr_resp = await client.get(
            f"https://api.github.com/repos/{owner}/{repo}/pulls/{pr_number}",
            headers=headers,
        )
        if pr_resp.status_code == 404:
            raise HTTPException(status_code=404, detail="PR not found. Make sure the repository is public.")
        if pr_resp.status_code == 403:
            raise HTTPException(status_code=403, detail="GitHub rate limit exceeded. Try again in a minute.")
        if pr_resp.status_code != 200:
            raise HTTPException(status_code=400, detail=f"GitHub API error: {pr_resp.status_code}")

        files_resp = await client.get(
            f"https://api.github.com/repos/{owner}/{repo}/pulls/{pr_number}/files",
            headers=headers,
        )

        comments_resp = await client.get(
            f"https://api.github.com/repos/{owner}/{repo}/pulls/{pr_number}/comments",
            headers=headers,
        )

    return pr_resp.json(), files_resp.json(), comments_resp.json()


def build_review_prompt(pr_data: dict, files_data: list, comments_data: list) -> str:
    title = pr_data.get("title", "N/A")
    body = pr_data.get("body") or "No description provided."
    base = pr_data.get("base", {}).get("ref", "main")
    head = pr_data.get("head", {}).get("ref", "feature")
    commits = pr_data.get("commits", 0)
    changed_files = pr_data.get("changed_files", 0)

    file_list = []
    diffs = ""
    for f in files_data[:30]:
        fname = f.get("filename", "")
        status = f.get("status", "")
        adds = f.get("additions", 0)
        dels = f.get("deletions", 0)
        patch = f.get("patch", "")[:5000]
        file_list.append(f"- [{status.upper()}] {fname} (+{adds}/-{dels})")
        if patch:
            diffs += f"\n\n### {fname}\n```diff\n{patch}\n```"

    existing_comments = ""
    for c in comments_data[:5]:
        existing_comments += f"\n- {c.get('user', {}).get('login', 'unknown')}: {c.get('body', '')[:200]}"

    return f"""You are a senior principal engineer at a top tech company performing a thorough, professional code review. 
Analyze every aspect of this pull request deeply and respond ONLY with valid JSON — no markdown fences, no preamble, no extra text.

## Pull Request Details
- Title: {title}
- Branches: `{head}` → `{base}`  
- Commits: {commits}
- Files Changed: {changed_files}
- Description: {body}

## Files Changed
{chr(10).join(file_list)}

## Code Diffs
{diffs}

## Existing Review Comments
{existing_comments if existing_comments else "None"}

## Output Format — respond ONLY with this exact JSON structure, no extra text:
{{
  "summary": "2-3 sentence executive summary of what this PR does and its overall quality",
  "verdict": "APPROVE",
  "score": 8,
  "score_breakdown": {{
    "correctness": 8,
    "security": 7,
    "performance": 8,
    "maintainability": 9,
    "test_coverage": 6
  }},
  "critical_issues": [
    {{
      "title": "Issue title",
      "description": "Detailed description of the problem",
      "file": "path/to/file.js",
      "line": "approximate line number or range",
      "fix": "Specific code-level fix suggestion"
    }}
  ],
  "security_issues": [
    {{
      "title": "Security issue title",
      "description": "What the vulnerability is and why it matters",
      "severity": "HIGH",
      "file": "path/to/file.js",
      "fix": "How to fix it"
    }}
  ],
  "warnings": [
    {{
      "title": "Warning title",
      "description": "Description of the warning",
      "file": "path/to/file.js"
    }}
  ],
  "performance_notes": [
    {{
      "title": "Performance issue title",
      "description": "What the performance concern is",
      "impact": "HIGH|MEDIUM|LOW",
      "fix": "How to address it"
    }}
  ],
  "suggestions": [
    {{
      "title": "Suggestion title",
      "description": "What could be improved",
      "file": "path/to/file.js",
      "priority": "HIGH|MEDIUM|LOW"
    }}
  ],
  "positives": [
    "Specific positive observation about code quality, design, or implementation"
  ],
  "test_analysis": {{
    "has_tests": true,
    "coverage_assessment": "Assessment of test coverage",
    "missing_tests": ["What tests are missing"]
  }},
  "overall_feedback": "Detailed 3-4 sentence paragraph with specific, actionable next steps for the author"
}}

verdict must be exactly one of: APPROVE, REQUEST_CHANGES, or COMMENT
score must be an integer 1-10
severity must be HIGH, MEDIUM, or LOW
All arrays can be empty [] if nothing found. Be thorough and specific — generic feedback is not useful."""


@app.post("/api/review")
async def review_pr(request: PRRequest):
    try:
        owner, repo, pr_number = parse_github_pr_url(request.pr_url)
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid GitHub PR URL. Expected format: https://github.com/owner/repo/pull/123"
        )

    pr_data, files_data, comments_data = await fetch_pr_data(owner, repo, pr_number)

    if not GROQ_API_KEY:
        raise HTTPException(status_code=500, detail="GROQ_API_KEY not configured on server")

    prompt = build_review_prompt(pr_data, files_data, comments_data)

    try:
        async with httpx.AsyncClient(timeout=60) as client:
            resp = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {GROQ_API_KEY}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": "llama-3.3-70b-versatile",
                    "max_tokens": 4096,
                    "temperature": 0.2,
                    "messages": [
                        {
                            "role": "system",
                            "content": "You are a principal software engineer. You respond ONLY with valid JSON. No markdown. No explanation. Just raw JSON."
                        },
                        {"role": "user", "content": prompt}
                    ],
                },
            )
        if resp.status_code != 200:
            raise HTTPException(status_code=502, detail=f"Groq API error: {resp.text[:300]}")
        raw = resp.json()["choices"][0]["message"]["content"].strip()
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI call failed: {str(e)}")

    # Strip markdown fences if present
    raw = re.sub(r"^```(?:json)?\s*", "", raw, flags=re.MULTILINE)
    raw = re.sub(r"\s*```$", "", raw, flags=re.MULTILINE)
    # Extract first valid JSON object in case of extra text
    json_match = re.search(r"\{[\s\S]*\}", raw)
    if json_match:
        raw = json_match.group(0)
    raw = raw.strip()

    try:
        review = json.loads(raw)
    except json.JSONDecodeError:
        # Fix trailing commas and retry
        raw_fixed = re.sub(r",\s*([}\]])", r"\1", raw)
        try:
            review = json.loads(raw_fixed)
        except json.JSONDecodeError as e:
            raise HTTPException(status_code=500, detail=f"Could not parse AI response. Please try again. ({str(e)})")

    return {
        "pr": {
            "title": pr_data.get("title"),
            "url": pr_data.get("html_url"),
            "author": pr_data.get("user", {}).get("login"),
            "avatar": pr_data.get("user", {}).get("avatar_url"),
            "files_changed": pr_data.get("changed_files", len(files_data)),
            "additions": pr_data.get("additions", 0),
            "deletions": pr_data.get("deletions", 0),
            "commits": pr_data.get("commits", 0),
            "state": pr_data.get("state"),
            "created_at": pr_data.get("created_at"),
            "base": pr_data.get("base", {}).get("ref"),
            "head": pr_data.get("head", {}).get("ref"),
        },
        "review": review,
    }


@app.get("/health")
async def health():
    return {"status": "ok", "model": "llama-3.3-70b-versatile"}


@app.get("/")
async def root():
    return {"message": "PR Review Agent API — POST /api/review with {pr_url}"}