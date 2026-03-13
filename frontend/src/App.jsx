import { useState } from "react";
import {
  GitPullRequest,
  Zap,
  Shield,
  Loader2,
  Github,
  Star,
  GitCommit,
  Code2,
} from "lucide-react";
import ReviewResult from "./components/ReviewResult.jsx";

const EXAMPLE_PRS = [
  {
    url: "https://github.com/expressjs/express/pull/3390",
    label: "expressjs/express",
  },
  
  { url: "https://github.com/chalk/chalk/pull/600", label: "chalk/chalk" },
];

const LOADING_MESSAGES = [
  "Fetching PR from GitHub...",
  "Reading through the diffs...",
  "Analyzing code quality...",
  "Checking for security vulnerabilities...",
  "Reviewing performance patterns...",
  "Writing up the review...",
];

const FEATURES = [
  {
    icon: "🔐",
    title: "Security Analysis",
    desc: "Detects SQL injection, XSS, exposed secrets, insecure dependencies, and OWASP Top 10 vulnerabilities.",
  },
  {
    icon: "⚡",
    title: "Performance Notes",
    desc: "Identifies N+1 queries, O(n²) loops, unnecessary re-renders, memory leaks, and unoptimized patterns.",
  },
  {
    icon: "🏗️",
    title: "Architecture Review",
    desc: "Evaluates code structure, separation of concerns, design patterns, and long-term maintainability.",
  },
  {
    icon: "✅",
    title: "Test Coverage",
    desc: "Assesses existing tests and calls out missing unit, integration, or edge case coverage.",
  },
  {
    icon: "💡",
    title: "Actionable Fixes",
    desc: 'Every issue includes a specific, code-level fix — not just "this looks bad".',
  },
  {
    icon: "🎯",
    title: "Verdict & Score",
    desc: "APPROVE / REQUEST_CHANGES / COMMENT with a 1–10 quality score across 5 dimensions.",
  },
];

