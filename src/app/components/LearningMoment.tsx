import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  FileText,
  ArrowRight,
  Scale,
  CheckCircle2,
  ClipboardCheck,
  BookOpen,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  CheckCircle,
  Users,
  ThumbsUp,
  ThumbsDown,
  ChevronDown,
  AlertTriangle,
  Eye,
  HelpCircle,
  Target,
  BarChart3,
  Info,
  Users2,
} from "lucide-react";

/* ─────────────────────────────────────────────
   AI Companion — Intent-Based Question Flow

   Detect → Confirm Intent → Content Quality Awareness →
   Navigate to Data → Structured Review Qs →
   Conditional Recommendation → Application Check

   One block visible at a time.
   Previous blocks collapse to summary lines.
   Sources cited throughout.
   ───────────────────────────────────────────── */

const AI = {
  accent: "#6366f1",
  accentLight: "#818cf8",
  bg: "#eef2ff",
  bgSubtle: "#f5f3ff",
  border: "#c7d2fe",
  borderLight: "#e0e7ff",
  text: "#3730a3",
  textMuted: "#6366f1",
} as const;

/* ── Source model ─────────────────────────���─ */
interface Source {
  label: string;
  type: "regulation" | "policy" | "endorsement" | "evidence" | "analytics";
}

function srcStyle(type: Source["type"]) {
  switch (type) {
    case "regulation":
      return { bg: "#fef9ec", border: "#faecc8", color: "#8b6914" };
    case "policy":
      return { bg: "#eef2ff", border: "#c7d2fe", color: "#4338ca" };
    case "endorsement":
      return { bg: "#fdf2f8", border: "#fbcfe8", color: "#9d174d" };
    case "evidence":
      return { bg: "#f0fdf4", border: "#bbf7d0", color: "#166534" };
    case "analytics":
      return { bg: "#eff6ff", border: "#bfdbfe", color: "#1e40af" };
  }
}

/* ── Citation detail lookup ──────────────── */
const CITATION_DETAILS: Record<string, { title: string; excerpt: string; section?: string; effectiveDate?: string }> = {
  "Whatfix Content Design Guide": {
    title: "Content Design Standards",
    excerpt: "Guidance for high-risk data entry steps should include: format examples, field-level tooltips, and error recovery paths. Flows without format hints have 22% higher drop-off on data-entry steps.",
    section: "§3.2 — Data Entry Guidance",
  },
  "Whatfix Microcopy Standards": {
    title: "Microcopy Quality Standards",
    excerpt: "All microcopy must be ≤140 characters, start with an action verb, include format examples for data fields, and avoid jargon. Past learners who followed these standards scored 28% higher on content quality assessments.",
    section: "§2.1 — Microcopy Rules",
  },
  "Whatfix Analytics — Abandonment Data": {
    title: "Flow Abandonment Analytics",
    excerpt: "Steps without error recovery guidance have 34% higher user abandonment. The 'Add Bank Details' step currently has 27% drop-off — the highest in the Employee Onboarding flow.",
    section: "Q1 2026 Report",
    effectiveDate: "March 1, 2026",
  },
  "Flow Analytics — Add Bank Details": {
    title: "Flow Performance — Add Bank Details",
    excerpt: "Current completion rate: 67% (target: >85%). Step 2 (Account Number) has 27% drop-off. Steps with format examples have 22% lower drop-off. 73% of past projects that added format hints saw improvement within 2 weeks.",
    section: "Step-Level Analytics",
  },
  "Whatfix Benchmarks Report Q1 2026": {
    title: "Benchmarks — Data Entry Flows",
    excerpt: "Across 186 comparable onboarding flows, average completion rate is 78%. Top-performing flows (>90%) all include: format examples, error recovery, and testing with real users in staging.",
    section: "Benchmark Data, pg. 7",
    effectiveDate: "March 1, 2026",
  },
  "Certification Assignment Brief": {
    title: "Assignment — Add Bank Details Guidance",
    excerpt: "Build and validate Whatfix guidance for a high-risk step in an Employee Onboarding workflow: 'Add Bank Details'. Focus: clear microcopy, format examples, error recovery, and user testing.",
    section: "Assignment Brief",
  },
  "Whatfix Governance Policy": {
    title: "Content Governance Policy",
    excerpt: "Published content without an assigned governance owner and maintenance schedule will be auto-flagged for review after 90 days. 62% of ungoverned content becomes stale within 90 days.",
    section: "§7.1 — Governance Requirements",
  },
  "Whatfix Widget Guide": {
    title: "Widget Selection Guide",
    excerpt: "Task List widgets track progress across onboarding steps. Self Help provides on-demand reference. Beacons highlight new or changed UI elements. Match widget type to user context.",
    section: "Widget Types",
  },
  "Intervention Pattern Guide": {
    title: "Intervention Pattern Selection",
    excerpt: "For data-entry steps, use field-level tooltips with format examples. Avoid popups for inline fields. Use checklists for 3+ sequential sub-tasks. Smart Tips for persistent info users reference repeatedly.",
    section: "§4.1 — Pattern Matching",
  },
  "Error Recovery Design Guide": {
    title: "Error Recovery Patterns",
    excerpt: "Pattern: (1) Acknowledge error clearly, (2) Explain what went wrong, (3) Show how to fix it, (4) Provide example of correct input. Past deployments without error recovery had 34% higher abandonment.",
    section: "§5.2 — Recovery Design",
  },
  "ID Best Practices Guide v2.1": {
    title: "Instructional Design Best Practices",
    excerpt: "Keep each guidance step to one instruction + one example. Chunk complex tasks into 3-5 step flows. Validate with real users before publishing. Past learners who tested in staging had 41% fewer post-publish revisions.",
    section: "Best Practices v2.1",
  },
  "Whatfix Quality — Content Testing Index": {
    title: "Content Testing Quality Index",
    excerpt: "34% of untested flows require post-publish revisions within 30 days. Testing with 1-2 real users catches 80% of usability issues. Think-aloud protocol is recommended for complex data-entry steps.",
    section: "Testing Index Q1 2026",
  },
  "Whatfix Content Lifecycle Report": {
    title: "Content Lifecycle Analysis",
    excerpt: "62% of published content without a governance owner becomes stale within 90 days. Content with scheduled reviews has 3x longer effective lifespan and 40% fewer support escalations.",
    section: "Lifecycle Report 2026",
  },
  "Content Lifecycle Guide": {
    title: "Content Lifecycle Management",
    excerpt: "Set maintenance reminders every 90 days. Assign an owner who understands the target workflow. Document version history. Flag stale content proactively rather than waiting for user complaints.",
    section: "Lifecycle Guide",
  },
  "HR Policy — Bank Details Format": {
    title: "HR Policy — Bank Details Entry",
    excerpt: "Bank account numbers must be 9-12 digits. Routing numbers are exactly 9 digits. Employee must confirm details twice before submission. Invalid entries trigger a review by Payroll.",
    section: "Payroll Policy",
  },
  "Accessibility Standards": {
    title: "Accessibility Compliance",
    excerpt: "All guidance must meet WCAG 2.1 AA. Ensure tooltips are keyboard-navigable, format hints are visible without hovering, and error messages have ARIA labels.",
    section: "Accessibility Guide",
  },
  "Onboarding UX Patterns": {
    title: "Onboarding UX Pattern Library",
    excerpt: "Onboarding flows with Task List widgets have 18% higher completion rates. Progressive disclosure reduces cognitive load. Show only what the user needs at each step.",
    section: "UX Patterns",
  },
  "Whatfix Style Guide": {
    title: "Visual Style Standards",
    excerpt: "Guidance styling should match the host application's visual language. Consistent styling builds user trust. Guidance that matches the host app has 28% higher engagement.",
    section: "Style Guide",
  },
  "SME Validation Checklist": {
    title: "SME Validation Process",
    excerpt: "Before publishing: validate content with process owner, verify field labels match current UI, confirm format rules against policy, get sign-off on error messages.",
    section: "Validation Checklist",
  },
  "Certification QA Checklist": {
    title: "Certification QA Requirements",
    excerpt: "Certification requires: all QA items passed, SME sign-off obtained, staging test completed, analytics tracking verified, governance owner assigned.",
    section: "QA Checklist",
  },
};

function getCitationDetail(label: string) {
  if (CITATION_DETAILS[label]) return CITATION_DETAILS[label];
  for (const key of Object.keys(CITATION_DETAILS)) {
    if (label.includes(key) || key.includes(label)) return CITATION_DETAILS[key];
  }
  return null;
}

const typeLabel: Record<Source["type"], string> = {
  regulation: "Standard",
  policy: "Best Practice",
  endorsement: "Benchmark",
  evidence: "Evidence",
  analytics: "Analytics",
};

