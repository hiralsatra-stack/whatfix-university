import { useState } from "react";
import {
  SmartNudge,
  createComplianceUpdateNudge,
  createProcessCheckpointNudge,
  createPatternMatchNudge,
  createKnowledgeRecencyNudge,
  createTenureNudge,
  createConceptReinforcementNudge,
  type NudgeData,
} from "./SmartNudge";
import { AnimatePresence } from "motion/react";

/* ═══════════════════════════════════════════════
   NUDGE SHOWCASE — Test different nudge triggers
   
   This component demonstrates all nudge types with
   trigger buttons for testing.
   ═══════════════════════════════════════════════ */

export function NudgeShowcase() {
  const [activeNudges, setActiveNudges] = useState<NudgeData[]>([]);
  const [dismissalLog, setDismissalLog] = useState<
    Array<{ nudgeId: string; reason?: string; timestamp: Date }>
  >([]);

  const handleDismiss = (nudgeId: string, reason?: string) => {
    setDismissalLog((prev) => [
      ...prev,
      { nudgeId, reason, timestamp: new Date() },
    ]);
    setActiveNudges((prev) => prev.filter((n) => n.id !== nudgeId));
    console.log("Nudge dismissed:", { nudgeId, reason });
  };

  const triggerNudge = (nudge: NudgeData) => {
    // Only show one at a time
    setActiveNudges([nudge]);
  };

  return (
    <div
      style={{
        padding: 24,
        fontFamily: "Inter, sans-serif",
        minHeight: "100vh",
        backgroundColor: "#f8fafc",
      }}
    >
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
          Smart Nudge System
        </h1>
        <p
          style={{
            fontSize: 13,
            color: "#64748b",
            marginBottom: 24,
            lineHeight: 1.6,
          }}
        >
          Context-aware learning assistance that appears at relevant moments
          during content authoring. Click a button below to test different nudge
          triggers.
        </p>

        {/* Trigger buttons */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 12,
            marginBottom: 32,
          }}
        >
          <button
            onClick={() =>
              triggerNudge(
                createComplianceUpdateNudge(
                  "High-Risk Data Entry",
                  "Employee Onboarding",
                  "Active Assignment",
                  () => console.log("Open guidelines")
                )
              )
            }
            style={{
              padding: "12px 16px",
              fontSize: 12,
              fontWeight: 600,
              backgroundColor: "#fef3c7",
              border: "2px solid #fde047",
              borderRadius: 8,
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div style={{ color: "#92400e" }}>⚠️ Compliance Update</div>
            <div style={{ fontSize: 10, color: "#b45309", marginTop: 4 }}>
              New content standard applies
            </div>
          </button>

          <button
            onClick={() =>
              triggerNudge(
                createProcessCheckpointNudge(
                  "Employee Onboarding",
                  "Review & Publish",
                  () => console.log("Open checklist")
                )
              )
            }
            style={{
              padding: "12px 16px",
              fontSize: 12,
              fontWeight: 600,
              backgroundColor: "#eef2ff",
              border: "2px solid #c7d2fe",
              borderRadius: 8,
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div style={{ color: "#3730a3" }}>✓ Process Checkpoint</div>
            <div style={{ fontSize: 10, color: "#6366f1", marginTop: 4 }}>
              Final step review
            </div>
          </button>

          <button
            onClick={() =>
              triggerNudge(
                createPatternMatchNudge(
                  "Guidance Overload Risk",
                  "chunking content into shorter, focused steps",
                  "lms-content-design-201",
                  () => console.log("Open protocol")
                )
              )
            }
            style={{
              padding: "12px 16px",
              fontSize: 12,
              fontWeight: 600,
              backgroundColor: "#eff6ff",
              border: "2px solid #bfdbfe",
              borderRadius: 8,
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div style={{ color: "#1e40af" }}>🔍 Pattern Match</div>
            <div style={{ fontSize: 10, color: "#3b82f6", marginTop: 4 }}>
              High-risk detected
            </div>
          </button>

          <button
            onClick={() =>
              triggerNudge(
                createKnowledgeRecencyNudge(
                  "Instructional Design Foundations",
                  120,
                  "Employee Onboarding",
                  () => console.log("Open refresher")
                )
              )
            }
            style={{
              padding: "12px 16px",
              fontSize: 12,
              fontWeight: 600,
              backgroundColor: "#f0fdf4",
              border: "2px solid #bbf7d0",
              borderRadius: 8,
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div style={{ color: "#166534" }}>📚 Knowledge Recency</div>
            <div style={{ fontSize: 10, color: "#16a34a", marginTop: 4 }}>
              Cert &gt; 90 days old
            </div>
          </button>

          <button
            onClick={() =>
              triggerNudge(
                createTenureNudge(
                  "new",
                  "Content Editor",
                  "high-complexity",
                  () => console.log("Open guide")
                )
              )
            }
            style={{
              padding: "12px 16px",
              fontSize: 12,
              fontWeight: 600,
              backgroundColor: "#fef2f2",
              border: "2px solid #fecaca",
              borderRadius: 8,
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div style={{ color: "#991b1b" }}>👤 Tenure (New Hire)</div>
            <div style={{ fontSize: 10, color: "#dc2626", marginTop: 4 }}>
              Guided walkthrough
            </div>
          </button>

          <button
            onClick={() =>
              triggerNudge(
                createConceptReinforcementNudge(
                  "Microcopy Best Practices",
                  "Widget Configuration",
                  () => console.log("Open reference")
                )
              )
            }
            style={{
              padding: "12px 16px",
              fontSize: 12,
              fontWeight: 600,
              backgroundColor: "#f5f3ff",
              border: "2px solid #e9d5ff",
              borderRadius: 8,
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div style={{ color: "#6b21a8" }}>💡 Concept Reinforcement</div>
            <div style={{ fontSize: 10, color: "#9333ea", marginTop: 4 }}>
              Quick reference
            </div>
          </button>
        </div>

        {/* Active nudge display area */}
        <div
          style={{
            backgroundColor: "#fff",
            border: "1px solid #e2e8f0",
            borderRadius: 12,
            padding: 24,
            minHeight: 200,
            position: "relative",
          }}
        >
          {activeNudges.length === 0 && (
            <div
              style={{
                textAlign: "center",
                padding: 48,
                color: "#94a3b8",
                fontSize: 13,
              }}
            >
              <div style={{ fontSize: 32, marginBottom: 12 }}>👆</div>
              Click a button above to trigger a nudge
            </div>
          )}

          {/* Nudge rendering (simulated positioning) */}
          <AnimatePresence mode="wait">
            {activeNudges.map((nudge) => (
              <div
                key={nudge.id}
                style={{
                  position: "absolute",
                  bottom: 24,
                  right: 24,
                }}
              >
                <SmartNudge nudge={nudge} onDismiss={handleDismiss} />
              </div>
            ))}
          </AnimatePresence>
        </div>

        {/* Dismissal log */}
        {dismissalLog.length > 0 && (
          <div
            style={{
              marginTop: 24,
              padding: 16,
              backgroundColor: "#f8fafc",
              borderRadius: 8,
              border: "1px solid #e2e8f0",
            }}
          >
            <h3
              style={{
                fontSize: 13,
                fontWeight: 700,
                marginBottom: 12,
                color: "#475569",
              }}
            >
              📊 Dismissal Log (Outcome Linking Analytics)
            </h3>
            <div style={{ fontSize: 11, color: "#64748b" }}>
              {dismissalLog.map((entry, i) => (
                <div
                  key={i}
                  style={{
                    padding: "8px 0",
                    borderBottom:
                      i < dismissalLog.length - 1
                        ? "1px solid #e2e8f0"
                        : "none",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <strong style={{ color: "#334155" }}>
                      {entry.nudgeId}
                    </strong>
                    {entry.reason && (
                      <span
                        style={{
                          padding: "2px 6px",
                          backgroundColor: "#e0e7ff",
                          color: "#4338ca",
                          borderRadius: 4,
                          fontSize: 9,
                          fontWeight: 600,
                        }}
                      >
                        {entry.reason}
                      </span>
                    )}
                    <span style={{ marginLeft: "auto", color: "#cbd5e1" }}>
                      {entry.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Integration notes */}
        <div
          style={{
            marginTop: 32,
            padding: 16,
            backgroundColor: "#eef2ff",
            borderRadius: 8,
            border: "1px solid #c7d2fe",
          }}
        >
          <h3
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: "#3730a3",
              marginBottom: 8,
            }}
          >
            📋 Integration Notes
          </h3>
          <ul style={{ fontSize: 11, color: "#4338ca", lineHeight: 1.7, margin: 0, paddingLeft: 20 }}>
            <li>Nudges appear at fixed position (bottom-right in production)</li>
            <li>One nudge visible at a time to avoid overwhelming users</li>
            <li>Dismissal reasons logged for outcome linking analysis</li>
            <li>
              Triggers based on: tab changes, content data, user LMS performance
            </li>
            <li>Transparent "Why am I seeing this?" in every nudge</li>
          </ul>
        </div>
      </div>
    </div>
  );
}