export default function App() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  async function handleReview(e) {
    e?.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) return;

    setLoading(true);
    setResult(null);
    setError(null);
    setLoadingMsg(LOADING_MESSAGES[0]);

    let msgIdx = 0;
    const interval = setInterval(() => {
      msgIdx = (msgIdx + 1) % LOADING_MESSAGES.length;
      setLoadingMsg(LOADING_MESSAGES[msgIdx]);
    }, 2800);

    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pr_url: trimmed }),
      });

      let data;
      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        data = await res.json();
      } else {
        const text = await res.text();
        throw new Error(`Server error: ${text.slice(0, 200)}`);
      }

      if (!res.ok)
        throw new Error(
          data.detail || "Something went wrong. Please try again.",
        );
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  }

  function handleReset() {
    setResult(null);
    setError(null);
    setUrl("");
  }

  return (
    <div className="min-h-screen bg-gray-950">
      {/* ── Header ── */}
      <header className="border-b border-gray-800/60 bg-gray-950/90 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-violet-600 to-violet-700 rounded-xl shadow-lg shadow-violet-900/30">
              <GitPullRequest className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-white text-base leading-none tracking-tight">
                PR Review Agent
              </h1>
              <p className="text-xs text-gray-500 mt-0.5">
                AI-powered code reviews
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-gray-500">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              AI Online
            </div>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 rounded-lg px-3 py-1.5 transition-all"
            >
              <Github className="w-3.5 h-3.5" />
              GitHub
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* ── Hero (only when no result) ── */}
        {!result && !loading && (
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-violet-950/50 border border-violet-700/30 rounded-full px-4 py-1.5 text-xs text-violet-300 mb-6 backdrop-blur">
              <Zap className="w-3 h-3" />
              Instant AI code review — any public GitHub PR
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4 tracking-tight">
              Review Pull Requests{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-cyan-400">
                like a senior engineer
              </span>
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto leading-relaxed">
              Paste any public GitHub PR. Get security vulnerabilities,
              performance issues, code quality scores, and actionable fixes —
              instantly.
            </p>

            {/* Stats row */}
            <div className="flex items-center justify-center gap-8 mt-8">
              {[
                { icon: Shield, label: "Security Checks", val: "10+" },
                { icon: Code2, label: "Code Metrics", val: "5" },
                { icon: GitCommit, label: "Files Analyzed", val: "30" },
                { icon: Star, label: "Quality Score", val: "1–10" },
              ].map(({ icon: Icon, label, val }) => (
                <div key={label} className="text-center hidden sm:block">
                  <Icon className="w-4 h-4 text-violet-400 mx-auto mb-1" />
                  <p className="text-white font-bold text-sm">{val}</p>
                  <p className="text-gray-500 text-xs">{label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Input Form ── */}
        <form onSubmit={handleReview} className="mb-8">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <GitPullRequest className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://github.com/owner/repo/pull/123"
                className="w-full pl-12 pr-4 py-4 bg-gray-900 border border-gray-700 hover:border-gray-600 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-all text-sm"
                disabled={loading}
                autoFocus
              />
            </div>
            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="px-6 py-4 bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-500 hover:to-violet-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all flex items-center gap-2 whitespace-nowrap shadow-lg shadow-violet-900/30 active:scale-95"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4" />
                  Review PR
                </>
              )}
            </button>
          </div>

          {/* Example PRs */}
          {!result && !loading && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs text-gray-600">Try example:</span>
              {EXAMPLE_PRS.map(({ url: exUrl, label }) => (
                <button
                  key={exUrl}
                  type="button"
                  onClick={() => setUrl(exUrl)}
                  className="text-xs text-violet-400 hover:text-violet-200 bg-violet-950/30 hover:bg-violet-950/60 border border-violet-800/30 hover:border-violet-600/50 rounded-lg px-2.5 py-1 transition-all"
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </form>

        {/* ── Loading ── */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-32 gap-8">
            <div className="relative">
              <div className="w-20 h-20 rounded-full border-4 border-gray-800" />
              <div className="w-20 h-20 rounded-full border-4 border-violet-500 border-t-transparent animate-spin absolute inset-0" />
              <div
                className="w-20 h-20 rounded-full border-4 border-cyan-500/30 border-b-transparent animate-spin absolute inset-0"
                style={{
                  animationDuration: "1.5s",
                  animationDirection: "reverse",
                }}
              />
            </div>
            <div className="text-center">
              <p className="text-gray-300 font-medium mb-1">{loadingMsg}</p>
              <p className="text-gray-600 text-sm">
                Analyzing every line of code...
              </p>
            </div>
          </div>
        )}

        {/* ── Error ── */}
        {error && !loading && (
          <div className="bg-red-950/20 border border-red-800/40 rounded-xl p-5 mb-6">
            <p className="font-semibold text-red-300 mb-1">⚠️ Review Failed</p>
            <p className="text-sm text-red-400">{error}</p>
            <button
              onClick={handleReset}
              className="mt-3 text-xs text-red-400 hover:text-red-300 underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* ── Results ── */}
        {result && !loading && (
          <ReviewResult data={result} onReset={handleReset} />
        )}

        {/* ── Feature Grid (only on landing) ── */}
        {!result && !loading && (
          <div className="mt-20">
            <h3 className="text-center text-sm font-semibold text-gray-500 uppercase tracking-widest mb-8">
              What gets analyzed
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {FEATURES.map(({ icon, title, desc }) => (
                <div
                  key={title}
                  className="bg-gray-900/40 border border-gray-800/60 rounded-xl p-5 hover:border-gray-700 hover:bg-gray-900/70 transition-all group"
                >
                  <div className="text-2xl mb-3">{icon}</div>
                  <h4 className="font-semibold text-white mb-1.5 text-sm">
                    {title}
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-gray-800/40 mt-20 py-6">
        <p className="text-center text-xs text-gray-600">
          PR Review Agent · Global Engineering Hackathon 2026 . Built By Vivek
        </p>
      </footer>
    </div>
  );
}
