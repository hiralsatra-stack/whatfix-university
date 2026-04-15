import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, X, AlertCircle, Info, BookOpen } from "lucide-react";

/* ═══════════════════════════════════════════════
   SMART NUDGE — Context-aware learning assistance
   
   Triggered by:
   - New compliance updates (LMS policy changes)
   - Content process completion checkpoints
   - User performance patterns (framed positively)
   - Failed assessment concepts (when relevant)
   - Knowledge recency / certification age
   - User tenure bucket (New/Intermediate/Expert)
   ═══════════════════════════════════════════════ */

const AI = {
  accent: "#6366f1",
  accentLight: "#818cf8",
  bg: "#eef2ff",
  bgSubtle: "#f5f3ff",
  border: "#c7d2fe",
  text: "#3730a3",
  textMuted: "#6366f1",
} as const;

const enter = { opacity: 0, y: -8, scale: 0.96 };
const visible = { opacity: 1, y: 0, scale: 1 };
const exit = { opacity: 0, scale: 0.96 };
const spring = { duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] as const };

const FLOAT_STYLE = {
  position: "fixed" as const,
  bottom: 100,
  right: 24,
  zIndex: 9998,
  pointerEvents: "none" as const,
};

/* ── Nudge trigger types ──────────────────────── */
export type NudgeTrigger =
  | "compliance-update"      // New content standard or policy change
  | "process-checkpoint"     // Final step or critical decision point
  | "pattern-match"          // Content matches pattern requiring extra care
  | "knowledge-recency"      // Training completed >90 days ago
  | "tenure-calibrated"      // Based on user experience level
  | "concept-reinforcement"  // Related to previously missed concept
  | "system-uncertainty";    // Complex case requiring validation

/* ── Nudge data model ───────────────────────── */
export interface NudgeData {
  id: string;
  trigger: NudgeTrigger;
  title?: string;
  message: string;
  actionLabel?: string;
  /** Transparent explanation shown in "Why am I seeing this?" */
  triggerReason: string;
  /** Optional secondary context */
  context?: string;
  /** LMS content reference if applicable */
  lmsModuleId?: string;
  /** Visual priority: info | warning | highlight */
  priority?: "info" | "warning" | "highlight";
  /** Handler for primary action */
  onAction?: () => void;
}

/* ── Dismissal reason options ────────────────── */
const DISMISSAL_REASONS = [
  { id: "know", label: "I already know this" },
  { id: "not-relevant", label: "Not relevant to this case" },
  { id: "later", label: "I'll review this later" },
  { id: "incorrect", label: "This suggestion seems incorrect" },
] as const;

interface SmartNudgeProps {
  nudge: NudgeData;
  onDismiss: (nudgeId: string, reason?: string) => void;
}

