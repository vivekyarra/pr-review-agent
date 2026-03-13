import { useState } from "react";
import {
  ExternalLink,
  RotateCcw,
  CheckCircle,
  XCircle,
  MessageSquare,
  AlertTriangle,
  Lightbulb,
  Zap,
  Shield,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  TestTube,
} from "lucide-react";

const VERDICT = {
  APPROVE: {
    label: "Approve",
    sub: "Ready to merge",
    Icon: CheckCircle,
    ring: "#4ade80",
    bg: "rgba(74,222,128,0.08)",
    border: "rgba(74,222,128,0.2)",
  },
  REQUEST_CHANGES: {
    label: "Request Changes",
    sub: "Changes needed",
    Icon: XCircle,
    ring: "#f87171",
    bg: "rgba(248,113,113,0.08)",
    border: "rgba(248,113,113,0.2)",
  },
  COMMENT: {
    label: "Comment",
    sub: "Needs discussion",
    Icon: MessageSquare,
    ring: "#facc15",
    bg: "rgba(250,204,21,0.08)",
    border: "rgba(250,204,21,0.2)",
  },
};

const SCORE_COLOR = (s) =>
  s >= 8 ? "#4ade80" : s >= 6 ? "#facc15" : "#f97316";
const SEV_COLOR = { HIGH: "#f87171", MEDIUM: "#fb923c", LOW: "#facc15" };
const SEV_BG = {
  HIGH: "rgba(248,113,113,0.08)",
  MEDIUM: "rgba(251,146,60,0.08)",
  LOW: "rgba(250,204,21,0.08)",
};
const SEV_BORDER = {
  HIGH: "rgba(248,113,113,0.2)",
  MEDIUM: "rgba(251,146,60,0.2)",
  LOW: "rgba(250,204,21,0.2)",
};

const card = {
  background: "rgba(255,255,255,0.02)",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 16,
  padding: "24px",
};

function ScoreRing({ score }) {
  const r = 38,
    circ = 2 * Math.PI * r,
    dash = (score / 10) * circ,
    color = SCORE_COLOR(score);
  return (
    <div style={{ position: "relative", width: 88, height: 88, flexShrink: 0 }}>
      <svg
        viewBox="0 0 88 88"
        style={{ width: 88, height: 88, transform: "rotate(-90deg)" }}
      >
        <circle
          cx="44"
          cy="44"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="6"
        />
        <circle
          cx="44"
          cy="44"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          style={{ transition: "stroke-dasharray 1.2s ease" }}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span
          style={{
            fontSize: 26,
            fontWeight: 700,
            color: "#fff",
            lineHeight: 1,
            letterSpacing: -1,
          }}
        >
          {score}
        </span>
        <span
          style={{
            fontSize: 10,
            color: "rgba(255,255,255,0.35)",
            marginTop: 1,
          }}
        >
          /10
        </span>
      </div>
    </div>
  );
}

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      style={{
        background: "none",
        border: "none",
        cursor: "pointer",
        color: "rgba(255,255,255,0.3)",
        padding: 2,
        flexShrink: 0,
      }}
    >
      {copied ? <Check size={13} color="#4ade80" /> : <Copy size={13} />}
    </button>
  );
}