/* ── Hoverable citation badge ────────���───── */
export function CitationBadge({ src }: { src: { label: string; type: "regulation" | "policy" | "endorsement" | "evidence" | "analytics" } }) {
  const [hovered, setHovered] = useState(false);
  const [popupPos, setPopupPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const badgeRef = useRef<HTMLSpanElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const s = srcStyle(src.type);
  const detail = getCitationDetail(src.label);

  const POPUP_W = 272;
  const GAP = 8;

  const handleEnter = () => {
    clearTimeout(timeoutRef.current);
    if (badgeRef.current) {
      const rect = badgeRef.current.getBoundingClientRect();
      // Position to the left of the badge, vertically centered on the badge
      let top = rect.top + rect.height / 2 - 80; // rough vertical center
      let left = rect.left - POPUP_W - GAP;

      // If no room on the left, try right side
      if (left < 8) {
        left = rect.right + GAP;
      }
      // Keep within viewport vertically
      if (top < 8) top = 8;
      if (top + 200 > window.innerHeight) top = window.innerHeight - 210;

      setPopupPos({ top, left });
    }
    setHovered(true);
  };
  const handleLeave = () => {
    timeoutRef.current = setTimeout(() => setHovered(false), 200);
  };

  return (
    <span
      ref={badgeRef}
      className="inline-flex items-center"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <span
        className="inline-flex items-center px-1.5 py-0.5 rounded cursor-pointer transition-all duration-150"
        style={{
          fontSize: "9px",
          fontWeight: 500,
          color: s.color,
          backgroundColor: hovered ? s.border : s.bg,
          border: `1px solid ${s.border}`,
          lineHeight: "1.3",
        }}
      >
        {src.label}
      </span>
      {createPortal(
        <AnimatePresence>
          {hovered && detail && (
            <motion.div
              initial={{ opacity: 0, x: 6, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 6, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="rounded-lg"
              style={{
                position: "fixed",
                zIndex: 99999,
                top: popupPos.top,
                left: popupPos.left,
                width: POPUP_W,
                backgroundColor: "#fff",
                border: `1px solid ${s.border}`,
                boxShadow: "0 8px 32px rgba(0,0,0,0.14), 0 2px 8px rgba(0,0,0,0.08)",
                pointerEvents: "auto",
              }}
              onMouseEnter={() => clearTimeout(timeoutRef.current)}
              onMouseLeave={handleLeave}
            >
              {/* Colored header bar */}
              <div
                className="px-3 py-1.5 rounded-t-lg flex items-center justify-between"
                style={{ backgroundColor: s.bg, borderBottom: `1px solid ${s.border}` }}
              >
                <span style={{ fontSize: "8.5px", fontWeight: 600, color: s.color, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {typeLabel[src.type]}
                </span>
                {detail.section && (
                  <span style={{ fontSize: "8.5px", color: s.color, opacity: 0.7 }}>
                    {detail.section}
                  </span>
                )}
              </div>
              {/* Content */}
              <div className="px-3 py-2.5">
                <p style={{ fontSize: "11px", fontWeight: 600, color: "#1f2937", margin: "0 0 4px 0", lineHeight: "1.4" }}>
                  {detail.title}
                </p>
                <p style={{ fontSize: "10px", color: "#4b5563", margin: 0, lineHeight: "1.55" }}>
                  {detail.excerpt}
                </p>
                {detail.effectiveDate && (
                  <div className="flex items-center gap-1 mt-2 pt-2" style={{ borderTop: "1px solid #f3f4f6" }}>
                    <span style={{ fontSize: "8.5px", color: "#9ca3af" }}>Effective:</span>
                    <span style={{ fontSize: "8.5px", fontWeight: 600, color: "#6b7280" }}>{detail.effectiveDate}</span>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </span>
  );
}

function SourceCitations({ sources }: { sources: Source[] }) {
  if (!sources.length) return null;
  return (
    <div
      className="flex flex-wrap items-center gap-1.5 mt-3 pt-2.5"
      style={{ borderTop: "1px solid #f0f2f5" }}
    >
      <FileText size={9} style={{ color: "#9ca3af", flexShrink: 0 }} />
      {sources.map((src, i) => (
        <CitationBadge key={i} src={src} />
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════
   COMPANION STAGE TYPES (exported for sharing)
   ══════════════════════════════════════════════ */

export type CompanionStage =
  | "silent"
  | "activation"
  | "threshold"
  | "intent"
  | "intent-unclear"
  | "regulation"
  | "regulation-bi"
  | "navigate"
  | "evidence-review"
  | "thinking"
  | "recommendation"
  | "application"
  | "complete"
  | "dismissed";

export type InsightSensitivity = "standard" | "minimal" | "compliance-only";

export interface CompanionAnswers {
  intent?: "yes" | "no" | "unclear";
  regulation?: "yes" | "no" | "unsure";      // content standards awareness
  biThreshold?: "yes" | "no" | "unsure";    // user impact awareness
  thresholdNoted?: boolean;
  reviewChecks?: string[];
  signage?: "weak" | "moderate" | "strong"; // evidence strength
  applicationChecks?: string[];
}

/* ── Summary line for a completed block ──── */
function CollapsedAnswer({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 py-1">
      <CheckCircle2 size={10} style={{ color: "#a0aec0" }} />
      <span style={{ fontSize: "10px", color: "#8896a6" }}>{label}</span>
      <span style={{ fontSize: "10px", fontWeight: 600, color: "#4a5568" }}>
        {value}
      </span>
    </div>
  );
}

/* ── Delayed options reveal hook ─────────── */
function useDelayedReveal(delayMs = 2500) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShow(true), delayMs);
    return () => clearTimeout(t);
  }, [delayMs]);
  return show;
}

/* ═════════════════════════════════════���════════
   GENERIC TAB HINTS
   ══════════════════════════════════════════════ */

interface ContextBullet {
  bold: string;
  rest: string;
}

interface TabHint {
  nudge: string;
  title: string;
  lines: string[];
  contextParagraph?: { before: string; bold: string; after: string };
  contextBullets?: ContextBullet[];
  sources: Source[];
  delayMs: number;
  // Transparency metadata
  triggerReason: string;
  performanceContext?: string; // Framed as normative data
  tenureBucket?: "New" | "Intermediate" | "Expert";
  knowledgeRecency?: { topic: string; daysSince: number };
}

const tabHints: Record<string, TabHint> = {
  content: {
    nudge: "This is a high-risk data entry step. Want help planning your approach?",
    title: "Assignment Context",
    contextParagraph: {
      before: "Guidance for high-risk data entry steps has ",
      bold: "34% higher user satisfaction",
      after: " when it includes format examples and error recovery paths.",
    },
    contextBullets: [
      { bold: "Define clear success criteria", rest: " before building — what does 'done right' look like for this step?" },
      { bold: "Identify friction points with data", rest: " — check support tickets and analytics before designing guidance" },
      { bold: "Plan your intervention pattern", rest: " before writing copy — tooltips work best for inline data entry" },
    ],
    lines: [
      "Bank details entry has 3 common friction points.",
      "Current completion rate is 67% — target is >85%.",
      "Steps without error recovery have 34% higher abandonment.",
    ],
    sources: [
      { label: "Whatfix Content Design Guide", type: "policy" },
    ],
    delayMs: 4000,
    triggerReason: "High-risk task type detected for this assignment.",
    performanceContext: "",
    tenureBucket: "New",
  },
  analytics: {
    nudge: "The drop-off rate on Step 2 is above threshold — want to see why?",
    title: "Why this step is flagged",
    lines: [
      "Step 2 (Account Number) has 27% drop-off — the highest in the flow.",
      "Users are abandoning because they don't know the correct format.",
      "Adding a format example could reduce drop-off by up to 22%.",
    ],
    sources: [
      { label: "Flow Analytics — Add Bank Details", type: "analytics" },
      { label: "Whatfix Benchmarks Report Q1 2026", type: "analytics" },
    ],
    delayMs: 3500,
    triggerReason: "Drop-off rate exceeds 15% threshold",
    performanceContext: "Flows with format examples have 22% lower drop-off on data entry steps.",
    knowledgeRecency: { topic: "Analytics Interpretation", daysSince: 87 },
  },
  widgets: {
    nudge: "Choosing the right widget type? Here's what works for onboarding flows.",
    title: "Widget Selection for Onboarding",
    lines: [
      "Task List widgets track progress across onboarding steps.",
      "Self Help provides on-demand reference for returning users.",
      "Beacons highlight new or changed UI elements.",
    ],
    sources: [
      { label: "Whatfix Widget Guide", type: "policy" },
      { label: "Onboarding UX Patterns", type: "analytics" },
    ],
    delayMs: 3500,
    triggerReason: "Widget configuration context detected",
    performanceContext: "Onboarding flows with Task List widgets have 18% higher completion rates.",
    tenureBucket: "Intermediate",
  },
  settings: {
    nudge: "Don't forget to set up governance before publishing.",
    title: "Content Governance Reminder",
    lines: [
      "Assign a governance owner for this content.",
      "Set a 90-day maintenance reminder.",
      "Document your version history for audit trail.",
    ],
    sources: [
      { label: "Whatfix Governance Policy", type: "policy" },
      { label: "Content Lifecycle Guide", type: "policy" },
    ],
    delayMs: 3500,
    triggerReason: "Content approaching publication without governance setup",
    knowledgeRecency: { topic: "Content Governance", daysSince: 45 },
  },
  style: {
    nudge: "Consistent styling builds user trust. A few things to verify.",
    title: "Style Consistency Check",
    lines: [
      "Match your guidance colors to the target application's palette.",
      "Use the same font family as the host application.",
      "Test tooltip rendering at different screen sizes.",
    ],
    sources: [
      { label: "Whatfix Style Guide", type: "policy" },
      { label: "Accessibility Standards", type: "policy" },
    ],
    delayMs: 4500,
    triggerReason: "Style configuration context",
    performanceContext: "Guidance that matches the host app's visual language has 28% higher engagement.",
    tenureBucket: "Expert",
  },
};

/* ══════════════════════════════════════════════
   MAIN COMPONENT
   ══════════════════════════════��══════════���════ */

interface LearningMomentProps {
  tabId: string;
  faultPercent: number;
  faultEditCount: number;
  onTabChange?: (tab: string) => void;
  companionStage: CompanionStage;
  companionAnswers: CompanionAnswers;
  onCompanionStageChange: (stage: CompanionStage) => void;
  onCompanionAnswersChange: (
    updater: (prev: CompanionAnswers) => CompanionAnswers
  ) => void;
  onOpenTaskList?: () => void;
}

export function LearningMoment({
  tabId,
  faultPercent,
  faultEditCount,
  onTabChange,
  companionStage: stage,
  companionAnswers: answers,
  onCompanionStageChange: setStage,
  onCompanionAnswersChange: setAnswers,
  onOpenTaskList,
}: LearningMomentProps) {
  const prevEditCount = useRef(faultEditCount);

  /* ── Generic tab hint state ─────────────── */
  const [hintNudge, setHintNudge] = useState(false);
  const [hintCard, setHintCard] = useState(false);
  const [hintDismissed, setHintDismissed] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevTab = useRef(tabId);

  /* companion is active if it's past activation and not dismissed */
  const companionActive =
    stage !== "silent" && stage !== "dismissed" && stage !== "complete";

  /* Is the companion currently showing evidence / application on analytics or editor? */
  const companionOnDocs =
    companionActive &&
    (stage === "evidence-review" ||
      stage === "thinking");

  const companionOnEditorApp = companionActive && stage === "application";

  /* ── Reset generic hints on tab change (NOT companion) ── */
  useEffect(() => {
    if (prevTab.current !== tabId) {
      setHintNudge(false);
      setHintCard(false);
      setHintDismissed(false);
      prevTab.current = tabId;
      if (timerRef.current) clearTimeout(timerRef.current);
    }
  }, [tabId]);

  /* ── Trigger companion activation on 2nd content edit ── */
  useEffect(() => {
    if (tabId !== "editor") return;
    if (stage !== "silent") return;

    if (faultEditCount >= 2 && prevEditCount.current < 2) {
      setTimeout(() => setStage("activation"), 600);
    }
    prevEditCount.current = faultEditCount;
  }, [faultEditCount, tabId, stage, setStage]);

  /* ── Non-editor dwell-time nudge ─────── */
  useEffect(() => {
    if (tabId === "editor") return;
    if (tabId === "knowledge") return;
    if (tabId === "tags" && companionOnDocs) return;
    if (hintDismissed || hintNudge || hintCard) return;

    const hint = tabHints[tabId];
    if (!hint) return;

    timerRef.current = setTimeout(() => setHintNudge(true), hint.delayMs);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [tabId, hintDismissed, hintNudge, hintCard, companionOnDocs]);

  /* ── "Thinking" pause → application on Editor tab ──── */
  useEffect(() => {
    if (stage !== "thinking") return;
    const t = setTimeout(() => {
      setStage("application");
      onTabChange?.("editor");
    }, 2200);
    return () => clearTimeout(t);
  }, [stage, setStage, onTabChange]);

  /* ── Handlers ─────────────────────────��─── */
  const dismiss = useCallback(() => setStage("dismissed"), [setStage]);
  const dismissHint = useCallback((reason?: string) => {
    console.log("Tab hint dismissed:", { tabId, reason });
    setHintNudge(false);
    setHintCard(false);
    setHintDismissed(true);
  }, [tabId]);

  /* ═════════════���═════════════════════════════
     RENDER
     ═══════════════════════════════════════════ */

  /* ── Companion: EDITOR TAB stages ────── */
  if (
    tabId === "editor" &&
    companionActive &&
    !companionOnDocs &&
    !companionOnEditorApp
  ) {
    return (
      <CompanionPortal>
      <AnimatePresence mode="wait">
        {stage === "activation" && (
          <ActivationCard
            key="c-activation"
            onStart={() => setStage("navigate")}
            onDismiss={dismiss}
          />
        )}
        {stage === "navigate" && (
          <NavigatePrompt
            key="c-navigate"
            answers={answers}
            onLearnMore={() => {
              onTabChange?.("knowledge");
            }}
            onBack={() => setStage("activation")}
            onDismiss={dismiss}
          />
        )}
      </AnimatePresence>
      </CompanionPortal>
    );
  }

  /* ── Companion: APPLICATION stage (Editor tab) ── */
  if (tabId === "editor" && companionOnEditorApp) {
    return (
      <CompanionPortal>
      <AnimatePresence mode="wait">
        <ApplicationCard
          key="c-application"
          answers={answers}
          faultPercent={faultPercent}
          onCheckToggle={(checks) =>
            setAnswers((p) => ({ ...p, applicationChecks: checks }))
          }
          onComplete={() => setStage("complete")}
          onDismiss={dismiss}
        />
      </AnimatePresence>
      </CompanionPortal>
    );
  }

  /* ── Companion: ANALYTICS TAB stages (evidence review) ────── */
  if (tabId === "analytics" && companionOnDocs) {
    return (
      <CompanionPortal>
      <AnimatePresence mode="wait">
        {stage === "evidence-review" && (
          <EvidenceReviewChecklist
            key="c-ev-review"
            answers={answers}
            onCheckToggle={(checks) =>
              setAnswers((p) => ({ ...p, reviewChecks: checks }))
            }
            onContinue={() => setStage("thinking")}
            onLearnMore={() => onTabChange?.("knowledge")}
            onBack={() => {
              setStage("navigate");
              onTabChange?.("editor");
            }}
            onDismiss={dismiss}
          />
        )}
        {stage === "thinking" && <ThinkingPause key="c-thinking" />}
      </AnimatePresence>
      </CompanionPortal>
    );
  }

  /* ── Generic tab hints ────────────���─────── */
  const hint = tabHints[tabId];
  if (!hint) return null;

  return (
    <AnimatePresence mode="wait">
      {hintNudge && !hintCard && (
        <GenericNudge
          key="g-nudge"
          text={hint.nudge}
          onReview={() => {
            setHintNudge(false);
            setHintCard(true);
          }}
          onDismiss={dismissHint}
        />
      )}
      {hintCard && (
        <ContextCard
          key="g-card"
          hint={hint}
          onDismiss={dismissHint}
          onOpenTaskList={onOpenTaskList}
        />
      )}
    </AnimatePresence>
  );
}

/* ════════════���═════════════════════════════════
   REVIEW PANEL — exported for AiHelper to use
   ══════════════════��════════��══════════════════ */

export function CompanionReviewPanel({
  answers,
  visitedTabs,
  sensitivity = "standard",
  onTabChange,
}: {
  answers: CompanionAnswers;
  visitedTabs?: Set<string>;
  sensitivity?: InsightSensitivity;
  onTabChange?: (tab: string) => void;
}) {
  const visited = visitedTabs ?? new Set<string>();
  const [expandedWhy, setExpandedWhy] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  interface RiskPattern {
    id: string;
    label: string;
    confidence: number;
    tab: string;
    tabLabel: string;
    isCompliance: boolean;
    why: {
      trigger: string;
      stat: string;
      timeRange: string;
      dataSource: string;
    };
    resolvedMsg: string;
  }

  const allPatterns: RiskPattern[] = [
    {
      id: "microcopy-quality",
      label: "Microcopy Quality Check",
      confidence: 30,
      tab: "editor",
      tabLabel: "Editor",
      isCompliance: true,
      why: {
        trigger: "Current microcopy exceeds 140-character limit — past learners who exceeded this had 28% lower content scores",
        stat: "Flows with concise microcopy (≤140 chars) have 22% higher step completion",
        timeRange: "Last 12 months",
        dataSource: "Whatfix Analytics — Microcopy Quality Index",
      },
      resolvedMsg: "Microcopy reviewed — character limit confirmed",
    },
    {
      id: "missing-error-recovery",
      label: "Missing Error Recovery",
      confidence: 18,
      tab: "editor",
      tabLabel: "Editor",
      isCompliance: true,
      why: {
        trigger: "High-risk data entry step has no error recovery guidance defined",
        stat: "Steps without error recovery have 34% higher user abandonment",
        timeRange: "Q1 2026",
        dataSource: "Whatfix Analytics — Abandonment Data",
      },
      resolvedMsg: "Error recovery added — abandonment risk addressed",
    },
    {
      id: "drop-off-concentration",
      label: "High Drop-off on Step 2",
      confidence: 89,
      tab: "analytics",
      tabLabel: "Analytics",
      isCompliance: false,
      why: {
        trigger: "Account Number field has 27% drop-off — highest in the flow",
        stat: "Steps with format examples have 22% lower drop-off rates",
        timeRange: "Last quarter",
        dataSource: "Flow Analytics — Add Bank Details",
      },
      resolvedMsg: "Drop-off addressed — format example added",
    },
    {
      id: "testing-gap",
      label: "Testing Gap Detected",
      confidence: 34,
      tab: "analytics",
      tabLabel: "Analytics",
      isCompliance: false,
      why: {
        trigger: "Flow has 3 steps but no staging test recorded with real users",
        stat: "34% of untested flows require post-publish revisions",
        timeRange: "Last 6 months",
        dataSource: "Whatfix Quality — Content Testing Index",
      },
      resolvedMsg: "Testing complete — flow validated with users",
    },
    {
      id: "governance-missing",
      label: "Governance Owner Not Set",
      confidence: 62,
      tab: "settings",
      tabLabel: "Settings",
      isCompliance: true,
      why: {
        trigger: "Content approaching publication without assigned governance owner",
        stat: "62% of ungoverned content becomes stale within 90 days",
        timeRange: "Last 12 months",
        dataSource: "Whatfix Content Lifecycle Report",
      },
      resolvedMsg: "Governance configured — owner and schedule set",
    },
  ];

  /* Filter patterns based on sensitivity */
  const visiblePatterns = allPatterns.filter((p) => {
    if (dismissed.has(p.id)) return false;
    if (sensitivity === "standard") return true;
    if (sensitivity === "minimal") return p.confidence >= 50;
    if (sensitivity === "compliance-only") return p.isCompliance;
    return true;
  });

  const reviewedPatterns = visiblePatterns.filter((p) => visited.has(p.tab));
  const reviewedCount = reviewedPatterns.length;
  const totalCount = visiblePatterns.length;
  const allReviewed = totalCount > 0 && reviewedCount === totalCount;
  const dismissedCount = dismissed.size;

  return (
    <div className="px-4 py-3">
      {/* Section header */}
      <div className="flex items-center gap-2 mb-2.5">
        <BarChart3 size={14} style={{ color: AI.accent }} />
        <span style={{ fontSize: "13px", fontWeight: 700, color: "#1e293b" }}>
          Risk Patterns Detected
        </span>
        <span
          className="px-1.5 py-0.5 rounded-full flex items-center gap-1"
          style={{
            fontSize: "8.5px",
            fontWeight: 600,
            color: AI.accent,
            backgroundColor: AI.bg,
          }}
        >
          <Sparkles size={8} />
          AI
        </span>
      </div>

      {/* Summary counters */}
      <div
        className="flex items-center gap-4 px-3 py-2 rounded-lg mb-3"
        style={{ backgroundColor: "#f8fafc", border: "1px solid #f0f2f5" }}
      >
        <div className="flex items-center gap-1.5">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: AI.accent }}
          />
          <span style={{ fontSize: "11px", color: "#475569" }}>
            <span style={{ fontWeight: 600 }}>{totalCount}</span> detected
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: "#22c55e" }}
          />
          <span style={{ fontSize: "11px", color: "#475569" }}>
            <span style={{ fontWeight: 600 }}>{reviewedCount}</span> reviewed
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: "#9ca3af" }}
          />
          <span style={{ fontSize: "11px", color: "#475569" }}>
            <span style={{ fontWeight: 600 }}>{dismissedCount}</span> dismissed
          </span>
        </div>
      </div>

      {/* Risk pattern items */}
      <div className="flex flex-col gap-2">
        <AnimatePresence mode="popLayout">
          {visiblePatterns.map((p) => {
            const isReviewed = visited.has(p.tab);
            const isWhyOpen = expandedWhy === p.id;
            return (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: isReviewed ? 1 : 1, y: 0 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.25 }}
                className="rounded-lg overflow-hidden"
                style={{
                  background: isReviewed ? "#f0fdf4" : "#ffffff",
                  borderLeft: `3px solid ${isReviewed ? "#22c55e" : "#c7d2fe"}`,
                  borderTop: `1px solid ${isReviewed ? "#bbf7d0" : "#e5e7eb"}`,
                  borderRight: `1px solid ${isReviewed ? "#bbf7d0" : "#e5e7eb"}`,
                  borderBottom: `1px solid ${isReviewed ? "#bbf7d0" : "#e5e7eb"}`,
                }}
              >
                {/* Main row */}
                <button
                  onClick={() => onTabChange?.(p.tab)}
                  className="flex items-center gap-3 px-3.5 py-3 w-full text-left cursor-pointer transition-all duration-200"
                  style={{ background: "transparent", border: "none" }}
                  onMouseEnter={(e) => {
                    const el = e.currentTarget as HTMLButtonElement;
                    el.style.background = isReviewed ? "rgba(220,252,231,0.4)" : "rgba(238,242,255,0.5)";
                  }}
                  onMouseLeave={(e) => {
                    const el = e.currentTarget as HTMLButtonElement;
                    el.style.background = "transparent";
                  }}
                >
                  <div className="shrink-0">
                    {isReviewed ? (
                      <CheckCircle size={16} style={{ color: "#22c55e" }} />
                    ) : (
                      <div
                        className="w-4 h-4 rounded-full flex items-center justify-center"
                        style={{ border: `2px solid ${AI.border}` }}
                      >
                        <div
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: AI.accent }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: 600,
                          color: isReviewed ? "#166534" : "#1e293b",
                        }}
                      >
                        {p.label}
                      </span>
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: 500,
                          color: isReviewed ? "#6b7280" : "#94a3b8",
                        }}
                      >
                        {p.confidence}%
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span
                        style={{
                          fontSize: "10.5px",
                          color: isReviewed ? "#16a34a" : AI.accent,
                          fontWeight: 500,
                        }}
                      >
                        {p.tabLabel}
                      </span>
                      <ChevronRight
                        size={10}
                        style={{ color: isReviewed ? "#16a34a" : AI.accent }}
                      />
                    </div>
                  </div>
                  {isReviewed && (
                    <span
                      style={{
                        fontSize: "9px",
                        fontWeight: 700,
                        color: "#16a34a",
                        letterSpacing: "0.05em",
                        textTransform: "uppercase" as const,
                        flexShrink: 0,
                      }}
                    >
                      REVIEWED
                    </span>
                  )}
                </button>

                {/* Resolved feedback (shown when reviewed) */}
                {isReviewed && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    transition={{ duration: 0.2 }}
                    className="px-3.5 pb-2"
                  >
                    <div
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded"
                      style={{ backgroundColor: "rgba(22,163,74,0.08)" }}
                    >
                      <CheckCircle2 size={10} style={{ color: "#16a34a" }} />
                      <span style={{ fontSize: "10px", color: "#15803d", fontWeight: 500 }}>
                        {p.resolvedMsg}
                      </span>
                    </div>
                  </motion.div>
                )}

                {/* "Why am I seeing this?" link + expandable detail */}
                <div className="px-3.5 pb-2.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpandedWhy(isWhyOpen ? null : p.id);
                    }}
                    className="flex items-center gap-1 cursor-pointer"
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      fontSize: "9.5px",
                      fontWeight: 500,
                      color: AI.textMuted,
                    }}
                  >
                    <HelpCircle size={9} />
                    Why am I seeing this?
                    <ChevronDown
                      size={9}
                      style={{
                        transform: isWhyOpen ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "transform 0.2s ease",
                      }}
                    />
                  </button>

                  <AnimatePresence>
                    {isWhyOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div
                          className="mt-2 px-3 py-2.5 rounded-lg"
                          style={{
                            backgroundColor: "#fafbff",
                            border: `1px solid ${AI.border}`,
                            borderLeft: `3px solid ${AI.accent}`,
                          }}
                        >
                          {/* Trigger */}
                          <div className="mb-2">
                            <div
                              style={{
                                fontSize: "8.5px",
                                fontWeight: 700,
                                color: AI.accent,
                                textTransform: "uppercase" as const,
                                letterSpacing: "0.06em",
                                marginBottom: "3px",
                              }}
                            >
                              Trigger Condition
                            </div>
                            <div style={{ fontSize: "10px", color: "#374151", lineHeight: "1.5" }}>
                              {p.why.trigger}
                            </div>
                          </div>
                          {/* Stat */}
                          <div className="mb-2">
                            <div
                              style={{
                                fontSize: "8.5px",
                                fontWeight: 700,
                                color: AI.accent,
                                textTransform: "uppercase" as const,
                                letterSpacing: "0.06em",
                                marginBottom: "3px",
                              }}
                            >
                              Supporting Statistic
                            </div>
                            <div style={{ fontSize: "10px", color: "#374151", lineHeight: "1.5" }}>
                              {p.why.stat}
                            </div>
                          </div>
                          {/* Time + Source row */}
                          <div className="flex items-center gap-3">
                            <div>
                              <div
                                style={{
                                  fontSize: "8.5px",
                                  fontWeight: 700,
                                  color: "#94a3b8",
                                  textTransform: "uppercase" as const,
                                  letterSpacing: "0.05em",
                                  marginBottom: "2px",
                                }}
                              >
                                Time Range
                              </div>
                              <div style={{ fontSize: "9.5px", color: "#64748b" }}>
                                {p.why.timeRange}
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div
                                style={{
                                  fontSize: "8.5px",
                                  fontWeight: 700,
                                  color: "#94a3b8",
                                  textTransform: "uppercase" as const,
                                  letterSpacing: "0.05em",
                                  marginBottom: "2px",
                                }}
                              >
                                Data Source
                              </div>
                              <div
                                style={{
                                  fontSize: "9.5px",
                                  color: "#64748b",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap" as const,
                                }}
                              >
                                {p.why.dataSource}
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Sensitivity indicator */}
      {sensitivity !== "standard" && (
        <div
          className="mt-2 flex items-center gap-1.5 px-2.5 py-1.5 rounded"
          style={{ backgroundColor: "#f8fafc", border: "1px solid #f0f2f5" }}
        >
          <Info size={9} style={{ color: "#94a3b8" }} />
          <span style={{ fontSize: "9px", color: "#94a3b8" }}>
            Showing {sensitivity === "minimal" ? "high-confidence" : "compliance"} patterns only.
            {allPatterns.length - visiblePatterns.length - dismissedCount > 0 &&
              ` ${allPatterns.length - visiblePatterns.length - dismissedCount} hidden by filter.`}
          </span>
        </div>
      )}

      {/* Calibration note */}
      {reviewedCount > 0 && (
        <div
          className="mt-4 px-3.5 py-3 rounded-lg"
          style={{
            backgroundColor: "#fafbff",
            borderLeft: `3px solid ${AI.accentLight}`,
            border: `1px solid ${AI.border}`,
            borderLeftWidth: "3px",
          }}
        >
          <div className="flex items-center gap-1.5 mb-1.5">
            <Sparkles size={10} style={{ color: AI.accent }} />
            <span
              style={{
                fontSize: "9px",
                fontWeight: 700,
                color: AI.accent,
                textTransform: "uppercase" as const,
                letterSpacing: "0.06em",
              }}
            >
              Calibration Note
            </span>
          </div>
          <p
            style={{
              fontSize: "11px",
              color: "#475569",
              lineHeight: "1.65",
              margin: 0,
            }}
          >
            "You reviewed {reviewedCount} of {totalCount} risk patterns on this
            content.{" "}
            {allReviewed
              ? "Content specialists who engage with all pattern insights have 34% fewer post-publish revisions."
              : `Review ${
                  totalCount - reviewedCount
                } more to complete your quality assessment. Content specialists who engage with all pattern insights have 34% fewer post-publish revisions.`}
            "
          </p>
        </div>
      )}
    </div>
  );
}

/* ── InsightTag — hoverable senior reviewer quote tag ── */
function InsightTag({
  initials,
  name,
  quote,
}: {
  initials: string;
  name: string;
  quote: string;
}) {
  const [hovered, setHovered] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const ref = useRef<HTMLSpanElement>(null);
  const timeout = useRef<ReturnType<typeof setTimeout>>();

  const POPUP_W = 260;

  const enter = () => {
    clearTimeout(timeout.current);
    if (ref.current) {
      const r = ref.current.getBoundingClientRect();
      let top = r.top + r.height / 2 - 60;
      let left = r.left - POPUP_W - 8;
      if (left < 8) left = r.right + 8;
      if (top < 8) top = 8;
      if (top + 160 > window.innerHeight) top = window.innerHeight - 170;
      setPos({ top, left });
    }
    setHovered(true);
  };
  const leave = () => {
    timeout.current = setTimeout(() => setHovered(false), 200);
  };

  return (
    <span
      ref={ref}
      onMouseEnter={enter}
      onMouseLeave={leave}
      className="inline-flex items-center gap-1 px-2 py-1 rounded-full cursor-pointer"
      style={{
        fontSize: "9px",
        fontWeight: 500,
        color: AI.accent,
        backgroundColor: hovered ? "#e0e7ff" : AI.bg,
        border: `1px solid ${AI.border}`,
        transition: "background-color 0.15s ease",
      }}
    >
      <span
        className="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
        style={{ backgroundColor: AI.accent, color: "#fff", fontSize: "7px", fontWeight: 700 }}
      >
        {initials}
      </span>
      <span>{initials}</span>
      {createPortal(
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, x: 6, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 6, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="rounded-lg"
              style={{
                position: "fixed",
                zIndex: 99999,
                top: pos.top,
                left: pos.left,
                width: POPUP_W,
                backgroundColor: "#fff",
                border: `1px solid ${AI.border}`,
                boxShadow: "0 8px 32px rgba(99,102,241,0.14), 0 2px 8px rgba(0,0,0,0.08)",
                pointerEvents: "auto",
              }}
              onMouseEnter={() => clearTimeout(timeout.current)}
              onMouseLeave={leave}
            >
              <div
                className="px-3 py-1.5 rounded-t-lg"
                style={{ backgroundColor: AI.bg, borderBottom: `1px solid ${AI.border}` }}
              >
                <div className="flex items-center gap-1.5">
                  <Users size={9} style={{ color: AI.accent }} />
                  <span style={{ fontSize: "8.5px", fontWeight: 600, color: AI.accent, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    Senior Reviewer
                  </span>
                </div>
              </div>
              <div className="px-3 py-2.5">
                <p style={{ fontSize: "10px", color: "#4a5568", lineHeight: "1.6", margin: "0 0 6px 0", fontStyle: "italic" }}>
                  &ldquo;{quote}&rdquo;
                </p>
                <span style={{ fontSize: "8.5px", fontWeight: 500, color: AI.accent }}>
                  — {name}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </span>
  );
}

/* ══════════════════════════════════════════════
   PEER REVIEW — Senior-level confidence scoring
   ══════════════════════════════════════════════ */

interface ScoreDimension {
  label: string;
  score: number; // 0–25
  icon: React.ReactNode;
  rationale: string;
}

function computePeerReview(answers: CompanionAnswers): {
  total: number;
  grade: string;
  gradeColor: string;
  gradeBg: string;
  dimensions: ScoreDimension[];
  narrative: string;
} {
  const dims: ScoreDimension[] = [];

  /* 1. Content Quality (0–25) */
  let regScore = 0;
  let regRationale = "";
  if (answers.regulation === "yes") {
    regScore = 25;
    regRationale =
      "Correctly identified microcopy quality standards as applicable — demonstrates awareness of Whatfix content guidelines for high-risk data entry steps.";
  } else if (answers.regulation === "unsure") {
    regScore = 15;
    regRationale =
      "Flagged uncertainty on content standards — appropriately cautious, but a senior content specialist would confirm guideline applicability before proceeding.";
  } else if (answers.regulation === "no") {
    regScore = 5;
    regRationale =
      "Did not identify content quality standards as applicable — these guidelines directly govern microcopy and intervention design for high-risk steps.";
  } else {
    regScore = 0;
    regRationale = "Content quality question was not addressed.";
  }
  dims.push({
    label: "Content Quality",
    score: regScore,
    icon: <ShieldCheck size={11} />,
    rationale: regRationale,
  });

  /* 2. Evidence Thoroughness (0–25) */
  let evScore = 0;
  let evRationale = "";
  const reviewComplete =
    answers.reviewChecks && answers.reviewChecks.length === 3;

  if (reviewComplete) {
    evScore = 25;
    evRationale =
      "Completed the evidence review checklist — all reference items verified. This is the thoroughness expected for high-risk data entry guidance.";
  } else if (answers.reviewChecks && answers.reviewChecks.length > 0) {
    evScore = 13;
    evRationale =
      "Partial evidence review completed. A senior content specialist would ensure all checklist items are finished before publishing.";
  } else {
    evScore = 0;
    evRationale = "Evidence review not yet started.";
  }
  dims.push({
    label: "Evidence Thoroughness",
    score: evScore,
    icon: <FileText size={11} />,
    rationale: evRationale,
  });

  /* 3. User Impact Awareness (0–25) */
  let thScore = 0;
  let thRationale = "";
  if (answers.biThreshold === "yes") {
    thScore = 25;
    thRationale =
      "Recognized the drop-off threshold as critical — correctly identified that the 27% abandonment rate on Step 2 requires format examples and error recovery.";
  } else if (answers.biThreshold === "unsure") {
    thScore = 18;
    thRationale =
      "Marked user impact as uncertain — this shows awareness of the issue, though a confident understanding would strengthen the intervention design.";
  } else if (answers.biThreshold === "no") {
    thScore = 5;
    thRationale =
      "Did not flag user impact sensitivity. On a step with 27% drop-off, this is a critical oversight a reviewer would flag.";
  } else {
    thScore = 0;
    thRationale = "User impact question was not addressed.";
  }
  dims.push({
    label: "User Impact Awareness",
    score: thScore,
    icon: <TrendingUp size={11} />,
    rationale: thRationale,
  });

  /* 4. Application Discipline (0–25) */
  let appScore = 0;
  let appRationale = "";
  const appCount = answers.applicationChecks?.length || 0;
  if (appCount === 4) {
    appScore = 25;
    appRationale =
      "All four application items confirmed — content standards applied, analytics reviewed, error recovery added, and testing completed. Content is publish-ready.";
  } else if (appCount >= 2) {
    appScore = Math.round((appCount / 4) * 25);
    appRationale = `${appCount} of 4 application items confirmed. Complete all items to ensure the guidance meets certification quality standards.`;
  } else if (appCount === 1) {
    appScore = 6;
    appRationale =
      "Only 1 application item confirmed. The guidance needs more quality checks before it's ready for publishing.";
  } else {
    appScore = 0;
    appRationale =
      "Application checklist not started — insights from the review haven't been formally applied to the guidance yet.";
  }
  dims.push({
    label: "Application Discipline",
    score: appScore,
    icon: <ClipboardCheck size={11} />,
    rationale: appRationale,
  });

  const total = dims.reduce((s, d) => s + d.score, 0);

  let grade: string;
  let gradeColor: string;
  let gradeBg: string;
  let narrative: string;

  if (total >= 85) {
    grade = "Strong";
    gradeColor = "#166534";
    gradeBg = "#f0fdf4";
    narrative =
      "This guidance reflects the quality expected from a certified content specialist. Content standards were applied, evidence was thoroughly reviewed, user impact was understood, and insights were applied systematically. This content is well-positioned for publication.";
  } else if (total >= 65) {
    grade = "Solid";
    gradeColor = "#1e40af";
    gradeBg = "#eff6ff";
    narrative =
      "Good foundational work — you've demonstrated awareness of content quality standards and user impact considerations. To strengthen this guidance, ensure all application items are confirmed and that your design decisions reference the analytics and best practices you reviewed.";
  } else if (total >= 40) {
    grade = "Developing";
    gradeColor = "#b45309";
    gradeBg = "#fffbeb";
    narrative =
      "The guidance shows emerging awareness of the step's complexity, but several areas need attention. Consider completing the evidence review, confirming user impact sensitivity, and documenting your design rationale before publishing.";
  } else {
    grade = "Needs Review";
    gradeColor = "#dc2626";
    gradeBg = "#fef2f2";
    narrative =
      "This guidance is not yet ready for publication. The combination of high-risk data entry, significant user drop-off, and missing error recovery requires a more systematic approach. Walk through each quality dimension before publishing.";
  }

  return { total, grade, gradeColor, gradeBg, dimensions: dims, narrative };
}

function PeerReviewScore({ answers }: { answers: CompanionAnswers }) {
  const review = computePeerReview(answers);
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div
      className="mt-3 pt-3"
      style={{ borderTop: "1px solid #f0f2f5" }}
    >
      {/* Section header */}
      <div className="flex items-center gap-2 mb-3">
        <UserCheck size={12} style={{ color: AI.accent }} />
        <span
          style={{
            fontSize: "11.5px",
            fontWeight: 600,
            color: "#2a3f5f",
          }}
        >
          Confidence Score
        </span>
        <span
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full"
          style={{
            fontSize: "8px",
            fontWeight: 600,
            color: AI.textMuted,
            backgroundColor: AI.bg,
            border: `1px solid ${AI.borderLight}`,
          }}
        >
          <Sparkles size={7} style={{ color: AI.accent }} />
          AI
        </span>
      </div>

      {/* Confidence score ring + grade */}
      <div
        className="flex items-center gap-3.5 px-3 py-3 rounded-lg mb-3"
        style={{
          backgroundColor: review.gradeBg,
          border: `1px solid ${review.gradeColor}22`,
        }}
      >
        {/* Circular score indicator */}
        <div style={{ position: "relative", width: 52, height: 52, flexShrink: 0 }}>
          <svg width="52" height="52" viewBox="0 0 52 52">
            <circle
              cx="26"
              cy="26"
              r="22"
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="4"
            />
            <circle
              cx="26"
              cy="26"
              r="22"
              fill="none"
              stroke={review.gradeColor}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${(review.total / 100) * 138.23} 138.23`}
              transform="rotate(-90 26 26)"
              style={{ transition: "stroke-dasharray 0.6s ease" }}
            />
          </svg>
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              fontSize: "13px",
              fontWeight: 700,
              color: review.gradeColor,
            }}
          >
            {review.total}
          </div>
        </div>
        <div>
          <div
            style={{
              fontSize: "12.5px",
              fontWeight: 700,
              color: review.gradeColor,
              marginBottom: 2,
            }}
          >
            {review.grade}
          </div>
          <div style={{ fontSize: "9.5px", color: "#6b7280", lineHeight: "1.45" }}>
            Confidence score out of 100
          </div>
        </div>
      </div>

      {/* Dimension breakdown */}
      <div className="flex flex-col gap-1.5 mb-3">
        {review.dimensions.map((dim) => {
          const pct = (dim.score / 25) * 100;
          const isExpanded = expanded === dim.label;
          return (
            <div key={dim.label}>
              <button
                onClick={() =>
                  setExpanded(isExpanded ? null : dim.label)
                }
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded cursor-pointer"
                style={{
                  fontSize: "10px",
                  color: "#4a5568",
                  backgroundColor: isExpanded ? "#f9fafb" : "transparent",
                  border: "none",
                  textAlign: "left",
                  transition: "background-color 0.15s ease",
                }}
              >
                <span style={{ color: AI.accent, flexShrink: 0 }}>
                  {dim.icon}
                </span>
                <span className="flex-1" style={{ fontWeight: 500 }}>
                  {dim.label}
                </span>
                <div
                  className="flex items-center gap-2"
                  style={{ flexShrink: 0, width: 80 }}
                >
                  <div
                    className="flex-1 h-1.5 rounded-full overflow-hidden"
                    style={{ backgroundColor: "#e5e7eb" }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor:
                          pct >= 80
                            ? "#16a34a"
                            : pct >= 50
                            ? "#2563eb"
                            : pct >= 25
                            ? "#d97706"
                            : "#dc2626",
                        transition: "width 0.4s ease",
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontSize: "9.5px",
                      fontWeight: 600,
                      color: "#6b7280",
                      minWidth: 20,
                      textAlign: "right",
                    }}
                  >
                    {dim.score}
                  </span>
                </div>
                <ChevronRight
                  size={10}
                  style={{
                    color: "#9ca3af",
                    transform: isExpanded
                      ? "rotate(90deg)"
                      : "rotate(0deg)",
                    transition: "transform 0.15s ease",
                    flexShrink: 0,
                  }}
                />
              </button>
              {isExpanded && (
                <div
                  className="px-3 py-2 ml-5 mr-2 mb-1 rounded"
                  style={{
                    fontSize: "10px",
                    color: "#4a5568",
                    lineHeight: "1.6",
                    backgroundColor: "#f9fafb",
                    borderLeft: `2px solid ${AI.accent}`,
                  }}
                >
                  {dim.rationale}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Narrative — senior reviewer voice */}
      <div
        className="px-3 py-2.5 rounded-lg"
        style={{
          backgroundColor: "#fafbff",
          border: `1px solid ${AI.border}`,
          borderLeft: `3px solid ${AI.accent}`,
        }}
      >
        <div className="flex items-center gap-1.5 mb-1.5">
          <UserCheck size={9} style={{ color: AI.accent }} />
          <span
            style={{
              fontSize: "9px",
              fontWeight: 600,
              color: AI.textMuted,
              textTransform: "uppercase",
              letterSpacing: "0.3px",
            }}
          >
            Reviewer Notes
          </span>
        </div>
        <p
          style={{
            fontSize: "10.5px",
            color: "#374151",
            lineHeight: "1.65",
            margin: 0,
            fontStyle: "italic",
          }}
        >
          "{review.narrative}"
        </p>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   SHARED PRIMITIVES
   ══════════════════════════════════════════════ */

const FLOAT_STYLE: React.CSSProperties = {
  position: "absolute",
  bottom: 20,
  right: 20,
  zIndex: 40,
};

/* Portal wrapper — renders companion cards at document.body level
   so they escape any overflow:hidden ancestors.
   Mirrors the absolute bottom-right positioning of FLOAT_STYLE
   but uses fixed so it's independent of DOM nesting. */
function CompanionPortal({ children }: { children: React.ReactNode }) {
  return createPortal(
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        pointerEvents: "none",
      }}
    >
      {children}
    </div>,
    document.body
  );
}

const enter = { opacity: 0, y: 10 } as const;
const visible = { opacity: 1, y: 0 } as const;
const exit = { opacity: 0, y: 6 } as const;
const spring = { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] as const };

function AiBadge() {
  return (
    <span
      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full"
      style={{
        fontSize: "8.5px",
        fontWeight: 600,
        color: AI.textMuted,
        backgroundColor: AI.bg,
        border: `1px solid ${AI.borderLight}`,
        letterSpacing: "0.2px",
      }}
    >
      <Sparkles size={8} style={{ color: AI.accent }} />
      AI
    </span>
  );
}

function CardShell({
  children,
  width = 340,
}: {
  children: React.ReactNode;
  width?: number;
}) {
  return (
    <motion.div
      initial={enter}
      animate={visible}
      exit={exit}
      transition={spring}
      style={{ ...FLOAT_STYLE, width, pointerEvents: "auto" }}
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
            "0 4px 24px rgba(99, 102, 241, 0.08), 0 1px 4px rgba(0,0,0,0.04)",
        }}
      >
        {children}
      </div>
    </motion.div>
  );
}

function CompanionHeader({
  title,
  subtitle,
  onDismiss,
}: {
  title: string;
  subtitle?: string;
  onDismiss: () => void;
}) {
  return (
    <div className="px-4 pt-3.5 pb-2 flex items-start justify-between">
      <div>
        <div className="flex items-center gap-2">
          <Sparkles size={13} style={{ color: AI.accent }} />
          <span
            style={{ fontSize: "12px", fontWeight: 600, color: "#2a3f5f" }}
          >
            {title}
          </span>
          <AiBadge />
        </div>
        {subtitle && (
          <p
            style={{
              fontSize: "10.5px",
              color: "#8896a6",
              margin: "4px 0 0 0",
              paddingLeft: "21px",
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
      <button
        onClick={onDismiss}
        className="p-0.5 cursor-pointer shrink-0 mt-0.5"
        style={{ color: "#b0bec5", background: "none", border: "none" }}
      >
        <X size={13} />
      </button>
    </div>
  );
}

function OptionButton({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-2 rounded-md cursor-pointer text-left w-full"
      style={{
        fontSize: "11.5px",
        color: selected ? AI.text : "#4a5568",
        backgroundColor: selected ? AI.bg : "#f9fafb",
        border: `1px solid ${selected ? AI.border : "#e5e7eb"}`,
        fontWeight: selected ? 500 : 400,
        transition: "all 0.15s ease",
      }}
    >
      <span className="flex items-center gap-2">
        <span
          className="w-3 h-3 rounded-full border shrink-0 flex items-center justify-center"
          style={{
            borderColor: selected ? AI.accent : "#cbd5e1",
            backgroundColor: selected ? AI.accent : "transparent",
          }}
        >
          {selected && (
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: "#fff" }}
            />
          )}
        </span>
        {label}
      </span>
    </button>
  );
}

function HelperText({ text }: { text: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      transition={{ duration: 0.25 }}
      className="mt-2 px-3 py-2 rounded"
      style={{
        backgroundColor: "#fffbeb",
        border: "1px solid #fef3c7",
        fontSize: "10.5px",
        color: "#92400e",
        lineHeight: "1.55",
      }}
    >
      {text}
    </motion.div>
  );
}

/* ══════════════════════════════════════════════
   COMPANION STAGE CARDS
   ══════════════════════════════════════════════ */

function ActivationCard({
  onStart,
  onDismiss,
}: {
  onStart: () => void;
  onDismiss: () => void;
}) {
  const [showMaybe, setShowMaybe] = useState(false);

  return (
    <CardShell width={340}>
      <div className="px-4 py-4 flex items-start gap-3">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: AI.bg }}
        >
          <Scale size={14} style={{ color: AI.accent }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span
              style={{ fontSize: "12px", fontWeight: 600, color: "#2a3f5f" }}
            >
              AI Companion
            </span>
            <AiBadge />
          </div>
          <p
            style={{
              fontSize: "11.5px",
              color: "#4a5568",
              lineHeight: "1.55",
              margin: 0,
            }}
          >Looks like you're building guidance for a high-risk step. Would you like coaching on intervention design?</p>
          {/* ── Maybe explanation panel ── */}
          <AnimatePresence>
            {showMaybe && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div
                  className="mt-3 px-3 py-2.5 rounded-md"
                  style={{
                    backgroundColor: AI.bg,
                    border: `1px solid ${AI.borderLight}`,
                  }}
                >
                  <p
                    style={{
                      fontSize: "11px",
                      fontWeight: 600,
                      color: AI.text,
                      margin: "0 0 4px 0",
                    }}
                  >
                    How does it work?
                  </p>
                  <p
                    style={{
                      fontSize: "10.5px",
                      color: "#4a5568",
                      lineHeight: "1.6",
                      margin: 0,
                    }}
                  >
                    The AI Companion walks you through a short guided flow
                    — it asks targeted questions about your intervention choice,
                    microcopy quality, and error recovery design to help you
                    build high-quality guidance content. Each step references
                    instructional design best practices and Whatfix standards
                    so you can verify as you go.
                  </p>
                  <button
                    onClick={onStart}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer mt-2.5"
                    style={{
                      fontSize: "11px",
                      fontWeight: 500,
                      color: "#fff",
                      backgroundColor: AI.accent,
                      border: "none",
                    }}
                  >
                    Got it — let's start
                    <ArrowRight size={11} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Three-option buttons ── */}
          {!showMaybe && (
            <div className="mt-3.5 flex items-center gap-2">
              <button
                onClick={onStart}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer"
                style={{
                  fontSize: "11px",
                  fontWeight: 500,
                  color: "#fff",
                  backgroundColor: AI.accent,
                  border: "none",
                }}
              >
                Yes
                <ChevronRight size={12} />
              </button>
              <button
                onClick={onDismiss}
                className="px-3 py-1.5 rounded-md cursor-pointer"
                style={{
                  fontSize: "11px",
                  fontWeight: 500,
                  color: "#64748b",
                  background: "#f1f5f9",
                  border: "1px solid #e2e8f0",
                }}
              >
                No
              </button>
              <button
                onClick={() => setShowMaybe(true)}
                className="px-3 py-1.5 rounded-md cursor-pointer"
                style={{
                  fontSize: "11px",
                  fontWeight: 500,
                  color: AI.accent,
                  background: AI.bg,
                  border: `1px solid ${AI.borderLight}`,
                }}
              >
                Maybe
              </button>
            </div>
          )}
        </div>
      </div>
    </CardShell>
  );
}

/* ══════════════════════════════════════════════
   QUALITY RISK SIGNAL — Scene 2
   Triggered when content quality patterns are detected
   ══════════════════════════════════════════════ */

function FaultThresholdCard({
  onNoted,
  onDismiss,
  onBack,
}: {
  onNoted: () => void;
  onDismiss: () => void;
  onBack: () => void;
}) {
  const [peersOpen, setPeersOpen] = useState(true);
  const [bestPracticesOpen, setBestPracticesOpen] = useState(false);
  const [whyOpen, setWhyOpen] = useState(false);

  return (
    <CardShell width={400}>
      {/* Header */}
      <div className="flex items-start gap-3 px-4 pt-4 pb-2">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5"
          style={{ backgroundColor: "#fef3c7", border: "1px solid #fde68a" }}
        >
          <AlertTriangle size={16} style={{ color: "#d97706" }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span style={{ fontSize: "13px", fontWeight: 700, color: "#1e293b" }}>
              Quality Risk Detected
            </span>
            <AiBadge />
          </div>
          <span style={{ fontSize: "11px", color: "#94a3b8" }}>
            Observed in past learners
          </span>
        </div>
        <button
          onClick={onDismiss}
          className="cursor-pointer p-1 rounded-md mt-0.5 shrink-0"
          style={{ background: "none", border: "none", color: "#94a3b8" }}
        >
          <X size={14} />
        </button>
      </div>

      {/* Stat block */}
      <div className="px-4 pb-3">
        <div
          className="rounded-lg px-4 py-3"
          style={{ backgroundColor: "#f9fafb", border: "1px solid #f3f4f6" }}
        >
          <p style={{ margin: 0 }}>
            <span style={{ fontSize: "20px", fontWeight: 800, color: "#1e293b" }}>34%</span>{" "}
            <span style={{ fontSize: "13px", color: "#374151" }}>required post-publish revision</span>
          </p>
          <p
            style={{
              fontSize: "11.5px",
              color: "#64748b",
              lineHeight: "1.6",
              margin: "8px 0 0 0",
            }}
          >
            In similar data-entry guidance projects, 34% of flows without error recovery were revised after publication.
            Missing format examples is the #1 cause of user drop-off.
          </p>
        </div>
      </div>

      {/* ── How Past Learners Approached This — collapsible ── */}
      <div className="px-4 pb-3">
        <button
          onClick={() => setPeersOpen(!peersOpen)}
          className="flex items-center gap-2.5 w-full cursor-pointer"
          style={{ background: "none", border: "none", padding: 0 }}
        >
          <span
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: "#eef2ff", border: "1px solid #e0e7ff" }}
          >
            <Users size={14} style={{ color: "#6366f1" }} />
          </span>
          <span
            className="flex-1 text-left"
            style={{ fontSize: "12.5px", fontWeight: 600, color: "#1e293b" }}
          >
            How Past Learners Approached This
          </span>
          <motion.span
            animate={{ rotate: peersOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown size={14} style={{ color: "#94a3b8" }} />
          </motion.span>
        </button>

        <AnimatePresence initial={false}>
          {peersOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              style={{ overflow: "hidden" }}
            >
              <div className="flex flex-col gap-2.5 mt-3">
                <div
                  className="rounded-lg px-4 py-3.5"
                  style={{
                    backgroundColor: "#f8faff",
                    borderLeft: "3px solid #818cf8",
                  }}
                >
                  <p style={{ fontSize: "12px", fontWeight: 700, color: "#1e293b", margin: "0 0 6px 0" }}>
                    Most common approach:
                  </p>
                  <p style={{ fontSize: "11.5px", color: "#475569", lineHeight: "1.65", margin: 0 }}>
                    68% of successful learners added format examples and error recovery before testing, reducing post-publish revisions by 41%.
                  </p>
                </div>
                <div
                  className="rounded-lg px-4 py-3.5"
                  style={{
                    backgroundColor: "#f8faff",
                    borderLeft: "3px solid #818cf8",
                  }}
                >
                  <p style={{ fontSize: "12px", fontWeight: 700, color: "#1e293b", margin: "0 0 6px 0" }}>
                    Alternative approach:
                  </p>
                  <p style={{ fontSize: "11.5px", color: "#475569", lineHeight: "1.65", margin: 0 }}>
                    22% used a checklist pattern instead of tooltips for multi-field steps, improving completion rates by 18%.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── What the best practices say — collapsible ── */}
      <div className="px-4 pb-3">
        <button
          onClick={() => setBestPracticesOpen(!bestPracticesOpen)}
          className="flex items-center gap-2.5 w-full cursor-pointer"
          style={{ background: "none", border: "none", padding: 0 }}
        >
          <span
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: "#fef9ec", border: "1px solid #faecc8" }}
          >
            <Target size={14} style={{ color: "#d97706" }} />
          </span>
          <span
            className="flex-1 text-left"
            style={{ fontSize: "12.5px", fontWeight: 600, color: "#1e293b" }}
          >
            Content Quality Best Practices
          </span>
          <motion.span
            animate={{ rotate: bestPracticesOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown size={14} style={{ color: "#94a3b8" }} />
          </motion.span>
        </button>

        <AnimatePresence initial={false}>
          {bestPracticesOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              style={{ overflow: "hidden" }}
            >
              <div className="mt-3 flex flex-col gap-3 pl-1">
                {[
                  "Data entry guidance must include format examples — flows without them have 22% higher drop-off.",
                  "Error recovery guidance is required for high-risk steps — this is a certification pass/fail criterion.",
                  "Test with real users in staging before publishing to catch usability issues early.",
                ].map((text, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <span
                      className="w-2 h-2 rounded-full shrink-0 mt-1.5"
                      style={{ backgroundColor: "#f59e0b" }}
                    />
                    <p
                      style={{
                        fontSize: "11.5px",
                        color: "#334155",
                        lineHeight: "1.6",
                        margin: 0,
                      }}
                    >
                      {text}
                    </p>
                  </div>
                ))}

                <div className="mt-1">
                  <SourceCitations
                    sources={[
                      { label: "Error Recovery Design Guide", type: "policy" },
                      { label: "Whatfix Content Design Guide", type: "policy" },
                    ]}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Citations */}
      <div className="px-4 pb-2">
        <SourceCitations
          sources={[
            { label: "Whatfix Analytics — Abandonment Data", type: "analytics" },
            { label: "Whatfix Quality — Content Testing Index", type: "analytics" },
          ]}
        />
        <p
          style={{
            fontSize: "9.5px",
            color: "#a0aec0",
            margin: "6px 0 0 0",
            fontStyle: "italic",
            lineHeight: "1.4",
          }}
        >
          Based on 186 comparable onboarding flows, Jan 2024 – Feb 2026.
        </p>
      </div>

      {/* Footer */}
      <div className="px-4 pb-4 pt-1">
        <div className="flex items-center gap-2.5">
          <button
            onClick={onNoted}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg cursor-pointer"
            style={{
              fontSize: "11.5px",
              fontWeight: 600,
              color: "#fff",
              backgroundColor: AI.accent,
              border: "none",
            }}
          >
            <Eye size={13} />
            Noted
          </button>
          <button
            onClick={onDismiss}
            className="px-3.5 py-2 rounded-lg cursor-pointer"
            style={{
              fontSize: "11.5px",
              fontWeight: 500,
              color: "#64748b",
              backgroundColor: "#f1f5f9",
              border: "none",
            }}
          >
            Dismiss
          </button>
        </div>

        {/* Why am I seeing this? */}
        <button
          onClick={() => setWhyOpen(!whyOpen)}
          className="flex items-center gap-1 mt-2.5 cursor-pointer"
          style={{
            fontSize: "10px",
            fontWeight: 500,
            color: "#94a3b8",
            background: "none",
            border: "none",
            padding: 0,
          }}
        >
          <HelpCircle size={10} />
          Why am I seeing this?
        </button>

        <AnimatePresence initial={false}>
          {whyOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              style={{ overflow: "hidden" }}
            >
              <p
                className="mt-2 px-3 py-2 rounded"
                style={{
                  fontSize: "10px",
                  color: "#64748b",
                  lineHeight: "1.55",
                  margin: "6px 0 0 0",
                  backgroundColor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                }}
              >
                This nudge appeared because you are building guidance for a high-risk
                data entry step. Historical data from 186 similar projects shows that
                missing error recovery and format examples are the top causes of
                post-publish revision. This is designed to help you build quality
                content — not to block you.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Back link */}
        <button
          onClick={onBack}
          className="flex items-center gap-1 mt-3 cursor-pointer"
          style={{
            fontSize: "11px",
            fontWeight: 500,
            color: "#8896a6",
            background: "none",
            border: "none",
            padding: 0,
          }}
        >
          <ChevronLeft size={12} />
          Back
        </button>
      </div>
    </CardShell>
  );
}

function PatternsFromSimilarCasesCard({
  onContinue,
  onBack,
  onDismiss,
}: {
  onContinue: () => void;
  onBack: () => void;
  onDismiss: () => void;
}) {
  const [expanded, setExpanded] = useState(true);

  /* Flow performance data */
  const currentCompletionRate = 67;
  const targetRate = 85;
  const sampleSize = 186;
  const dropOffStep2 = 27;

  return (
    <CardShell>
      <CompanionHeader
        title="AI Companion"
        subtitle="Patterns from similar projects"
        onDismiss={onDismiss}
      />
      <div className="px-4 pt-1 pb-4">
        {/* Collapsible header */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-2.5 w-full cursor-pointer mb-3"
          style={{ background: "none", border: "none", padding: 0 }}
        >
          <span
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: "#f3f0ff", border: "1px solid #e0d4fc" }}
          >
            <TrendingUp size={14} style={{ color: "#7c3aed" }} />
          </span>
          <span
            className="flex-1 text-left"
            style={{ fontSize: "12.5px", fontWeight: 600, color: "#1e293b" }}
          >
            Patterns from Similar Projects
          </span>
          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown size={14} style={{ color: "#94a3b8" }} />
          </motion.span>
        </button>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              style={{ overflow: "hidden" }}
            >
              {/* Distribution card */}
              <div
                className="rounded-lg px-4 py-3.5"
                style={{
                  backgroundColor: "#faf9ff",
                  border: "1px solid #ede9fe",
                }}
              >
                {/* Title row */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <p
                    style={{
                      fontSize: "11px",
                      fontWeight: 600,
                      color: "#475569",
                      margin: 0,
                      lineHeight: "1.5",
                    }}
                  >
                    Completion Rates — Similar Data Entry
                    <br />
                    Guidance Flows (Last 90 Days): (n={sampleSize})
                  </p>
                  <span
                    className="px-2 py-0.5 rounded shrink-0"
                    style={{
                      fontSize: "9px",
                      fontWeight: 600,
                      color: "#5b21b6",
                      backgroundColor: "#ede9fe",
                      border: "1px solid #ddd6fe",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Data Entry Guidance
                  </span>
                </div>

                {/* Range labels */}
                <div className="flex justify-between mb-1">
                  <span style={{ fontSize: "10px", color: "#64748b" }}>0%</span>
                  <span style={{ fontSize: "10px", color: "#64748b" }}>100%</span>
                </div>

                {/* Track */}
                <div
                  className="relative w-full rounded-full"
                  style={{ height: 6, backgroundColor: "#e9e5f5" }}
                >
                  {/* Target range highlight */}
                  <div
                    className="absolute top-0 rounded-full"
                    style={{
                      height: 6,
                      left: `${targetRate}%`,
                      width: `${100 - targetRate}%`,
                      backgroundColor: "#c4b5fd",
                      opacity: 0.5,
                    }}
                  />
                  {/* Current rate */}
                  <div
                    className="absolute top-0 left-0 rounded-full"
                    style={{
                      height: 6,
                      width: `${currentCompletionRate}%`,
                      background: "linear-gradient(90deg, #f59e0b, #d97706)",
                    }}
                  />
                  {/* Dot */}
                  <div
                    className="absolute rounded-full"
                    style={{
                      width: 14,
                      height: 14,
                      top: -4,
                      left: `calc(${currentCompletionRate}% - 7px)`,
                      backgroundColor: "#d97706",
                      border: "2px solid #fff",
                      boxShadow: "0 1px 4px rgba(217,119,6,0.35)",
                    }}
                  />
                  {/* Target marker */}
                  <div
                    className="absolute"
                    style={{
                      width: 2,
                      height: 14,
                      top: -4,
                      left: `${targetRate}%`,
                      backgroundColor: "#16a34a",
                    }}
                  />
                </div>

                {/* Value labels */}
                <div className="flex items-center justify-between mt-2.5">
                  <div className="flex flex-col items-center">
                    <span style={{ fontSize: "14px", fontWeight: 700, color: "#d97706" }}>
                      {currentCompletionRate}%
                    </span>
                    <span style={{ fontSize: "10px", color: "#d97706", fontWeight: 500 }}>
                      Current
                    </span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span style={{ fontSize: "14px", fontWeight: 700, color: "#16a34a" }}>
                      {targetRate}%
                    </span>
                    <span style={{ fontSize: "10px", color: "#16a34a", fontWeight: 500 }}>
                      Target
                    </span>
                  </div>
                </div>
              </div>

              {/* Insight text */}
              <p
                style={{
                  fontSize: "11px",
                  color: "#475569",
                  lineHeight: "1.65",
                  margin: "10px 0 0 0",
                }}
              >
                This flow's completion rate ({currentCompletionRate}%) is below the target
                of {targetRate}%. Step 2 has {dropOffStep2}% drop-off — the highest in
                the flow. Adding format examples reduced drop-off by 22% in similar projects.
              </p>

              {/* Data provenance */}
              <p
                style={{
                  fontSize: "9px",
                  color: "#a0aec0",
                  margin: "6px 0 0 0",
                  lineHeight: "1.5",
                }}
              >
                Based on {sampleSize} comparable data-entry guidance flows, Jan
                2024 – Feb 2026.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer buttons */}
        <div className="flex items-center justify-between mt-3.5">
          <button
            onClick={onBack}
            className="flex items-center gap-1 cursor-pointer"
            style={{
              fontSize: "11px",
              fontWeight: 500,
              color: "#8896a6",
              background: "none",
              border: "none",
              padding: 0,
            }}
          >
            <ChevronLeft size={12} />
            Back
          </button>
          <button
            onClick={onContinue}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer"
            style={{
              fontSize: "11px",
              fontWeight: 500,
              color: "#fff",
              backgroundColor: AI.accent,
              border: "none",
            }}
          >
            Continue
            <ArrowRight size={11} />
          </button>
        </div>
      </div>
    </CardShell>
  );
}

function RegulationBlock({
  answers,
  onAnswer,
  onBack,
  onDismiss,
}: {
  answers: CompanionAnswers;
  onAnswer: (a: "yes" | "no" | "unsure") => void;
  onBack: () => void;
  onDismiss: () => void;
}) {
  return (
    <CardShell>
      <CompanionHeader
        title="AI Companion"
        subtitle="Step 2 of 3 — Content quality awareness"
        onDismiss={onDismiss}
      />
      <div className="px-4 pt-1 pb-4">
        <p
          style={{
            fontSize: "12px",
            color: "#374151",
            lineHeight: "1.6",
            margin: "8px 0 10px 0",
          }}
        >
          Are you aware of the Whatfix content standards for high-risk data entry steps?
        </p>
        <div className="flex flex-col gap-1.5">
          <OptionButton label="Yes" onClick={() => onAnswer("yes")} />
          <OptionButton label="No" onClick={() => onAnswer("no")} />
          <OptionButton label="Unsure" onClick={() => onAnswer("unsure")} />
        </div>
        <SourceCitations
          sources={[
            { label: "Whatfix Content Design Guide", type: "policy" },
            { label: "Whatfix Microcopy Standards", type: "policy" },
          ]}
        />
        <button
          onClick={onBack}
          className="flex items-center gap-1 mt-3 cursor-pointer"
          style={{
            fontSize: "11px",
            fontWeight: 500,
            color: "#8896a6",
            background: "none",
            border: "none",
            padding: 0,
          }}
        >
          <ChevronLeft size={12} />
          Back
        </button>
      </div>
    </CardShell>
  );
}

function RegulationBiBlock({
  answers,
  onAnswer,
  onBack,
  onDismiss,
}: {
  answers: CompanionAnswers;
  onAnswer: (a: "yes" | "no" | "unsure") => void;
  onBack: () => void;
  onDismiss: () => void;
}) {
  return (
    <CardShell>
      <CompanionHeader
        title="AI Companion"
        subtitle="Step 2 of 3 — User impact awareness"
        onDismiss={onDismiss}
      />
      <div className="px-4 pt-1 pb-4">
        <p
          style={{
            fontSize: "12px",
            color: "#374151",
            lineHeight: "1.6",
            margin: "8px 0 10px 0",
          }}
        >
          Is the 27% drop-off on Step 2 a critical issue that your guidance should address?
        </p>
        <div className="flex flex-col gap-1.5">
          <OptionButton label="Yes" onClick={() => onAnswer("yes")} />
          <OptionButton label="No" onClick={() => onAnswer("no")} />
          <OptionButton label="Unsure" onClick={() => onAnswer("unsure")} />
        </div>
        <SourceCitations
          sources={[
            { label: "Flow Analytics — Add Bank Details", type: "analytics" },
            { label: "Whatfix Benchmarks Report Q1 2026", type: "analytics" },
            { label: "Whatfix Content Design Guide", type: "policy" },
          ]}
        />
        <button
          onClick={onBack}
          className="flex items-center gap-1 mt-3 cursor-pointer"
          style={{
            fontSize: "11px",
            fontWeight: 500,
            color: "#8896a6",
            background: "none",
            border: "none",
            padding: 0,
          }}
        >
          <ChevronLeft size={12} />
          Back
        </button>
      </div>
    </CardShell>
  );
}

function NavigatePrompt({
  answers,
  onLearnMore,
  onBack,
  onDismiss,
}: {
  answers: CompanionAnswers;
  onLearnMore?: () => void;
  onBack: () => void;
  onDismiss: () => void;
}) {
  const [activeTab, setActiveTab] = useState<"patterns" | "peers">("patterns");

  const tabs: { id: "patterns" | "peers"; label: string }[] = [
    { id: "patterns", label: "Similar Projects" },
    { id: "peers", label: "Peer Approaches" },
  ];

  return (
    <CardShell width={380}>
      <CompanionHeader
        title="AI Companion"
        subtitle="Next — Review data & best practices"
        onDismiss={onDismiss}
      />
      <div className="px-4 pt-1 pb-4">
        {/* Summary block */}
        

        {/* Tab bar */}
        <div
          className="flex mt-3 rounded-lg overflow-hidden"
          style={{ border: "1px solid #e2e8f0", backgroundColor: "#f8fafc" }}
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex-1 py-2 cursor-pointer"
              style={{
                fontSize: "11px",
                fontWeight: activeTab === tab.id ? 600 : 500,
                color: activeTab === tab.id ? AI.accent : "#64748b",
                backgroundColor: activeTab === tab.id ? "#fff" : "transparent",
                border: "none",
                borderBottom: activeTab === tab.id
                  ? `2px solid ${AI.accent}`
                  : "2px solid transparent",
                transition: "all 0.15s ease",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          {activeTab === "patterns" && (
            <motion.div
              key="patterns"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
            >
              {/* Pattern from similar cases */}
              <div
                className="mt-3 px-3.5 py-3 rounded-lg"
                style={{
                  backgroundColor: "#f8fafc",
                  border: "1px solid #e8ebf0",
                }}
              >
                <div className="flex items-center gap-1.5 mb-2.5">
                  <TrendingUp
                    size={12}
                    style={{ color: "#6366f1", flexShrink: 0 }}
                  />
                  <span
                    style={{
                      fontSize: "10px",
                      fontWeight: 600,
                      color: "#6366f1",
                      textTransform: "uppercase" as const,
                      letterSpacing: "0.04em",
                    }}
                  >
                    Pattern from similar projects
                  </span>
                </div>

                <p
                  style={{
                    fontSize: "12px",
                    color: "#475569",
                    lineHeight: "1.7",
                    margin: 0,
                  }}
                >
                  In <span style={{ fontWeight: 600, color: "#1e293b" }}>73%</span>{" "}
                  of similar data-entry guidance projects, content specialists who
                  reviewed analytics before designing had{" "}
                  <span style={{ fontWeight: 600, color: "#1e293b" }}>
                    42% fewer post-publish revisions
                  </span>
                  .
                </p>
                <p
                  style={{
                    fontSize: "10.5px",
                    color: "#94a3b8",
                    lineHeight: "1.5",
                    margin: "10px 0 0 0",
                    fontStyle: "italic",
                  }}
                >
                  Based on 186 comparable onboarding flows, Jan 2024 – Feb 2026
                </p>
              </div>
            </motion.div>
          )}

          {activeTab === "peers" && (
            <motion.div
              key="peers"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
            >
              {/* How Peers Handled Similar Projects */}
              <div className="mt-3 flex flex-col gap-2.5">
                {/* Most common approach */}
                <div
                  className="rounded-lg px-4 py-3.5"
                  style={{
                    backgroundColor: "#f8faff",
                    borderLeft: "3px solid #818cf8",
                  }}
                >
                  <p
                    style={{
                      fontSize: "12px",
                      fontWeight: 700,
                      color: "#1e293b",
                      margin: "0 0 6px 0",
                    }}
                  >
                    Most common approach:
                  </p>
                  <p
                    style={{
                      fontSize: "11.5px",
                      color: "#475569",
                      lineHeight: "1.65",
                      margin: 0,
                    }}
                  >
                    62% of content specialists added format examples and error recovery before publishing guidance for data-entry steps.
                  </p>
                </div>

                {/* Alternative approach */}
                <div
                  className="rounded-lg px-4 py-3.5"
                  style={{
                    backgroundColor: "#f8faff",
                    borderLeft: "3px solid #818cf8",
                  }}
                >
                  <p
                    style={{
                      fontSize: "12px",
                      fontWeight: 700,
                      color: "#1e293b",
                      margin: "0 0 6px 0",
                    }}
                  >
                    Alternative approach:
                  </p>
                  <p
                    style={{
                      fontSize: "11.5px",
                      color: "#475569",
                      lineHeight: "1.65",
                      margin: 0,
                    }}
                  >
                    28% used a checklist pattern instead of tooltips when the step had 3+ mandatory fields, reducing user confusion by 18%.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Learn More button */}
        {onLearnMore && (
          <button
            onClick={onLearnMore}
            className="mt-3.5 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md cursor-pointer"
            style={{
              fontSize: "11.5px",
              fontWeight: 500,
              color: AI.accent,
              backgroundColor: "#fff",
              border: `1px solid ${AI.borderLight}`,
            }}
          >
            <BookOpen size={13} />
            Learn More
          </button>
        )}

        {/* Back */}
        <button
          onClick={onBack}
          className="flex items-center gap-1 mt-3 cursor-pointer"
          style={{
            fontSize: "11px",
            fontWeight: 500,
            color: "#8896a6",
            background: "none",
            border: "none",
            padding: 0,
          }}
        >
          <ChevronLeft size={12} />
          Back
        </button>
      </div>
    </CardShell>
  );
}

/* ══════════════════════════════════════════════
   EVIDENCE REVIEW CHECKLIST — document review gate
   ══════════════════════════════════════���═══════ */

const REVIEW_ITEMS = [
  {
    id: "analytics-review",
    doc: "Flow Analytics — Step-Level Drop-off",
    lookFor:
      "Which step has the highest drop-off? What does the data suggest about why users are abandoning?",
  },
  {
    id: "past-learner-patterns",
    doc: "Past Learner Patterns — Data Entry Guidance",
    lookFor:
      "What mistakes did past learners make on similar assignments? Did they include format examples and error recovery?",
  },
  {
    id: "content-standards",
    doc: "Whatfix Content Standards — Microcopy Guidelines",
    lookFor:
      "Does your microcopy meet the ≤140 character limit? Does it start with an action verb and include a format example?",
  },
];

function EvidenceReviewChecklist({
  answers,
  onCheckToggle,
  onContinue,
  onLearnMore,
  onBack,
  onDismiss,
}: {
  answers: CompanionAnswers;
  onCheckToggle: (checks: string[]) => void;
  onContinue: () => void;
  onLearnMore?: () => void;
  onBack: () => void;
  onDismiss: () => void;
}) {
  const checked = answers.reviewChecks ?? [];
  const allChecked = checked.length === REVIEW_ITEMS.length;

  const toggle = (id: string) => {
    const next = checked.includes(id)
      ? checked.filter((c) => c !== id)
      : [...checked, id];
    onCheckToggle(next);
  };

  return (
    <CardShell width={370}>
      <CompanionHeader
        title="Evidence Review"
        subtitle="Before you build — review the data"
        onDismiss={onDismiss}
      />
      <div className="px-4 pt-1 pb-4">
        <div
          className="mt-2 px-3 py-2 rounded"
          style={{
            backgroundColor: AI.bg,
            border: `1px solid ${AI.borderLight}`,
          }}
        >
          <p
            style={{
              fontSize: "11px",
              color: "#4a5568",
              lineHeight: "1.55",
              margin: 0,
            }}
          >
            Take a moment to review each reference below. For each, consider the
            question — there's no single right answer, but these are the details
            that will shape your intervention design.
          </p>
        </div>

        <div className="flex flex-col gap-0.5 mt-3">
          {REVIEW_ITEMS.map((item) => {
            const isChecked = checked.includes(item.id);
            return (
              <button
                key={item.id}
                onClick={() => toggle(item.id)}
                className="flex items-start gap-2.5 px-2.5 py-2 rounded cursor-pointer text-left transition-colors"
                style={{
                  backgroundColor: isChecked ? "#f0fdf4" : "#fafbfc",
                  border: `1px solid ${
                    isChecked ? "#bbf7d0" : "#edf2f7"
                  }`,
                }}
              >
                <div
                  className="mt-0.5 flex items-center justify-center shrink-0 rounded"
                  style={{
                    width: 16,
                    height: 16,
                    border: isChecked
                      ? "none"
                      : "1.5px solid #cbd5e0",
                    backgroundColor: isChecked ? "#22c55e" : "#fff",
                    transition: "all 0.2s",
                  }}
                >
                  {isChecked && (
                    <CheckCircle2
                      size={14}
                      style={{ color: "#fff" }}
                      strokeWidth={2.5}
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 600,
                      color: isChecked ? "#16a34a" : "#2a3f5f",
                      display: "block",
                      textDecoration: isChecked
                        ? "line-through"
                        : "none",
                      opacity: isChecked ? 0.7 : 1,
                      transition: "all 0.2s",
                    }}
                  >
                    {item.doc}
                  </span>
                  {!isChecked && (
                    <span
                      style={{
                        fontSize: "10px",
                        color: "#8896a6",
                        lineHeight: "1.5",
                        display: "block",
                        marginTop: 2,
                      }}
                    >
                      {item.lookFor}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Progress indicator */}
        <div className="flex items-center gap-2 mt-3">
          <div
            className="flex-1 h-1 rounded-full overflow-hidden"
            style={{ backgroundColor: "#edf2f7" }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${(checked.length / REVIEW_ITEMS.length) * 100}%`,
                backgroundColor: allChecked ? "#22c55e" : AI.accent,
              }}
            />
          </div>
          <span
            style={{
              fontSize: "10px",
              fontWeight: 500,
              color: allChecked ? "#16a34a" : "#a0aec0",
            }}
          >
            {checked.length}/{REVIEW_ITEMS.length}
          </span>
        </div>

        <button
          onClick={onContinue}
          disabled={!allChecked}
          className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md transition-opacity"
          style={{
            fontSize: "11.5px",
            fontWeight: 500,
            color: "#fff",
            backgroundColor: allChecked ? AI.accent : "#c4c9d4",
            border: "none",
            cursor: allChecked ? "pointer" : "not-allowed",
            opacity: allChecked ? 1 : 0.6,
          }}
        >
          {allChecked
            ? "Continue — Share your assessment"
            : `Review ${REVIEW_ITEMS.length - checked.length} more to continue`}
          {allChecked && <ArrowRight size={13} />}
        </button>

        {onLearnMore && (
          <button
            onClick={onLearnMore}
            className="mt-2 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md cursor-pointer"
            style={{
              fontSize: "11px",
              fontWeight: 500,
              color: AI.accent,
              backgroundColor: "#fff",
              border: `1px solid ${AI.borderLight}`,
            }}
          >
            <BookOpen size={12} />
            Learn More — Supplementary Context
          </button>
        )}

        <button
          onClick={onBack}
          className="flex items-center gap-1 mt-3 cursor-pointer"
          style={{
            fontSize: "11px",
            fontWeight: 500,
            color: "#8896a6",
            background: "none",
            border: "none",
            padding: 0,
          }}
        >
          <ChevronLeft size={12} />
          Back
        </button>
      </div>
    </CardShell>
  );
}

function ThinkingPause() {
  return (
    <motion.div
      initial={enter}
      animate={visible}
      exit={exit}
      transition={spring}
      style={{ ...FLOAT_STYLE, pointerEvents: "auto" as const }}
    >
      <div
        className="rounded-lg px-4 py-3 flex items-center gap-3"
        style={{
          background: "#ffffff",
          borderLeft: `3px solid ${AI.accent}`,
          borderTop: "1px solid #eef0f4",
          borderRight: "1px solid #eef0f4",
          borderBottom: "1px solid #eef0f4",
          boxShadow:
            "0 2px 12px rgba(99, 102, 241, 0.06), 0 1px 3px rgba(0,0,0,0.03)",
        }}
      >
        <Sparkles size={12} style={{ color: AI.accent }} />
        <span style={{ fontSize: "11px", color: "#8896a6" }}>
          Reviewing your responses…
        </span>
        <div className="flex gap-1 ml-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-1 h-1 rounded-full"
              style={{ backgroundColor: AI.accentLight }}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{
                duration: 1,
                repeat: Infinity,
                delay: i * 0.2,
              }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function RecommendationCard({
  answers,
  onReviewQuality,
  onEscalate,
  onDismiss,
}: {
  answers: CompanionAnswers;
  onReviewQuality: () => void;
  onEscalate: () => void;
  onDismiss: () => void;
}) {
  return (
    <CardShell width={340}>
      <CompanionHeader
        title="AI Companion"
        subtitle="Evidence review complete"
        onDismiss={onDismiss}
      />
      <div className="px-4 pt-1 pb-4">
        <div
          className="mt-2 px-3 py-2.5 rounded"
          style={{
            backgroundColor: "#fffbeb",
            border: "1px solid #fef3c7",
          }}
        >
          <p
            style={{
              fontSize: "11.5px",
              color: "#92400e",
              lineHeight: "1.6",
              margin: 0,
            }}
          >
            Content quality gaps detected. Consider peer review before publishing this guidance.
          </p>
        </div>

        <SourceCitations
          sources={[
            { label: "Whatfix Content Design Guide", type: "policy" },
            {
              label: "Whatfix Analytics — Abandonment Data",
              type: "analytics",
            },
            { label: "Certification QA Checklist", type: "evidence" },
          ]}
        />

        <div className="flex items-center gap-2 mt-3.5">
          <button
            onClick={onReviewQuality}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer"
            style={{
              fontSize: "11px",
              fontWeight: 500,
              color: "#fff",
              backgroundColor: AI.accent,
              border: "none",
            }}
          >
            <Scale size={11} />
            Review Content Quality
          </button>
          <button
            onClick={onEscalate}
            className="flex items-center gap-1 px-3 py-1.5 rounded-md cursor-pointer"
            style={{
              fontSize: "11px",
              fontWeight: 500,
              color: AI.text,
              backgroundColor: AI.bg,
              border: `1px solid ${AI.borderLight}`,
            }}
          >
            <Users2 size={11} />
            Request Peer Review
          </button>
        </div>
      </div>
    </CardShell>
  );
}

/* ══════════════════════════════════════════════
   APPLICATION CHECK — Applying what was learned
   ══════════════════════════════════════════════ */

const APPLICATION_ITEMS = [
  {
    id: "content-standards-applied",
    text: "Applied Whatfix content standards to microcopy",
  },
  {
    id: "analytics-reviewed",
    text: "Reviewed drop-off analytics and addressed high-risk step",
  },
  {
    id: "error-recovery-added",
    text: "Added error recovery guidance for data entry fields",
  },
  {
    id: "testing-completed",
    text: "Tested flow in staging with real users",
  },
];

function ApplicationCard({
  answers,
  faultPercent,
  onCheckToggle,
  onComplete,
  onDismiss,
}: {
  answers: CompanionAnswers;
  faultPercent: number;
  onCheckToggle: (checks: string[]) => void;
  onComplete: () => void;
  onDismiss: () => void;
}) {
  const [checked, setChecked] = useState<string[]>(
    answers.applicationChecks || []
  );
  const [peerOpen, setPeerOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<"peers" | "checklist">("peers");

  const toggle = (id: string) => {
    const next = checked.includes(id)
      ? checked.filter((c) => c !== id)
      : [...checked, id];
    setChecked(next);
    onCheckToggle(next);
  };

  const allChecked = checked.length === APPLICATION_ITEMS.length;

  const APP_TABS: { id: "peers" | "checklist"; label: string }[] = [
    { id: "peers", label: "Peer Insights" },
    { id: "checklist", label: `Checklist (${checked.length}/${APPLICATION_ITEMS.length})` },
  ];

  return (
    <CardShell width={350}>
      <CompanionHeader
        title="AI Companion"
        subtitle="Apply what you reviewed"
        onDismiss={onDismiss}
      />
      <div className="px-4 pt-1 pb-4">
        {/* ── Tab bar ── */}
        <div
          className="flex gap-0 mb-3"
          style={{
            borderBottom: "1px solid #e5e7eb",
          }}
        >
          {APP_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="px-3 py-1.5 cursor-pointer"
              style={{
                fontSize: "10.5px",
                fontWeight: activeTab === tab.id ? 600 : 400,
                color: activeTab === tab.id ? AI.accent : "#8896a6",
                background: "none",
                border: "none",
                borderBottom: activeTab === tab.id
                  ? `2px solid ${AI.accent}`
                  : "2px solid transparent",
                marginBottom: "-1px",
                transition: "all 0.15s ease",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Peer Insights tab ── */}
        {activeTab === "peers" && (
          <div>
            {/* Collapsible header */}
            <button
              onClick={() => setPeerOpen(!peerOpen)}
              className="flex items-center gap-2.5 w-full cursor-pointer mb-3"
              style={{
                background: "none",
                border: "none",
                padding: 0,
              }}
            >
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: AI.bg, border: `1px solid ${AI.border}` }}
              >
                <Users size={14} style={{ color: AI.accent }} />
              </span>
              <span
                className="flex-1 text-left"
                style={{ fontSize: "12.5px", fontWeight: 600, color: "#1e293b" }}
              >
                How Past Learners Approached This
              </span>
              <motion.span
                animate={{ rotate: peerOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown size={14} style={{ color: "#94a3b8" }} />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {peerOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  style={{ overflow: "hidden" }}
                >
                  <div className="flex flex-col gap-2.5">
                    {/* Most common approach */}
                    <div
                      className="rounded-lg px-3.5 py-3"
                      style={{
                        backgroundColor: "#f1f0fb",
                        borderLeft: `3px solid ${AI.accent}`,
                      }}
                    >
                      <p
                        style={{
                          fontSize: "11.5px",
                          fontWeight: 600,
                          color: "#1e293b",
                          margin: "0 0 4px 0",
                        }}
                      >
                        Most common approach:
                      </p>
                      <p
                        style={{
                          fontSize: "11px",
                          color: "#475569",
                          margin: 0,
                          lineHeight: "1.6",
                        }}
                      >
                        68% of past learners added format examples and error recovery
                        guidance before publishing, reducing post-publish revisions
                        by 41%.
                      </p>
                    </div>

                    {/* Alternative approach */}
                    <div
                      className="rounded-lg px-3.5 py-3"
                      style={{
                        backgroundColor: "#f1f0fb",
                        borderLeft: `3px solid #a5b4fc`,
                      }}
                    >
                      <p
                        style={{
                          fontSize: "11.5px",
                          fontWeight: 600,
                          color: "#1e293b",
                          margin: "0 0 4px 0",
                        }}
                      >
                        Alternative approach:
                      </p>
                      <p
                        style={{
                          fontSize: "11px",
                          color: "#475569",
                          margin: 0,
                          lineHeight: "1.6",
                        }}
                      >
                        22% used a checklist pattern instead of individual tooltips
                        for steps with 3+ mandatory fields, reducing user confusion
                        by 18%.
                      </p>
                    </div>
                  </div>

                  {/* Data provenance */}
                  <p
                    style={{
                      fontSize: "9px",
                      color: "#a0aec0",
                      margin: "8px 0 0 0",
                      lineHeight: "1.5",
                    }}
                  >
                    Based on 186 comparable data-entry guidance projects, Jan 2024 – Feb 2026.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* ── Checklist tab ── */}
        {activeTab === "checklist" && (
          <div>
            <p
              style={{
                fontSize: "11.5px",
                color: "#374151",
                lineHeight: "1.6",
                margin: "0 0 8px 0",
              }}
            >
              Before finalizing, confirm you've applied these insights:
            </p>

            <div className="flex flex-col gap-1.5">
              {APPLICATION_ITEMS.map((item) => {
                const isChecked = checked.includes(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => toggle(item.id)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-md cursor-pointer text-left w-full"
                    style={{
                      fontSize: "11px",
                      color: isChecked ? "#166534" : "#4a5568",
                      backgroundColor: isChecked ? "#f0fdf4" : "#f9fafb",
                      border: `1px solid ${isChecked ? "#bbf7d0" : "#e5e7eb"}`,
                      transition: "all 0.15s ease",
                    }}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded shrink-0 flex items-center justify-center"
                      style={{
                        backgroundColor: isChecked ? "#16a34a" : "transparent",
                        border: `1.5px solid ${isChecked ? "#16a34a" : "#cbd5e1"}`,
                      }}
                    >
                      {isChecked && (
                        <CheckCircle2 size={9} style={{ color: "#fff" }} />
                      )}
                    </span>
                    {item.text}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mt-3.5">
          <span style={{ fontSize: "10px", color: "#a0aec0" }}>
            {checked.length}/{APPLICATION_ITEMS.length} confirmed
          </span>
          <button
            onClick={onComplete}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer"
            style={{
              fontSize: "11px",
              fontWeight: 500,
              color: allChecked ? "#fff" : AI.text,
              backgroundColor: allChecked ? "#16a34a" : AI.bg,
              border: allChecked ? "none" : `1px solid ${AI.borderLight}`,
              transition: "all 0.2s ease",
            }}
          >
            <ClipboardCheck size={11} />
            {allChecked ? "Complete Review" : "Finish Later"}
          </button>
        </div>
      </div>
    </CardShell>
  );
}

/* ══════════════════════════════════════════════
   GENERIC — Single-stage nudge → card
   ══════════════════════════════════════════════ */

/* ── Dismissal reason options ────────────────── */
const DISMISSAL_REASONS = [
  { id: "know", label: "I already know this" },
  { id: "not-relevant", label: "Not relevant to this case" },
  { id: "later", label: "I'll review this later" },
  { id: "incorrect", label: "This suggestion seems incorrect" },
] as const;

function NudgePill({
  text,
  primaryLabel,
  onPrimary,
  onDismiss,
}: {
  text: string;
  primaryLabel: string;
  onPrimary: () => void;
  onDismiss: (reason?: string) => void;
}) {
  const [showDismissalOptions, setShowDismissalOptions] = useState(false);

  const handleDismissWithReason = (reasonId?: string) => {
    console.log("Nudge dismissed with reason:", { text, reason: reasonId });
    onDismiss(reasonId);
  };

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
          maxWidth: 350,
          pointerEvents: "auto",
        }}
      >
        <div className="px-4 py-3.5 flex items-start gap-3">
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: AI.bg }}
          >
            <Sparkles size={12} style={{ color: AI.accent }} />
          </div>
          <div className="flex-1 min-w-0">
            <p
              style={{
                fontSize: "12px",
                color: "#4a5568",
                lineHeight: "1.55",
                margin: 0,
              }}
            >
              {text}
            </p>
            <div className="flex items-center gap-3 mt-3">
              <button
                onClick={onPrimary}
                className="px-3 py-1.5 rounded-md cursor-pointer"
                style={{
                  fontSize: "11px",
                  fontWeight: 500,
                  color: "#fff",
                  backgroundColor: AI.accent,
                  border: "none",
                }}
              >
                {primaryLabel}
              </button>
              {!showDismissalOptions ? (
                <button
                  onClick={() => setShowDismissalOptions(true)}
                  className="px-2 py-1.5 rounded-md cursor-pointer"
                  style={{
                    fontSize: "11px",
                    color: "#8896a6",
                    backgroundColor: "transparent",
                    border: "none",
                  }}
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
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function GenericNudge({
  text,
  onReview,
  onDismiss,
}: {
  text: string;
  onReview: () => void;
  onDismiss: (reason?: string) => void;
}) {
  return (
    <NudgePill
      text={text}
      primaryLabel="Tell me more"
      onPrimary={onReview}
      onDismiss={onDismiss}
    />
  );
}

function ContextCard({
  hint,
  onDismiss,
  onOpenTaskList,
}: {
  hint: TabHint;
  onDismiss: () => void;
  onOpenTaskList?: () => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [showWhyExpanded, setShowWhyExpanded] = useState(false);
  const hasBullets = hint.contextBullets && hint.contextBullets.length > 0;
  const hasParagraph = !!hint.contextParagraph;

  return (
    <motion.div
      initial={enter}
      animate={visible}
      exit={exit}
      transition={spring}
      style={{ ...FLOAT_STYLE, width: 370, pointerEvents: "auto" }}
    >
      <div
        className="rounded-xl overflow-hidden"
        style={{
          background: "#ffffff",
          border: "1px solid #e8ebf0",
          boxShadow:
            "0 4px 24px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.03)",
        }}
      >
        {/* Header */}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="w-full px-4 py-3.5 flex items-center gap-3 cursor-pointer"
          style={{
            background: collapsed ? "#fafbfc" : "transparent",
            border: "none",
            borderBottom: collapsed ? "none" : "1px solid #f0f2f5",
            textAlign: "left",
            transition: "background-color 0.15s ease",
          }}
        >
          {/* Target / bullseye icon */}
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
            style={{
              background: "linear-gradient(135deg, #fef9c3 0%, #fde68a 100%)",
              border: "1px solid #fcd34d",
            }}
          >
            <div
              className="w-4 h-4 rounded-full flex items-center justify-center"
              style={{
                border: "2px solid #92400e",
              }}
            >
              <div
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: "#92400e" }}
              />
            </div>
          </div>
          <span
            className="flex-1"
            style={{
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}
          >
            {hint.title}
          </span>
          <ChevronRight
            size={16}
            style={{
              color: "#9ca3af",
              transform: collapsed ? "rotate(0deg)" : "rotate(90deg)",
              transition: "transform 0.2s ease",
              flexShrink: 0,
            }}
          />
        </button>

        {/* Expandable content */}
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="overflow-hidden"
            >
              <div className="px-5 pt-3 pb-4">
                {/* Why am I seeing this? - Always visible transparency section */}
                <div 
                  className="mb-2.5 rounded px-2 py-1.5"
                  style={{
                    border: "1px solid #e0e7ff",
                    backgroundColor: "#f5f7ff",
                  }}
                >
                  <div className="flex items-start gap-1.5 mb-1.5">
                    <Info size={12} style={{ color: AI.accent, flexShrink: 0, marginTop: 1 }} />
                    <div className="flex-1">
                      <p
                        style={{
                          fontSize: "10px",
                          fontWeight: 600,
                          color: "#4f46e5",
                          margin: "0 0 4px 0",
                        }}
                      >
                        Why am I seeing this?
                      </p>
                      <p
                        style={{
                          fontSize: "10.5px",
                          color: "#374151",
                          margin: 0,
                          lineHeight: "1.4",
                        }}
                      >
                        Historical data from past learners is relevant to your current task.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 mt-1.5">
                    {hint.tenureBucket && (
                      null
                    )}
                    
                    {hint.knowledgeRecency && (
                      <div
                        style={{
                          fontSize: "9px",
                          color: "#64748b",
                        }}
                      >
                        Last trained: {hint.knowledgeRecency.daysSince} days ago ({hint.knowledgeRecency.topic})
                      </div>
                    )}
                  </div>
                </div>

                {/* Historical Learner Signal */}
                <div 
                  className="mb-4 rounded-lg px-3 py-2.5"
                  style={{
                    border: "1px solid #fef3c7",
                    backgroundColor: "#fffbeb",
                  }}
                >
                  <p
                    style={{
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "#92400e",
                      margin: "0 0 8px 0",
                    }}
                  >
                    Historical Learner Signal
                  </p>
                  <p
                    style={{
                      fontSize: "12px",
                      color: "#78350f",
                      margin: 0,
                      lineHeight: "1.5",
                    }}
                  >
                    Past learners working on similar data-entry guidance frequently missed validation steps and error recovery paths. Flows without format examples had 22% higher drop-off, and missing error recovery was the #1 cause of certification revision requests.
                  </p>
                </div>

                {/* Context paragraph with bold highlight */}
                {hasParagraph && (
                  <div className="mb-4">
                    <p
                      style={{
                        fontSize: "13px",
                        color: "#111827",
                        fontWeight: 600,
                        margin: 0,
                      }}
                    >
                      Practical Tips for Implementing this knowledge
                    </p>
                  </div>
                )}

                {/* Bullet points with bold key phrases */}
                {hasBullets && (
                  <div className="flex flex-col gap-2.5">
                    {hint.contextBullets!.map((bullet, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <div
                          className="w-2 h-2 rounded-full shrink-0 mt-1.5"
                          style={{ backgroundColor: "#d97706" }}
                        />
                        <p
                          style={{
                            fontSize: "11px",
                            color: "#374151",
                            lineHeight: "1.5",
                            margin: 0,
                          }}
                        >
                          <span style={{ fontWeight: 700, color: "#111827" }}>
                            {bullet.bold}
                          </span>
                          {bullet.rest}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Fallback to plain lines if no structured content */}
                {!hasParagraph && !hasBullets && (
                  <div className="flex flex-col gap-2.5">
                    {hint.lines.map((line, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <div
                          className="w-2 h-2 rounded-full shrink-0 mt-1.5"
                          style={{ backgroundColor: "#d97706" }}
                        />
                        <p
                          style={{
                            fontSize: "13px",
                            color: "#374151",
                            lineHeight: "1.55",
                            margin: 0,
                          }}
                        >
                          {line}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <SourceCitations sources={hint.sources} />
              </div>

              <div
                className="px-5 py-2.5 flex items-center justify-between gap-2"
                style={{ borderTop: "1px solid #f0f2f5" }}
              >
                <button
                  onClick={onOpenTaskList}
                  className="px-3 py-1.5 rounded-md cursor-pointer"
                  style={{
                    fontSize: "11px",
                    fontWeight: 500,
                    color: "#6366f1",
                    backgroundColor: "#eef2ff",
                    border: "1px solid #c7d2fe",
                  }}
                >
                  More Info
                </button>
                <button
                  onClick={onDismiss}
                  className="px-3 py-1.5 rounded-md cursor-pointer"
                  style={{
                    fontSize: "11px",
                    fontWeight: 500,
                    color: "#6b7280",
                    backgroundColor: "#f3f4f6",
                    border: "1px solid #e5e7eb",
                  }}
                >
                  Dismiss
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