export function SmartNudge({ nudge, onDismiss }: SmartNudgeProps) {
  const [showWhy, setShowWhy] = useState(false);
  const [showDismissalOptions, setShowDismissalOptions] = useState(false);

  const handleDismissWithReason = (reasonId?: string) => {
    onDismiss(nudge.id, reasonId);
  };

  /* Visual styling based on priority */
  const priorityStyles = {
    info: {
      iconColor: AI.accent,
      icon: <Sparkles size={12} />,
    },
    warning: {
      iconColor: "#f59e0b",
      icon: <AlertCircle size={12} />,
    },
    highlight: {
      iconColor: AI.accent,
      icon: <Sparkles size={12} />,
    },
  };

  const style = priorityStyles[nudge.priority || "info"];

  return (
    <motion.div
      initial={enter}
      animate={visible}
      exit={exit}
      transition={spring}
      style={FLOAT_STYLE}
    >
      <div
        className="rounded-lg overflow-hidden"
        style={{
          background: "#ffffff",
          borderLeft: `3px solid ${AI.accent}`,
          borderTop: "1px solid #eef0f4",
          borderRight: "1px solid #eef0f4",
          borderBottom: "1px solid #eef0f4",
          boxShadow:
            "0 2px 16px rgba(99, 102, 241, 0.07), 0 1px 4px rgba(0,0,0,0.03)",
          maxWidth: 380,
          pointerEvents: "auto",
        }}
      >
        <div className="px-4 py-3.5 flex items-start gap-3">
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: AI.bg }}
          >
            <div style={{ color: style.iconColor }}>{style.icon}</div>
          </div>

          <div className="flex-1 min-w-0">
            {/* Optional Title */}
            {nudge.title && (
              <div
                style={{
                  fontSize: "11.5px",
                  fontWeight: 700,
                  color: "#1e293b",
                  marginBottom: 4,
                }}
              >
                {nudge.title}
              </div>
            )}

            {/* Message */}
            <p
              style={{
                fontSize: "12px",
                color: "#4a5568",
                lineHeight: "1.55",
                margin: 0,
              }}
            >
              {nudge.message}
            </p>

            {/* Context (optional secondary info) */}
            {nudge.context && (
              <div
                className="mt-2.5 px-2.5 py-2 rounded"
                style={{
                  fontSize: "10px",
                  color: "#64748b",
                  backgroundColor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  lineHeight: "1.5",
                }}
              >
                {nudge.context}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              {/* Primary action */}
              {nudge.actionLabel && nudge.onAction && (
                <button
                  onClick={nudge.onAction}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer"
                  style={{
                    fontSize: "11px",
                    fontWeight: 500,
                    color: "#fff",
                    backgroundColor: AI.accent,
                    border: "none",
                  }}
                >
                  <BookOpen size={11} />
                  {nudge.actionLabel}
                </button>
              )}

              {/* Why am I seeing this? */}
              <button
                onClick={() => setShowWhy(!showWhy)}
                className="flex items-center gap-1 px-2 py-1.5 rounded-md cursor-pointer"
                style={{
                  fontSize: "10px",
                  fontWeight: 500,
                  color: AI.textMuted,
                  backgroundColor: "rgba(255,255,255,0.8)",
                  border: `1px solid ${AI.border}`,
                }}
              >
                <Info size={9} />
                Why am I seeing this?
              </button>

              {/* Dismiss with reason */}
              {!showDismissalOptions ? (
                <button
                  onClick={() => setShowDismissalOptions(true)}
                  className="ml-auto px-2 py-1.5 rounded-md cursor-pointer"
                  style={{
                    fontSize: "11px",
                    color: "#8896a6",
                    backgroundColor: "transparent",
                    border: "none",
                  }}
                  title="Dismiss"
                >
                  Dismiss
                </button>
              ) : null}
            </div>

            {/* Dismissal reason options (expanded) */}
            <AnimatePresence>
              {showDismissalOptions && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div
                      style={{
                        fontSize: "9.5px",
                        fontWeight: 600,
                        color: "#64748b",
                        marginBottom: 6,
                        textTransform: "uppercase",
                        letterSpacing: "0.03em",
                      }}
                    >
                      Why are you dismissing?
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {DISMISSAL_REASONS.map((reason) => (
                        <button
                          key={reason.id}
                          onClick={() => handleDismissWithReason(reason.id)}
                          className="px-2 py-1 rounded cursor-pointer"
                          style={{
                            fontSize: "9.5px",
                            fontWeight: 500,
                            color: "#475569",
                            backgroundColor: "#fff",
                            border: "1px solid #e2e8f0",
                          }}
                        >
                          {reason.label}
                        </button>
                      ))}
                      <button
                        onClick={() => handleDismissWithReason()}
                        className="ml-auto"
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          padding: "2px 4px",
                          color: "#94a3b8",
                        }}
                        title="Close without reason"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Why disclosure (expandable) */}
            <AnimatePresence>
              {showWhy && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div
                    className="mt-2.5 px-3 py-2 rounded"
                    style={{
                      backgroundColor: "rgba(238, 242, 255, 0.5)",
                      border: "1px solid #e0e7ff",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "8.5px",
                        fontWeight: 700,
                        color: AI.textMuted,
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        marginBottom: 4,
                      }}
                    >
                      Trigger Reason
                    </div>
                    <div
                      style={{
                        fontSize: "10px",
                        color: "#475569",
                        lineHeight: "1.5",
                      }}
                    >
                      {nudge.triggerReason}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════
   NUDGE FACTORY FUNCTIONS
   
   These create nudges for different trigger scenarios
   with appropriate positive framing
   ═══════════════════════════════════════════════ */

/** Compliance update nudge (new content standard) */
export function createComplianceUpdateNudge(
  regulationCode: string,
  state: string,
  effectiveDate: string,
  onReview?: () => void
): NudgeData {
  return {
    id: `compliance-${regulationCode}`,
    trigger: "compliance-update",
    title: "Content Standard Applies to This Step",
    message: `${regulationCode} guidance is relevant to ${state} content (${effectiveDate}). Review the updated best practices before proceeding.`,
    actionLabel: "Review Guidelines",
    triggerReason: `Triggered by content design guidelines: ${regulationCode} (${effectiveDate}) applies to ${state} workflows.`,
    priority: "warning",
    onAction: onReview,
  };
}

/** Process checkpoint nudge (final step) */
export function createProcessCheckpointNudge(
  contentType: string,
  currentStep: string,
  onReview?: () => void
): NudgeData {
  return {
    id: `checkpoint-${currentStep}`,
    trigger: "process-checkpoint",
    title: "Ready to Publish This Content?",
    message: `You're on the final step for this ${contentType} content. Would you like to review the complete quality checklist to ensure nothing was missed?`,
    actionLabel: "Review Checklist",
    triggerReason: `Triggered by reaching the final step (${currentStep}) in the ${contentType} content process.`,
    context: "Content with complete checklist reviews has 28% fewer post-publish revisions.",
    priority: "highlight",
    onAction: onReview,
  };
}

/** Pattern-match nudge (performance-based but framed positively) */
export function createPatternMatchNudge(
  pattern: string,
  recommendedAction: string,
  moduleId: string,
  onReview?: () => void
): NudgeData {
  return {
    id: `pattern-${pattern}`,
    trigger: "pattern-match",
    title: "Additional Review Recommended",
    message: `This content matches a pattern that often benefits from ${recommendedAction}. Here is the current best practice for this scenario.`,
    actionLabel: "View Best Practice",
    triggerReason: `Triggered by content characteristics matching the "${pattern}" pattern. Past learners benefited from secondary review in these cases.`,
    lmsModuleId: moduleId,
    priority: "info",
    onAction: onReview,
  };
}

/** Knowledge recency nudge (certification age) */
export function createKnowledgeRecencyNudge(
  topic: string,
  daysSinceCert: number,
  contentType: string,
  onReview?: () => void
): NudgeData {
  return {
    id: `recency-${topic}`,
    trigger: "knowledge-recency",
    title: `${topic} — Refresher Available`,
    message: `${topic} best practices have been updated since your last certification. A quick refresher is recommended for ${contentType} content.`,
    actionLabel: "View Refresher",
    triggerReason: `Triggered by ${daysSinceCert} days elapsed since your last ${topic} certification, combined with this content type requiring that knowledge area.`,
    priority: "info",
    onAction: onReview,
  };
}

/** Tenure-calibrated nudge (experience-based) */
export function createTenureNudge(
  tenureBucket: "new" | "intermediate" | "expert",
  topic: string,
  contentComplexity: string,
  onReview?: () => void
): NudgeData {
  const messaging = {
    new: {
      title: "Guided Process Available",
      message: `This is a ${contentComplexity} ${topic} task. A step-by-step guide is available to walk you through the process.`,
      reason: "Triggered based on your experience level handling a complex content task.",
    },
    intermediate: {
      title: "Best Practices Reminder",
      message: `For ${contentComplexity} ${topic} tasks, consider reviewing the best practices checklist to ensure all key factors are addressed.`,
      reason: "Triggered based on your experience level and this content's complexity tier.",
    },
    expert: {
      title: "Peer Review Patterns",
      message: `Based on recent similar ${topic} projects, ${contentComplexity} tasks benefit from a secondary review of the design decisions.`,
      reason: "Triggered by normative data from experienced content specialists handling similar content types.",
    },
  };

  const content = messaging[tenureBucket];

  return {
    id: `tenure-${tenureBucket}-${topic}`,
    trigger: "tenure-calibrated",
    title: content.title,
    message: content.message,
    actionLabel: "View Guide",
    triggerReason: content.reason,
    priority: "info",
    onAction: onReview,
  };
}

/** Concept reinforcement nudge (missed assessment question, framed positively) */
export function createConceptReinforcementNudge(
  concept: string,
  relevantScreen: string,
  onReview?: () => void
): NudgeData {
  return {
    id: `concept-${concept}`,
    trigger: "concept-reinforcement",
    title: "Quick Reference Available",
    message: `${concept} is a key consideration on this screen. A quick reference guide is available if you'd like to review the current standards.`,
    actionLabel: "View Reference",
    triggerReason: `Triggered because you're on the ${relevantScreen} screen and ${concept} is a commonly referenced topic for this stage of the content.`,
    context: "This concept appears in 73% of certification review questions.",
    priority: "info",
    onAction: onReview,
  };
}