function IssueCard({ item, accentColor, accentBg, accentBorder, icon: Icon }) {
  const [open, setOpen] = useState(true);
  const sev = item.severity || item.impact;
  return (
    <div
      style={{
        border: `1px solid ${accentBorder}`,
        borderLeft: `3px solid ${accentColor}`,
        borderRadius: 12,
        background: accentBg,
        overflow: "hidden",
        marginBottom: 10,
      }}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          width: "100%",
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: "16px 20px",
          display: "flex",
          alignItems: "center",
          gap: 10,
          textAlign: "left",
        }}
      >
        <Icon size={14} color={accentColor} style={{ flexShrink: 0 }} />
        <span style={{ fontSize: 13, fontWeight: 600, color: "#fff", flex: 1 }}>
          {item.title}
        </span>
        {sev && (
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: SEV_COLOR[sev] || accentColor,
              background: SEV_BG[sev] || accentBg,
              border: `1px solid ${SEV_BORDER[sev] || accentBorder}`,
              borderRadius: 6,
              padding: "2px 8px",
              flexShrink: 0,
            }}
          >
            {sev}
          </span>
        )}
        {item.file && (
          <span
            style={{
              fontSize: 11,
              fontFamily: "monospace",
              color: "rgba(255,255,255,0.3)",
              background: "rgba(255,255,255,0.05)",
              padding: "2px 8px",
              borderRadius: 4,
              maxWidth: 160,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {item.file.split("/").pop()}
          </span>
        )}
        {open ? (
          <ChevronUp size={14} color="rgba(255,255,255,0.3)" />
        ) : (
          <ChevronDown size={14} color="rgba(255,255,255,0.3)" />
        )}
      </button>
      {open && (
        <div
          style={{
            padding: "0 20px 16px",
            borderTop: "1px solid rgba(255,255,255,0.05)",
          }}
        >
          <p
            style={{
              fontSize: 13,
              color: "rgba(255,255,255,0.5)",
              lineHeight: 1.7,
              margin: "12px 0 0",
            }}
          >
            {item.description}
          </p>
          {item.fix && (
            <div
              style={{
                marginTop: 10,
                background: "rgba(0,0,0,0.3)",
                borderRadius: 8,
                padding: "10px 14px",
                display: "flex",
                alignItems: "flex-start",
                gap: 8,
              }}
            >
              <span
                style={{
                  fontSize: 12,
                  fontFamily: "monospace",
                  color: "#86efac",
                  flex: 1,
                  lineHeight: 1.6,
                }}
              >
                💡 {item.fix}
              </span>
              <CopyBtn text={item.fix} />
            </div>
          )}
          {item.code_example && (
            <div
              style={{
                marginTop: 8,
                background: "rgba(0,0,0,0.3)",
                borderRadius: 8,
                padding: "10px 14px",
                display: "flex",
                alignItems: "flex-start",
                gap: 8,
              }}
            >
              <pre
                style={{
                  fontSize: 12,
                  fontFamily: "monospace",
                  color: "#7dd3fc",
                  flex: 1,
                  lineHeight: 1.6,
                  margin: 0,
                  whiteSpace: "pre-wrap",
                }}
              >
                {item.code_example}
              </pre>
              <CopyBtn text={item.code_example} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SectionTitle({ label, color }) {
  return (
    <div
      style={{
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: "0.08em",
        color: color || "rgba(255,255,255,0.3)",
        textTransform: "uppercase",
        marginBottom: 14,
      }}
    >
      {label}
    </div>
  );
}

export default function ReviewResult({ data, onReset }) {
  const { pr, review } = data;
  const v = VERDICT[review.verdict] || VERDICT.COMMENT;
  const VIcon = v.Icon;

  const critCount = review.critical_issues?.length || 0;
  const secCount = review.security_issues?.length || 0;
  const warnCount = review.warnings?.length || 0;
  const suggCount = review.suggestions?.length || 0;

  const scoreBreakdown = [
    {
      label: "Correctness",
      score: review.score_breakdown?.correctness ?? review.score,
    },
    {
      label: "Security",
      score:
        review.score_breakdown?.security ??
        Math.max(1, review.score - (secCount > 0 ? 2 : 0)),
    },
    {
      label: "Performance",
      score: review.score_breakdown?.performance ?? review.score,
    },
    {
      label: "Maintainability",
      score:
        review.score_breakdown?.maintainability ??
        Math.min(10, review.score + 1),
    },
    {
      label: "Test coverage",
      score:
        review.score_breakdown?.test_coverage ??
        (review.test_coverage?.has_tests
          ? review.score - 1
          : Math.max(1, review.score - 3)),
    },
  ];

  return (
    <div
      style={{
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
    >
      {/* PR title bar */}
      <div style={{ ...card, marginBottom: 16 }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 8,
                flexWrap: "wrap",
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  color: "rgba(255,255,255,0.3)",
                  textTransform: "uppercase",
                }}
              >
                {pr.repo || "repository"}
              </span>
              <a
                href={pr.url}
                target="_blank"
                rel="noreferrer"
                style={{
                  fontSize: 15,
                  fontWeight: 600,
                  color: "#fff",
                  textDecoration: "none",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                {pr.title}{" "}
                <ExternalLink size={13} color="rgba(255,255,255,0.3)" />
              </a>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontSize: 12,
                color: "rgba(255,255,255,0.35)",
                flexWrap: "wrap",
              }}
            >
              {pr.avatar && (
                <img
                  src={pr.avatar}
                  alt=""
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    opacity: 0.7,
                  }}
                />
              )}
              <span>{pr.author}</span>
              <span style={{ color: "#4ade80" }}>+{pr.additions}</span>
              <span style={{ color: "#f87171" }}>−{pr.deletions}</span>
              <span>{pr.files_changed} files</span>
              {(pr.base_branch || pr.base) && (
                <span
                  style={{
                    fontFamily: "monospace",
                    fontSize: 11,
                    background: "rgba(255,255,255,0.06)",
                    padding: "2px 8px",
                    borderRadius: 4,
                  }}
                >
                  {pr.head_branch || pr.head} → {pr.base_branch || pr.base}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onReset}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              color: "rgba(255,255,255,0.4)",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 8,
              padding: "7px 14px",
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            <RotateCcw size={13} /> New review
          </button>
        </div>
      </div>

      {/* Hero verdict row */}
      <div
        style={{
          ...card,
          display: "flex",
          alignItems: "center",
          gap: 0,
          marginBottom: 16,
          padding: "28px 32px",
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            paddingRight: 32,
            flex: "0 0 auto",
          }}
        >
          <ScoreRing score={review.score} />
          <div>
            <div
              style={{
                fontSize: 11,
                color: "rgba(255,255,255,0.3)",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginBottom: 4,
              }}
            >
              Quality score
            </div>
            <div
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: SCORE_COLOR(review.score),
              }}
            >
              {review.score >= 9
                ? "Outstanding"
                : review.score >= 8
                  ? "Excellent"
                  : review.score >= 6
                    ? "Good"
                    : review.score >= 4
                      ? "Needs work"
                      : "Poor"}
            </div>
          </div>
        </div>

        <div
          style={{
            width: 1,
            height: 64,
            background: "rgba(255,255,255,0.06)",
            flexShrink: 0,
          }}
        />

        <div
          style={{ textAlign: "center", padding: "0 32px", flex: "0 0 auto" }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              background: v.bg,
              border: `1px solid ${v.border}`,
              borderRadius: 100,
              padding: "10px 22px",
              marginBottom: 6,
            }}
          >
            <VIcon size={16} color={v.ring} />
            <span style={{ fontSize: 16, fontWeight: 600, color: v.ring }}>
              {v.label}
            </span>
          </div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)" }}>
            {v.sub}
          </div>
        </div>

        <div
          style={{
            width: 1,
            height: 64,
            background: "rgba(255,255,255,0.06)",
            flexShrink: 0,
          }}
        />

        <div
          style={{
            display: "flex",
            gap: 24,
            paddingLeft: 32,
            flex: "0 0 auto",
          }}
        >
          {[
            {
              count: critCount + secCount,
              label: "Critical",
              color: critCount + secCount > 0 ? "#f87171" : "#4ade80",
            },
            {
              count: warnCount,
              label: "Warnings",
              color: warnCount > 0 ? "#facc15" : "#4ade80",
            },
            { count: suggCount, label: "Suggestions", color: "#60a5fa" },
          ].map(({ count, label, color }) => (
            <div key={label} style={{ textAlign: "center" }}>
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  color,
                  letterSpacing: -1,
                  lineHeight: 1,
                }}
              >
                {count}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: "rgba(255,255,255,0.35)",
                  marginTop: 4,
                }}
              >
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary */}
      {review.summary && (
        <div style={{ ...card, marginBottom: 16 }}>
          <SectionTitle label="Summary" />
          <p
            style={{
              fontSize: 15,
              lineHeight: 1.75,
              color: "rgba(255,255,255,0.7)",
              margin: 0,
            }}
          >
            {review.summary}
          </p>
        </div>
      )}

      {/* Score breakdown */}
      <div style={{ ...card, marginBottom: 16 }}>
        <SectionTitle label="Score breakdown" />
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {scoreBreakdown.map(({ label, score }) => (
            <div
              key={label}
              style={{
                display: "grid",
                gridTemplateColumns: "150px 1fr 28px",
                alignItems: "center",
                gap: 16,
              }}
            >
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.5)" }}>
                {label}
              </span>
              <div
                style={{
                  height: 4,
                  background: "rgba(255,255,255,0.06)",
                  borderRadius: 4,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${score * 10}%`,
                    background: SCORE_COLOR(score),
                    borderRadius: 4,
                    transition: "width 1s ease",
                  }}
                />
              </div>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: SCORE_COLOR(score),
                  textAlign: "right",
                }}
              >
                {score}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Issues grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 16,
          marginBottom: 16,
        }}
      >
        <div>
          {critCount > 0 && (
            <div style={{ marginBottom: 20 }}>
              <SectionTitle
                label={`Critical · ${critCount}`}
                color="rgba(248,113,113,0.7)"
              />
              {review.critical_issues.map((item, i) => (
                <IssueCard
                  key={i}
                  item={item}
                  icon={AlertTriangle}
                  accentColor="#f87171"
                  accentBg="rgba(248,113,113,0.05)"
                  accentBorder="rgba(248,113,113,0.2)"
                />
              ))}
            </div>
          )}
          {secCount > 0 && (
            <div style={{ marginBottom: 20 }}>
              <SectionTitle
                label={`Security · ${secCount}`}
                color="rgba(251,146,60,0.7)"
              />
              {review.security_issues.map((item, i) => (
                <IssueCard
                  key={i}
                  item={item}
                  icon={Shield}
                  accentColor="#fb923c"
                  accentBg="rgba(251,146,60,0.05)"
                  accentBorder="rgba(251,146,60,0.2)"
                />
              ))}
            </div>
          )}
          {warnCount > 0 && (
            <div style={{ marginBottom: 20 }}>
              <SectionTitle
                label={`Warnings · ${warnCount}`}
                color="rgba(250,204,21,0.7)"
              />
              {review.warnings.map((item, i) => (
                <IssueCard
                  key={i}
                  item={item}
                  icon={AlertTriangle}
                  accentColor="#facc15"
                  accentBg="rgba(250,204,21,0.05)"
                  accentBorder="rgba(250,204,21,0.2)"
                />
              ))}
            </div>
          )}
          {review.test_coverage?.missing_test_cases?.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <SectionTitle
                label="Missing tests"
                color="rgba(167,139,250,0.7)"
              />
              <div
                style={{
                  border: "1px solid rgba(167,139,250,0.2)",
                  borderLeft: "3px solid #a78bfa",
                  borderRadius: 12,
                  background: "rgba(167,139,250,0.05)",
                  padding: "16px 20px",
                }}
              >
                {review.test_coverage.missing_test_cases.map((tc, i) => (
                  <div
                    key={i}
                    style={{ display: "flex", gap: 8, marginBottom: 8 }}
                  >
                    <TestTube
                      size={13}
                      color="#a78bfa"
                      style={{ flexShrink: 0, marginTop: 2 }}
                    />
                    <span
                      style={{
                        fontSize: 13,
                        color: "rgba(255,255,255,0.5)",
                        lineHeight: 1.6,
                      }}
                    >
                      {tc}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div>
          {review.performance_notes?.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <SectionTitle
                label={`Performance · ${review.performance_notes.length}`}
                color="rgba(34,211,238,0.7)"
              />
              {review.performance_notes.map((item, i) => (
                <IssueCard
                  key={i}
                  item={item}
                  icon={Zap}
                  accentColor="#22d3ee"
                  accentBg="rgba(34,211,238,0.05)"
                  accentBorder="rgba(34,211,238,0.2)"
                />
              ))}
            </div>
          )}
          {suggCount > 0 && (
            <div style={{ marginBottom: 20 }}>
              <SectionTitle
                label={`Suggestions · ${suggCount}`}
                color="rgba(96,165,250,0.7)"
              />
              {review.suggestions.map((item, i) => (
                <IssueCard
                  key={i}
                  item={item}
                  icon={Lightbulb}
                  accentColor="#60a5fa"
                  accentBg="rgba(96,165,250,0.05)"
                  accentBorder="rgba(96,165,250,0.2)"
                />
              ))}
            </div>
          )}
          {review.positives?.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <SectionTitle label="What's good" color="rgba(74,222,128,0.7)" />
              <div
                style={{
                  border: "1px solid rgba(74,222,128,0.15)",
                  borderRadius: 12,
                  background: "rgba(74,222,128,0.04)",
                  padding: "16px 20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                {review.positives.map((p, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 10,
                    }}
                  >
                    <CheckCircle
                      size={14}
                      color="#4ade80"
                      style={{ flexShrink: 0, marginTop: 2 }}
                    />
                    <span
                      style={{
                        fontSize: 13,
                        color: "rgba(255,255,255,0.6)",
                        lineHeight: 1.6,
                      }}
                    >
                      {p}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Overall feedback */}
      {review.overall_feedback && (
        <div
          style={{
            background: "rgba(124,58,237,0.06)",
            border: "1px solid rgba(124,58,237,0.2)",
            borderRadius: 16,
            padding: "24px",
          }}
        >
          <SectionTitle
            label="Overall feedback"
            color="rgba(167,139,250,0.7)"
          />
          <p
            style={{
              fontSize: 15,
              lineHeight: 1.75,
              color: "rgba(255,255,255,0.7)",
              margin: 0,
            }}
          >
            {review.overall_feedback}
          </p>
        </div>
      )}
    </div>
  );
}
