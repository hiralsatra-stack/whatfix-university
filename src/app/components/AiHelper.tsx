import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Send,
  X,
  FileText,
  MessageCircle,
  Settings,
  ListChecks,
  CheckCircle2,
  Circle,
  ShieldCheck,
  BookOpen,
  Play,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  AlertCircle,
  Trash2,
} from "lucide-react";
import type { CompanionStage, CompanionAnswers } from "./LearningMoment";
import { CompanionReviewPanel, CitationBadge } from "./LearningMoment";
import type { InsightSensitivity } from "./LearningMoment";

/* ─────────────────────────────────────────────
   AI Companion — floating overlay FAB

   • When companion flow is active → FAB shows
     status badge, click opens review of selections
   • When companion is complete → opens review panel
   • Otherwise → opens AI chat
   • Only one panel open at a time
   ───────────────────────────────────────────── */

const AI = {
  accent: "#6366f1",
  accentLight: "#818cf8",
  bg: "#eef2ff",
  bgSubtle: "#f5f3ff",
  border: "#c7d2fe",
  text: "#3730a3",
  textMuted: "#6366f1",
} as const;

/* ── Source-cited response model ───────────── */
interface AiSource {
  label: string;
  type: "regulation" | "policy" | "endorsement" | "evidence" | "analytics";
}

interface AiResponse {
  text: string;
  sources: AiSource[];
}

interface Message {
  id: string;
  role: "user" | "ai";
  text: string;
  sources?: AiSource[];
}

/* ═══════════════════════════════════════════════
   PROCEDURAL TASK MODEL
   ═══════════════════════════════════════════════ */
interface LmsContent {
  title: string;
  snippet: string;
  checklist?: string[];
  regulation?: string;
}

interface ProceduralTask {
  id: string;
  label: string;
  tab: string;
  required: boolean;
  compliance?: boolean;
  description?: string;
  lmsContent?: LmsContent;
  dapFlowId?: string;
}

/* ── Task Feedback Modal ──────────────────── */
interface TaskFeedback {
  taskId: string;
  taskLabel: string;
  feedbackType: "update" | "delete";
  reason: string;
}

const ALL_TASKS: ProceduralTask[] = [
  /* ── Phase 1: Planning & Goal Definition ──────── */
  { 
    id: "t-01", 
    label: "Define user goal + success criteria for this step", 
    tab: "content", 
    required: true, 
    description: "What does the user need to accomplish? What does success look like for 'Add Bank Details'?",
    lmsContent: {
      title: "Defining User Goals for Guidance",
      snippet: "Every guidance flow should start with a clear user goal. For 'Add Bank Details', the goal is: user enters correct banking information on the first attempt without needing to contact support.",
      checklist: [
        "User goal is specific and measurable",
        "Success criteria defined (e.g., completion rate >85%)",
        "Failure modes identified (wrong format, abandonment, errors)"
      ]
    },
    dapFlowId: "goal-definition-wizard"
  },
  { 
    id: "t-02", 
    label: "Identify exact friction point(s) and root cause", 
    tab: "content", 
    required: true, 
    compliance: true, 
    description: "Where do users struggle? Why? Use analytics and user feedback to pinpoint the friction.",
    lmsContent: {
      title: "Friction Point Analysis",
      snippet: "Bank details entry has 3 common friction points: (1) users don't know where to find their routing number, (2) account number format varies by bank, (3) no confirmation that entry is correct before submission.",
      regulation: "Whatfix Best Practice: Always validate friction points with data (analytics, support tickets, user testing) before designing guidance. Don't assume — verify."
    }
  },

  /* ── Phase 2: Content Design ── */
  { 
    id: "t-03", 
    label: "Choose intervention type (tooltip, checklist, smart tip, popup)", 
    tab: "editor", 
    required: true, 
    description: "Match the intervention pattern to the task type. Data entry → field-level tooltips + format examples.",
    lmsContent: {
      title: "Intervention Pattern Selection",
      snippet: "For data-entry steps, the recommended pattern is: field-level tooltip with format example. Avoid popups for inline fields (they block the form). Use checklists only when there are 3+ sequential sub-tasks.",
      checklist: [
        "Task type identified (data entry, navigation, decision)",
        "Intervention pattern matches task complexity",
        "Mobile responsiveness considered",
        "Accessibility requirements checked"
      ]
    },
    dapFlowId: "intervention-selector"
  },
  { 
    id: "t-04", 
    label: "Draft microcopy (≤140 chars, action verb first)", 
    tab: "editor", 
    required: true, 
    compliance: true, 
    description: "Write clear, concise guidance text. Start with an action verb. Include a format example for data entry.",
    lmsContent: {
      title: "Microcopy Writing Standards",
      snippet: "Good microcopy: 'Enter your 9-digit routing number. Find it at the bottom-left of your check.' Bad microcopy: 'Please input the routing transit number as provided by your financial institution.'",
      regulation: "Whatfix Content Standard: All microcopy must be ≤140 characters, start with an action verb, include format examples for data fields, and avoid jargon.",
      checklist: [
        "Starts with action verb (Enter, Select, Click)",
        "≤140 characters",
        "Includes format example for data fields",
        "No jargon or technical terms",
        "Tested for clarity with non-expert"
      ]
    }
  },

  /* ── Phase 3: Error Handling ── */
  { 
    id: "t-05", 
    label: "Add format example / input hint", 
    tab: "editor", 
    required: true, 
    description: "Show users what correct input looks like. Format: placeholder text, visual example, or inline hint.",
    lmsContent: {
      title: "Format Examples & Input Hints",
      snippet: "For bank account fields: show placeholder '123456789' in the field. For routing numbers: add a visual showing where to find it on a check. Always use realistic but fake data in examples.",
      checklist: [
        "Placeholder text shows expected format",
        "Visual hint for hard-to-find information",
        "Example uses realistic but fake data",
        "Hint is visible without hovering (for accessibility)"
      ]
    },
    dapFlowId: "format-hint-builder"
  },
  { 
    id: "t-06", 
    label: "Add error recovery guidance", 
    tab: "editor", 
    required: true, 
    compliance: true, 
    description: "What happens when users enter wrong data? Provide clear error messages + fix instructions.",
    lmsContent: {
      title: "Error Recovery Pattern Design",
      snippet: "Error recovery pattern: (1) Acknowledge the error clearly, (2) Explain what went wrong, (3) Show how to fix it, (4) Provide example of correct input. Steps without error recovery have 34% higher abandonment.",
      regulation: "Whatfix Quality Standard: Every high-risk step MUST include error recovery guidance. Omitting this is a certification failure criterion.",
      checklist: [
        "Error message is specific (not generic 'invalid input')",
        "Fix instructions are actionable",
        "Example of correct input provided",
        "Recovery path tested with real error scenarios"
      ]
    }
  },

  /* ── Phase 4: Validation & Testing ── */
  { 
    id: "t-07", 
    label: "Validate with SME / HR policy owner", 
    tab: "analytics", 
    required: true, 
    description: "Confirm content accuracy with a subject matter expert. Bank details format rules, policy requirements.",
    lmsContent: {
      title: "SME Validation Checklist",
      snippet: "Before publishing guidance for sensitive workflows, validate with the process owner. For bank details: confirm format rules with Payroll, verify field labels match the current UI, and get sign-off on error messages.",
      checklist: [
        "Content reviewed by process owner / SME",
        "Field labels match current application UI",
        "Format rules verified against policy",
        "Error messages approved by compliance"
      ]
    }
  },

  /* ── Phase 5: Testing & Measurement ── */
  { 
    id: "t-08", 
    label: "Test in staging with 1–2 users", 
    tab: "analytics", 
    required: true, 
    description: "Run the flow with real users in staging. Observe where they hesitate, miss steps, or get confused.",
    lmsContent: {
      title: "User Testing Protocol",
      snippet: "Test with 1-2 users who match your target audience. Ask them to complete the task while thinking aloud. Note: where they pause, what they click first, if they read the tooltip, and if they can recover from errors.",
      checklist: [
        "2+ test users from target audience",
        "Think-aloud protocol used",
        "Completion time recorded",
        "Error recovery paths tested",
        "Feedback documented"
      ]
    },
    dapFlowId: "staging-test-runner"
  },
  { 
    id: "t-09", 
    label: "Review analytics (completion rate, drop-off points)", 
    tab: "analytics", 
    required: true, 
    description: "Check flow analytics: completion rate target >85%, identify any drop-off steps for iteration.",
    lmsContent: {
      title: "Analytics Review Guide",
      snippet: "Key metrics: Flow completion rate (target: >85%), step-level drop-off (flag any step with >15% drop-off), time-to-complete (benchmark against unguided flow), and error rate per step.",
      checklist: [
        "Overall completion rate meets target (>85%)",
        "No step has >15% drop-off",
        "Error rate per step < 5%",
        "Analytics tracking fires correctly on all steps"
      ]
    }
  },

  /* ── Phase 6: Governance & Maintenance ── */
  { 
    id: "t-10", 
    label: "Set maintenance reminder & assign governance owner", 
    tab: "settings", 
    required: true, 
    compliance: true, 
    description: "Content goes stale. Set a 90-day review reminder and assign an owner responsible for updates.",
    lmsContent: {
      title: "Content Governance Setup",
      snippet: "All published guidance must have: (1) a maintenance schedule (recommended: every 90 days), (2) an assigned governance owner, (3) a version history, (4) a process for flagging outdated content.",
      regulation: "Whatfix Governance Policy: Published content without an assigned governance owner and maintenance schedule will be auto-flagged for review after 90 days.",
      checklist: [
        "Governance owner assigned",
        "Maintenance reminder set (90-day cycle)",
        "Version history documented",
        "Flag-for-review process explained to owner"
      ]
    },
    dapFlowId: "governance-setup"
  },
];

const TAB_LABELS: Record<string, string> = {
  content: "Content",
  editor: "Editor",
  analytics: "Analytics",
  widgets: "Widgets",
  style: "Style",
  tags: "Tags",
  settings: "Settings",
};

/* ── Contextual guidance per tab ──────────── */
interface ContextualGuidance {
  tip: string;
  focus: string;
}

function getContextualGuidance(tab: string): ContextualGuidance {
  switch (tab) {
    case "content":
      return {
        tip: "Start by defining clear user goals and identifying friction points before you build any guidance.",
        focus: "Planning & goal definition",
      };
    case "editor":
      return {
        tip: "For data-entry steps, use field-level tooltips with format examples. Keep microcopy ≤140 chars and start with action verbs.",
        focus: "Content design & microcopy",
      };
    case "analytics":
      return {
        tip: "Target >85% completion rate. Flag any step with >15% drop-off for redesign. Always validate with real users before publishing.",
        focus: "Testing & measurement",
      };
    case "widgets":
      return {
        tip: "Choose widget types that match your user's context. Self Help for reference content, Beacons for new features.",
        focus: "Widget configuration",
      };
    case "style":
      return {
        tip: "Consistent styling builds trust. Ensure your guidance matches the target application's visual language.",
        focus: "Visual consistency",
      };
    case "tags":
      return {
        tip: "Good tagging makes content discoverable and maintainable. Use consistent naming conventions.",
        focus: "Content organization",
      };
    case "settings":
      return {
        tip: "Set up governance rules early. Content without a maintenance schedule goes stale and creates user confusion.",
        focus: "Governance & maintenance",
      };
    default:
      return {
        tip: "Follow the procedural checklist to build high-quality guidance content.",
        focus: "General guidance",
      };
  }
}

/* ── Contextual quick chips per tab ──────── */
function getQuickChips(tab: string): string[] {
  switch (tab) {
    case "content":
      return ["Define user goals", "Friction point analysis", "High-risk steps", "Content strategy"];
    case "editor":
      return ["Microcopy tips", "Intervention types", "Error recovery", "Format examples"];
    case "analytics":
      return ["Completion rate", "Drop-off analysis", "User testing", "SME validation"];
    case "widgets":
      return ["Widget types", "Self Help setup", "Beacon placement", "Best practices"];
    case "style":
      return ["Theme customization", "Brand consistency", "Accessibility", "Mobile design"];
    case "tags":
      return ["Tag strategy", "Naming conventions", "Content discovery", "Organization tips"];
    case "settings":
      return ["Governance setup", "Maintenance schedule", "Publishing rules", "User segmentation"];
    default:
      return ["Microcopy tips", "Error recovery", "Testing checklist", "Best practices"];
  }
}

function getAiResponse(query: string): AiResponse {
  const q = query.toLowerCase();

  if (q.includes("goal") || q.includes("success") || q.includes("define") || q.includes("user goal")) {
    return {
      text: "For 'Add Bank Details', the user goal is: complete bank account setup correctly on the first attempt. Success criteria: >85% completion rate, <5% error rate, zero support tickets from this step.",
      sources: [
        { label: "Whatfix Content Design Guide", type: "policy" },
        { label: "Certification Assignment Brief", type: "evidence" },
      ],
    };
  }
  if (q.includes("microcopy") || q.includes("copy") || q.includes("writing") || q.includes("text")) {
    return {
      text: "Good microcopy for data entry: start with an action verb, include format example, ≤140 chars. Example: 'Enter your 9-digit routing number. Find it at the bottom-left of your check.'",
      sources: [
        { label: "Whatfix Microcopy Standards", type: "policy" },
        { label: "ID Best Practices Guide v2.1", type: "policy" },
      ],
    };
  }
  if (q.includes("intervention") || q.includes("type") || q.includes("tooltip") || q.includes("popup") || q.includes("checklist")) {
    return {
      text: "For data-entry steps like bank details, use field-level tooltips with format examples. Avoid popups (they block the form). Use checklists for 3+ sequential sub-tasks. Smart tips for persistent info that users reference repeatedly.",
      sources: [
        { label: "Intervention Pattern Guide", type: "policy" },
        { label: "Whatfix Content Design Guide", type: "policy" },
      ],
    };
  }
  if (q.includes("error") || q.includes("recovery") || q.includes("mistake") || q.includes("wrong")) {
    return {
      text: "Error recovery pattern: (1) Acknowledge the error clearly, (2) Explain what went wrong, (3) Show how to fix it, (4) Provide example of correct input. Steps without error recovery have 34% higher abandonment rates.",
      sources: [
        { label: "Error Recovery Design Guide", type: "policy" },
        { label: "Whatfix Analytics — Abandonment Data", type: "analytics" },
      ],
    };
  }
  if (q.includes("format") || q.includes("example") || q.includes("hint") || q.includes("placeholder")) {
    return {
      text: "Always include format examples for data fields. For bank accounts: show placeholder '123456789'. For routing numbers: add a visual of where to find it on a check. Use realistic but fake data.",
      sources: [
        { label: "Input Hint Design Standards", type: "policy" },
        { label: "HR Policy — Bank Details Format", type: "regulation" },
      ],
    };
  }
  if (q.includes("test") || q.includes("staging") || q.includes("user test") || q.includes("validation")) {
    return {
      text: "Test with 1-2 users from your target audience in staging. Use think-aloud protocol. Record: where they pause, if they read tooltips, if they can recover from errors. Document all findings.",
      sources: [
        { label: "Whatfix Testing Protocol", type: "policy" },
        { label: "Certification QA Checklist", type: "evidence" },
      ],
    };
  }
  if (q.includes("completion") || q.includes("drop") || q.includes("analytics") || q.includes("rate") || q.includes("metric")) {
    return {
      text: "Current flow performance: 67% completion rate (target: >85%). Step 2 (Account Number) has 27% drop-off — the highest. Focus your redesign effort there. Steps with format examples have 22% lower drop-off.",
      sources: [
        { label: "Flow Analytics — Add Bank Details", type: "analytics" },
        { label: "Whatfix Benchmarks Report Q1 2026", type: "analytics" },
      ],
    };
  }
  if (q.includes("sme") || q.includes("subject matter") || q.includes("validate") || q.includes("review")) {
    return {
      text: "Before publishing, validate with the HR process owner: confirm format rules with Payroll, verify field labels match the current Workday UI, and get sign-off on error messages and recovery paths.",
      sources: [
        { label: "SME Validation Checklist", type: "evidence" },
        { label: "HR Policy — Bank Details Format", type: "regulation" },
      ],
    };
  }
  if (q.includes("governance") || q.includes("maintenance") || q.includes("stale") || q.includes("owner")) {
    return {
      text: "All published guidance needs: (1) an assigned governance owner, (2) a 90-day maintenance reminder, (3) version history. Content without these gets auto-flagged. Bank details guidance may need updates when Payroll systems change.",
      sources: [
        { label: "Whatfix Governance Policy", type: "regulation" },
        { label: "Content Lifecycle Guide", type: "policy" },
      ],
    };
  }
  if (q.includes("high-risk") || q.includes("risk") || q.includes("bank") || q.includes("sensitive")) {
    return {
      text: "Bank details is classified as high-risk because: (1) wrong data causes payroll failures, (2) users often abandon the step, (3) errors create support tickets. Your guidance needs: clear instructions, format examples, and error recovery.",
      sources: [
        { label: "Certification Assignment Brief", type: "evidence" },
        { label: "Whatfix Risk Classification Guide", type: "policy" },
      ],
    };
  }
  if (q.includes("best practice") || q.includes("strategy") || q.includes("content strategy")) {
    return {
      text: "Recommended approach for this step: short in-flow checklist + field-level tips + validation cue. Keep each tooltip to 1 instruction + 1 example. Add error recovery for every mandatory field.",
      sources: [
        { label: "Whatfix Content Design Guide", type: "policy" },
        { label: "ID Best Practices Guide v2.1", type: "policy" },
      ],
    };
  }
  if (q.includes("widget") || q.includes("self help") || q.includes("beacon")) {
    return {
      text: "For onboarding flows, use a Task List widget to track progress across steps. Self Help widget provides on-demand reference. Beacons highlight new or changed elements. Match widget type to user need.",
      sources: [
        { label: "Whatfix Widget Guide", type: "policy" },
        { label: "Onboarding UX Patterns", type: "analytics" },
      ],
    };
  }
  if (q.includes("publish") || q.includes("rule") || q.includes("checklist") || q.includes("qa")) {
    return {
      text: "Before publishing: (1) All QA checklist items passed, (2) SME sign-off obtained, (3) Staging test completed with 1-2 users, (4) Analytics tracking verified, (5) Governance owner assigned, (6) Maintenance schedule set.",
      sources: [
        { label: "Publishing Rules & QA Checklist", type: "policy" },
        { label: "Certification QA Checklist", type: "evidence" },
      ],
    };
  }

  return {
    text: "Key focus areas for this assignment: clear microcopy for data entry fields, error recovery guidance, and format examples. The 'Add Bank Details' step is high-risk — aim for >85% completion rate. Would you like help with any of these?",
    sources: [
      { label: "Certification Assignment Brief", type: "evidence" },
      { label: "Whatfix Content Design Guide", type: "policy" },
      { label: "Flow Analytics — Add Bank Details", type: "analytics" },
    ],
  };
}

/* ── Panel mode type ─────────────────────── */
type PanelMode = "closed" | "chat" | "review" | "tasks";

/* ── Component ─────��──────────────────────── */

interface AiHelperProps {
  companionStage: CompanionStage;
  companionAnswers: CompanionAnswers;
  companionCardVisible: boolean;
  onTabChange?: (tab: string) => void;
  visitedTabs: Set<string>;
  activeTab: string;
  onOpenTasks?: () => void;
}

export function AiHelper({
  companionStage,
  companionAnswers,
  companionCardVisible,
  onTabChange,
  visitedTabs,
  activeTab,
  onOpenTasks,
}: AiHelperProps) {
  const [panelMode, setPanelMode] = useState<PanelMode>("closed");
  const [sensitivity, setSensitivity] = useState<InsightSensitivity>("standard");
  const [showSensitivityMenu, setShowSensitivityMenu] = useState(false);
  const [checkedTasks, setCheckedTasks] = useState<Set<string>>(new Set());
  const [expandedLearningTaskId, setExpandedLearningTaskId] = useState<string | null>(null);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [feedbackData, setFeedbackData] = useState<Partial<TaskFeedback> | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "ai",
      text: "I can help you build high-quality guidance for this assignment. Ask about microcopy, intervention patterns, error recovery, or testing best practices.",
      sources: [
        { label: "Certification Assignment Brief", type: "evidence" as const },
        { label: "Whatfix Content Design Guide", type: "policy" as const },
      ],
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const gearRef = useRef<HTMLButtonElement>(null);

  const hasAnswers =
    companionStage !== "silent" && Object.keys(companionAnswers).length > 0;

  const guidance = getContextualGuidance(activeTab);
  const quickChips = getQuickChips(activeTab);

  /* Task computations — constant list, not contextual */
  const totalTaskCount = ALL_TASKS.length;
  const completedTaskCount = ALL_TASKS.filter((t) => checkedTasks.has(t.id)).length;

  // Close panel if a companion card becomes visible (single window rule)
  useEffect(() => {
    if (companionCardVisible && panelMode !== "closed") {
      setPanelMode("closed");
    }
  }, [companionCardVisible, panelMode]);

  // Handle external request to open tasks
  useEffect(() => {
    if (onOpenTasks) {
      // Store the function so it can trigger opening tasks
      (window as any).__openAiHelperTasks = () => {
        if (!companionCardVisible) {
          setPanelMode("tasks");
        }
      };
    }
  }, [onOpenTasks, companionCardVisible]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (panelMode === "chat") {
      setTimeout(() => inputRef.current?.focus(), 250);
    }
  }, [panelMode]);

  // Close sensitivity menu when clicking outside
  useEffect(() => {
    if (!showSensitivityMenu) return;
    const handler = (e: MouseEvent) => {
      if (gearRef.current && !gearRef.current.contains(e.target as Node)) {
        setShowSensitivityMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showSensitivityMenu]);

  const toggleTask = useCallback((taskId: string) => {
    setCheckedTasks((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  }, []);

  const sendMessage = useCallback((text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      text: text.trim(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const response = getAiResponse(text);
      const aiMsg: Message = {
        id: `a-${Date.now()}`,
        role: "ai",
        text: response.text,
        sources: response.sources,
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 600 + Math.random() * 500);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  /* FAB click handler */
  const handleFabClick = () => {
    if (companionCardVisible) return;
    setPanelMode("tasks");
  };

  /* ── FAB subtitle text ───────────────────── */
  const fabSubtitle = (() => {
    if (companionCardVisible) return "In progress…";
    if (companionStage === "complete") return "Review decisions";
    if (hasAnswers) return "Review decisions";
    return guidance.focus;
  })();

  /* ── Header subtitle ─────────────────────── */
  const headerSubtitle = (() => {
    switch (panelMode) {
      case "review":
        return "Your decision summary";
      case "tasks":
        return "Content specialist — procedural checklist";
      case "chat":
        return `${TAB_LABELS[activeTab] || "Content"} guidance & search`;
      default:
        return "Content guidance";
    }
  })();

  /* ── Tab button helper ───────────────────── */
  const TabBtn = ({
    mode,
    icon,
    label,
    badge,
  }: {
    mode: PanelMode;
    icon: React.ReactNode;
    label: string;
    badge?: number;
  }) => (
    <button
      onClick={() => setPanelMode(mode)}
      className="px-2.5 py-1.5 cursor-pointer flex items-center gap-1.5"
      style={{
        fontSize: "10px",
        fontWeight: 500,
        color: panelMode === mode ? "#fff" : "rgba(255,255,255,0.6)",
        background:
          panelMode === mode ? "rgba(255,255,255,0.15)" : "transparent",
        border: "none",
        borderBottom:
          panelMode === mode ? "2px solid #fff" : "2px solid transparent",
      }}
    >
      {icon}
      {label}
      {badge !== undefined && badge > 0 && (
        <span
          className="px-1 py-px rounded-full"
          style={{
            fontSize: "8px",
            fontWeight: 700,
            backgroundColor: "rgba(255,255,255,0.25)",
            color: "#fff",
            minWidth: 14,
            textAlign: "center" as const,
          }}
        >
          {badge}
        </span>
      )}
    </button>
  );

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 9999,
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* ── Panel ──────────────────────────── */}
      <AnimatePresence>
        {panelMode !== "closed" && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="flex flex-col rounded-xl overflow-hidden"
            style={{
              width: 380,
              maxHeight: 600,
              marginBottom: 12,
              background: "#ffffff",
              border: `1px solid ${AI.border}`,
              boxShadow:
                "0 20px 60px rgba(99, 102, 241, 0.15), 0 8px 24px rgba(0,0,0,0.08), 0 0 0 1px rgba(99,102,241,0.05)",
            }}
          >
            {/* Header with mode tabs */}
            <div
              className="shrink-0"
              style={{
                background: `linear-gradient(135deg, ${AI.accent} 0%, ${AI.accentLight} 100%)`,
              }}
            >
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
                  >
                    <Sparkles size={14} style={{ color: "#fff" }} />
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: "12px",
                        fontWeight: 600,
                        color: "#fff",
                      }}
                    >
                      AI Companion
                    </div>
                    <div
                      style={{
                        fontSize: "9px",
                        color: "rgba(255,255,255,0.7)",
                      }}
                    >
                      {headerSubtitle}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {/* Settings gear */}
                  <div className="relative" ref={gearRef}>
                    <button
                      onClick={() => setShowSensitivityMenu((p) => !p)}
                      className="p-1 cursor-pointer rounded-md"
                      style={{
                        color: "rgba(255,255,255,0.8)",
                        background: showSensitivityMenu
                          ? "rgba(255,255,255,0.2)"
                          : "rgba(255,255,255,0.1)",
                        border: "none",
                      }}
                      title="Adjust Insight Sensitivity"
                    >
                      <Settings size={13} />
                    </button>

                    {/* Sensitivity dropdown (portal) */}
                    {showSensitivityMenu &&
                      createPortal(
                        <motion.div
                          initial={{ opacity: 0, y: -4, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -4, scale: 0.95 }}
                          transition={{ duration: 0.15 }}
                          className="rounded-lg overflow-hidden"
                          style={{
                            position: "fixed",
                            top: gearRef.current
                              ? gearRef.current.getBoundingClientRect().bottom + 4
                              : 0,
                            right: 24,
                            width: 200,
                            background: "#fff",
                            border: `1px solid ${AI.border}`,
                            boxShadow:
                              "0 8px 24px rgba(99, 102, 241, 0.15), 0 2px 8px rgba(0,0,0,0.08)",
                            zIndex: 10000,
                            fontFamily: "Inter, sans-serif",
                          }}
                        >
                          <div
                            className="px-3 py-2"
                            style={{
                              borderBottom: "1px solid #f0f2f5",
                            }}
                          >
                            <div className="flex items-center gap-1.5">
                              <Settings size={10} style={{ color: AI.accent }} />
                              <span
                                style={{
                                  fontSize: "10px",
                                  fontWeight: 600,
                                  color: "#1e293b",
                                }}
                              >
                                Insight Sensitivity
                              </span>
                            </div>
                          </div>
                          {(
                            [
                              {
                                value: "standard" as InsightSensitivity,
                                label: "Standard",
                                desc: "All risk patterns shown",
                              },
                              {
                                value: "minimal" as InsightSensitivity,
                                label: "Minimal",
                                desc: "High-confidence patterns only",
                              },
                              {
                                value: "compliance-only" as InsightSensitivity,
                                label: "Compliance-only",
                                desc: "Standards & quality risks only",
                              },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.value}
                              onClick={() => {
                                setSensitivity(opt.value);
                                setShowSensitivityMenu(false);
                              }}
                              className="w-full text-left px-3 py-2 cursor-pointer flex items-center gap-2.5"
                              style={{
                                border: "none",
                                background:
                                  sensitivity === opt.value
                                    ? AI.bg
                                    : "transparent",
                                borderLeft:
                                  sensitivity === opt.value
                                    ? `3px solid ${AI.accent}`
                                    : "3px solid transparent",
                              }}
                            >
                              <div
                                className="w-3 h-3 rounded-full flex items-center justify-center shrink-0"
                                style={{
                                  border: `2px solid ${
                                    sensitivity === opt.value
                                      ? AI.accent
                                      : "#cbd5e1"
                                  }`,
                                }}
                              >
                                {sensitivity === opt.value && (
                                  <div
                                    className="w-1.5 h-1.5 rounded-full"
                                    style={{ backgroundColor: AI.accent }}
                                  />
                                )}
                              </div>
                              <div>
                                <div
                                  style={{
                                    fontSize: "10.5px",
                                    fontWeight: 600,
                                    color:
                                      sensitivity === opt.value
                                        ? AI.text
                                        : "#374151",
                                  }}
                                >
                                  {opt.label}
                                </div>
                                <div
                                  style={{
                                    fontSize: "9px",
                                    color: "#94a3b8",
                                    lineHeight: "1.3",
                                  }}
                                >
                                  {opt.desc}
                                </div>
                              </div>
                            </button>
                          ))}
                        </motion.div>,
                        document.body
                      )}
                  </div>

                  <button
                    onClick={() => {
                      setPanelMode("closed");
                      setShowSensitivityMenu(false);
                    }}
                    className="p-1 cursor-pointer rounded-md"
                    style={{
                      color: "rgba(255,255,255,0.8)",
                      background: "rgba(255,255,255,0.1)",
                      border: "none",
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              {/* Mode tabs */}
              <div className="flex px-3 pb-0">
                <TabBtn
                  mode="tasks"
                  icon={<ListChecks size={10} />}
                  label="Tasks"
                  badge={totalTaskCount - completedTaskCount}
                />
                <TabBtn
                  mode="chat"
                  icon={<MessageCircle size={10} />}
                  label="Chat"
                />
              </div>
            </div>

            {/* ── Contextual guidance banner ── */}
            

            {/* ── Tasks Panel ────────────── */}
            {panelMode === "tasks" && (
              <div
                className="flex-1 overflow-y-auto"
                style={{ minHeight: 150 }}
              >
                <div className="px-4 py-3">
                  {/* Progress summary */}
                  <div
                    className="flex items-center justify-between mb-3"
                  >
                    <div className="flex items-center gap-2">
                      <ListChecks size={14} style={{ color: AI.accent }} />
                      <span
                        style={{
                          fontSize: "13px",
                          fontWeight: 700,
                          color: "#1e293b",
                        }}
                      >
                        Procedural Checklist
                      </span>
                    </div>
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

                  {/* Progress bar */}
                  <div
                    className="px-3 py-2 rounded-lg mb-3"
                    style={{
                      backgroundColor: "#f8fafc",
                      border: "1px solid #f0f2f5",
                    }}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span style={{ fontSize: "10px", color: "#475569" }}>
                            <span style={{ fontWeight: 600 }}>{completedTaskCount}</span> of{" "}
                            <span style={{ fontWeight: 600 }}>{totalTaskCount}</span> complete
                      </span>
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: 600,
                          color:
                            completedTaskCount === totalTaskCount
                              ? "#16a34a"
                              : AI.accent,
                        }}
                      >
                        {Math.round(
                          (completedTaskCount /
                            (totalTaskCount || 1)) *
                            100
                        ) || 0}
                        %
                      </span>
                    </div>
                    <div
                      className="w-full rounded-full overflow-hidden"
                      style={{
                        height: 4,
                        backgroundColor: "#e2e8f0",
                      }}
                    >
                      <motion.div
                        className="h-full rounded-full"
                        style={{
                          backgroundColor:
                            completedTaskCount === totalTaskCount
                              ? "#22c55e"
                              : AI.accent,
                        }}
                        initial={{ width: 0 }}
                        animate={{
                          width: `${
                            (completedTaskCount /
                              (totalTaskCount || 1)) *
                            100
                          }%`,
                        }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                      />
                    </div>
                  </div>

                  {/* Task list grouped by phase */}
                  <div className="flex flex-col gap-3">
                    {[
                      { ids: ["t-01", "t-02"], label: "Phase 1: Planning & Goal Definition" },
                      { ids: ["t-03", "t-04"], label: "Phase 2: Content Design" },
                      { ids: ["t-05", "t-06"], label: "Phase 3: Error Handling" },
                      { ids: ["t-07"], label: "Phase 4: Validation" },
                      { ids: ["t-08", "t-09"], label: "Phase 5: Testing & Measurement" },
                      { ids: ["t-10"], label: "Phase 6: Governance & Maintenance" },
                    ].map((group) => {
                      const groupTasks = ALL_TASKS.filter((t) => group.ids.includes(t.id));
                      const groupComplete = groupTasks.filter((t) => checkedTasks.has(t.id)).length;
                      const allDone = groupComplete === groupTasks.length;
                      return (
                        <div key={group.label}>
                          <div
                            className="flex items-center gap-2 mb-1.5"
                            style={{ padding: "2px 0" }}
                          >
                            <span
                              style={{
                                fontSize: "10px",
                                fontWeight: 700,
                                color: allDone ? "#16a34a" : AI.accent,
                                textTransform: "uppercase" as const,
                                letterSpacing: "0.05em",
                              }}
                            >
                              {group.label}
                            </span>
                            <span
                              style={{
                                fontSize: "9px",
                                color: allDone ? "#16a34a" : "#94a3b8",
                                fontWeight: 500,
                              }}
                            >
                              {groupComplete}/{groupTasks.length}
                            </span>
                          </div>
                          <div className="flex flex-col gap-1.5">
                            {groupTasks.map((task) => (
                              <TaskItem
                                key={task.id}
                                task={task}
                                checked={checkedTasks.has(task.id)}
                                onToggle={() => toggleTask(task.id)}
                                expandedLearningTaskId={expandedLearningTaskId}
                                onToggleLearning={(taskId) => {
                                  setExpandedLearningTaskId(
                                    expandedLearningTaskId === taskId ? null : taskId
                                  );
                                }}
                                onOpenFeedback={(taskId, type) => {
                                  const taskData = ALL_TASKS.find(t => t.id === taskId);
                                  if (taskData) {
                                    setFeedbackData({
                                      taskId,
                                      taskLabel: taskData.label,
                                      feedbackType: type,
                                      reason: "",
                                    });
                                    setFeedbackModalOpen(true);
                                  }
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ── Chat Panel ─────────────── */}
            {panelMode === "chat" && (
              <>
                <div
                  className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-3"
                  style={{ minHeight: 200, maxHeight: 320 }}
                >
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${
                        msg.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div style={{ maxWidth: "90%" }}>
                        <div
                          className="rounded-lg px-3 py-2.5"
                          style={{
                            fontSize: "11.5px",
                            lineHeight: "1.65",
                            ...(msg.role === "ai"
                              ? {
                                  backgroundColor: "#fafbff",
                                  color: "#374151",
                                  border: `1px solid ${AI.border}`,
                                  borderLeft: `3px solid ${AI.accent}`,
                                }
                              : {
                                  backgroundColor: "#f1f5f9",
                                  color: "#374151",
                                  border: "1px solid #e2e8f0",
                                }),
                          }}
                        >
                          {msg.role === "ai" && (
                            <div className="flex items-center gap-1.5 mb-1.5">
                              <Sparkles
                                size={10}
                                style={{ color: AI.accent }}
                              />
                              <span
                                style={{
                                  fontSize: "9.5px",
                                  fontWeight: 600,
                                  color: AI.textMuted,
                                }}
                              >
                                AI Companion
                              </span>
                            </div>
                          )}
                          {msg.text}
                        </div>

                        {msg.role === "ai" &&
                          msg.sources &&
                          msg.sources.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5 pl-1">
                              <FileText
                                size={9}
                                style={{
                                  color: "#9ca3af",
                                  marginTop: 2,
                                  flexShrink: 0,
                                }}
                              />
                              {msg.sources.map((src, i) => (
                                <CitationBadge key={i} src={src} />
                              ))}
                            </div>
                          )}
                      </div>
                    </div>
                  ))}

                  {isTyping && (
                    <div className="flex justify-start">
                      <div
                        className="rounded-lg px-3.5 py-2.5 flex items-center gap-2"
                        style={{
                          backgroundColor: "#fafbff",
                          border: `1px solid ${AI.border}`,
                          borderLeft: `3px solid ${AI.accent}`,
                        }}
                      >
                        <Sparkles size={10} style={{ color: AI.accent }} />
                        <div className="flex gap-1">
                          {[0, 1, 2].map((i) => (
                            <motion.div
                              key={i}
                              className="w-1.5 h-1.5 rounded-full"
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
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick chips — contextual to active tab */}
                <div
                  className="px-3 py-2 flex flex-wrap gap-1.5 shrink-0"
                  style={{ borderTop: "1px solid #f0f2f5" }}
                >
                  {quickChips.map((chip) => (
                    <button
                      key={chip}
                      onClick={() => sendMessage(chip)}
                      className="px-2.5 py-1 rounded-full cursor-pointer"
                      style={{
                        fontSize: "9.5px",
                        fontWeight: 500,
                        color: AI.textMuted,
                        backgroundColor: AI.bg,
                        border: `1px solid ${AI.border}`,
                      }}
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                {/* Input */}
                <form
                  onSubmit={handleSubmit}
                  className="flex items-center gap-2 px-3 py-2.5 shrink-0"
                  style={{ borderTop: `1px solid ${AI.border}` }}
                >
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={`Ask about ${TAB_LABELS[activeTab]?.toLowerCase() || "this content"}…`}
                    className="flex-1 px-3 py-2 rounded-lg"
                    style={{
                      fontSize: "11.5px",
                      color: "#374151",
                      backgroundColor: "#f9fafb",
                      border: "1px solid #e5e7eb",
                      outline: "none",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = AI.border;
                      e.target.style.boxShadow = `0 0 0 2px ${AI.bg}`;
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e5e7eb";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    className="p-2 rounded-lg cursor-pointer shrink-0"
                    style={{
                      backgroundColor: input.trim() ? AI.accent : "#e5e7eb",
                      border: "none",
                      color: input.trim() ? "#fff" : "#9ca3af",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <Send size={12} />
                  </button>
                </form>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Floating FAB ─────────────────── */}
      <AnimatePresence>
        {panelMode === "closed" && !companionCardVisible && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            whileHover={{ scale: companionCardVisible ? 1 : 1.05 }}
            whileTap={{ scale: companionCardVisible ? 1 : 0.95 }}
            transition={{ duration: 0.2 }}
            onClick={handleFabClick}
            className="flex items-center gap-2.5 rounded-full cursor-pointer"
            style={{
              padding: "10px 16px 10px 12px",
              background: companionCardVisible
                ? `linear-gradient(135deg, #64748b 0%, #94a3b8 100%)`
                : `linear-gradient(135deg, ${AI.accent} 0%, ${AI.accentLight} 100%)`,
              border: "none",
              color: "#fff",
              boxShadow: companionCardVisible
                ? "0 4px 16px rgba(100, 116, 139, 0.25), 0 2px 6px rgba(0,0,0,0.08)"
                : "0 8px 32px rgba(99, 102, 241, 0.35), 0 2px 8px rgba(0,0,0,0.1)",
              opacity: companionCardVisible ? 0.7 : 1,
              transition: "opacity 0.2s ease",
            }}
          >
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
            >
              <Sparkles size={14} style={{ color: "#fff" }} />
            </div>
            <div className="text-left">
              <div style={{ fontSize: "10.5px", fontWeight: 600 }}>
                AI Companion
              </div>
              
            </div>

            {/* Task badge on FAB */}
            {completedTaskCount < totalTaskCount && (
              <div
                className="flex items-center justify-center rounded-full"
                style={{
                  width: 16,
                  height: 16,
                  backgroundColor: "rgba(255,255,255,0.25)",
                  fontSize: "7.5px",
                  fontWeight: 700,
                  color: "#fff",
                }}
              >
                {totalTaskCount - completedTaskCount}
              </div>
            )}

            {/* Active indicator dot */}
            {companionCardVisible && (
              <motion.div
                className="w-2 h-2 rounded-full absolute -top-0.5 -right-0.5"
                style={{ backgroundColor: "#22c55e" }}
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── Task Feedback Modal ─────────────────── */}
      {feedbackModalOpen && feedbackData && createPortal(
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setFeedbackModalOpen(false)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10001,
            fontFamily: "Inter, sans-serif",
          }}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="rounded-xl overflow-hidden"
            style={{
              width: 480,
              maxWidth: "90vw",
              background: "#ffffff",
              boxShadow: "0 24px 60px rgba(0, 0, 0, 0.2)",
            }}
          >
            {/* Header */}
            <div
              className="px-5 py-4"
              style={{
                background: `linear-gradient(135deg, ${AI.accent} 0%, ${AI.accentLight} 100%)`,
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  {feedbackData.feedbackType === "delete" ? (
                    <Trash2 size={16} style={{ color: "#fff" }} />
                  ) : (
                    <AlertCircle size={16} style={{ color: "#fff" }} />
                  )}
                  <div>
                    <div style={{ fontSize: "13px", fontWeight: 700, color: "#fff" }}>
                      {feedbackData.feedbackType === "delete" ? "Flag for Deletion" : "Flag for Update"}
                    </div>
                    <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.8)" }}>
                      Report an issue with this task step
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setFeedbackModalOpen(false)}
                  className="p-1 rounded-md cursor-pointer"
                  style={{
                    background: "rgba(255,255,255,0.2)",
                    border: "none",
                    color: "#fff",
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="px-5 py-4">
              {/* Task Label */}
              <div className="mb-4">
                <div style={{ fontSize: "10px", fontWeight: 600, color: "#94a3b8", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Task Step
                </div>
                <div
                  className="px-3 py-2 rounded-lg"
                  style={{
                    fontSize: "11px",
                    color: "#1e293b",
                    backgroundColor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    lineHeight: "1.5",
                  }}
                >
                  {feedbackData.taskLabel}
                </div>
              </div>

              {/* Issue Type */}
              <div className="mb-4">
                <div style={{ fontSize: "10px", fontWeight: 600, color: "#94a3b8", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Issue Type
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setFeedbackData({ ...feedbackData, feedbackType: "update" })}
                    className="flex-1 px-3 py-2 rounded-lg cursor-pointer"
                    style={{
                      fontSize: "10.5px",
                      fontWeight: 500,
                      color: feedbackData.feedbackType === "update" ? AI.accent : "#64748b",
                      backgroundColor: feedbackData.feedbackType === "update" ? AI.bg : "#f8fafc",
                      border: `1.5px solid ${feedbackData.feedbackType === "update" ? AI.accent : "#e2e8f0"}`,
                    }}
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      <AlertCircle size={12} />
                      Needs Update
                    </div>
                  </button>
                  <button
                    onClick={() => setFeedbackData({ ...feedbackData, feedbackType: "delete" })}
                    className="flex-1 px-3 py-2 rounded-lg cursor-pointer"
                    style={{
                      fontSize: "10.5px",
                      fontWeight: 500,
                      color: feedbackData.feedbackType === "delete" ? "#dc2626" : "#64748b",
                      backgroundColor: feedbackData.feedbackType === "delete" ? "#fef2f2" : "#f8fafc",
                      border: `1.5px solid ${feedbackData.feedbackType === "delete" ? "#fca5a5" : "#e2e8f0"}`,
                    }}
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      <Trash2 size={12} />
                      Should Delete
                    </div>
                  </button>
                </div>
              </div>

              {/* Reason */}
              <div className="mb-4">
                <div style={{ fontSize: "10px", fontWeight: 600, color: "#94a3b8", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Why? <span style={{ color: "#dc2626" }}>*</span>
                </div>
                <textarea
                  value={feedbackData.reason || ""}
                  onChange={(e) => setFeedbackData({ ...feedbackData, reason: e.target.value })}
                  placeholder={
                    feedbackData.feedbackType === "delete"
                      ? "Explain why this step should be removed..."
                      : "Describe what needs to be updated..."
                  }
                  rows={4}
                  className="w-full px-3 py-2 rounded-lg"
                  style={{
                    fontSize: "11px",
                    color: "#374151",
                    backgroundColor: "#ffffff",
                    border: "1.5px solid #e2e8f0",
                    outline: "none",
                    resize: "vertical",
                    fontFamily: "Inter, sans-serif",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = AI.border;
                    e.target.style.boxShadow = `0 0 0 3px ${AI.bg}`;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#e2e8f0";
                    e.target.style.boxShadow = "none";
                  }}
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setFeedbackModalOpen(false)}
                  className="px-4 py-2 rounded-lg cursor-pointer"
                  style={{
                    fontSize: "11px",
                    fontWeight: 600,
                    color: "#64748b",
                    backgroundColor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (feedbackData.reason?.trim()) {
                      // In a real app, this would submit to an API
                      console.log("Task feedback submitted:", feedbackData);
                      alert(`Feedback submitted to admin for review.\n\nTask: ${feedbackData.taskLabel}\nType: ${feedbackData.feedbackType === "delete" ? "Flag for deletion" : "Flag for update"}\nReason: ${feedbackData.reason}`);
                      setFeedbackModalOpen(false);
                      setFeedbackData(null);
                    }
                  }}
                  disabled={!feedbackData.reason?.trim()}
                  className="px-4 py-2 rounded-lg cursor-pointer"
                  style={{
                    fontSize: "11px",
                    fontWeight: 600,
                    color: feedbackData.reason?.trim() ? "#fff" : "#94a3b8",
                    backgroundColor: feedbackData.reason?.trim() ? AI.accent : "#e2e8f0",
                    border: "none",
                    opacity: feedbackData.reason?.trim() ? 1 : 0.6,
                    cursor: feedbackData.reason?.trim() ? "pointer" : "not-allowed",
                  }}
                >
                  Submit to Admin
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>,
        document.body
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════
   TASK ITEM — individual checklist row
   ═══════════════════════════════════════════════ */
function TaskItem({
  task,
  checked,
  onToggle,
  compact = false,
  expandedLearningTaskId,
  onToggleLearning,
  onOpenFeedback,
}: {
  task: ProceduralTask;
  checked: boolean;
  onToggle: () => void;
  compact?: boolean;
  expandedLearningTaskId: string | null;
  onToggleLearning: (taskId: string) => void;
  onOpenFeedback?: (taskId: string, type: "update" | "delete") => void;
}) {
  const isLearningExpanded = expandedLearningTaskId === task.id;
  const hasLearning = !!task.lmsContent;
  const hasDap = !!task.dapFlowId;
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    if (!showMenu) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showMenu]);

  return (
    <div>
      <motion.div
        layout
        onClick={onToggle}
        className="flex items-start gap-2.5 w-full text-left cursor-pointer rounded-lg transition-all duration-150"
        style={{
          padding: compact ? "6px 8px" : "8px 10px",
          background: checked ? "#f0fdf4" : "#ffffff",
          border: `1px solid ${checked ? "#bbf7d0" : "#f0f2f5"}`,
          borderLeft: `3px solid ${
            checked
              ? "#22c55e"
              : task.compliance
              ? "#f59e0b"
              : "#e2e8f0"
          }`,
        }}
        whileTap={{ scale: 0.98 }}
      >
        {/* Checkbox */}
        <div className="shrink-0 mt-px">
          {checked ? (
            <CheckCircle2 size={14} style={{ color: "#22c55e" }} />
          ) : (
            <Circle
              size={14}
              style={{
                color: task.required ? "#94a3b8" : "#cbd5e1",
              }}
            />
          )}
        </div>

        {/* Label */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              style={{
                fontSize: compact ? "10px" : "11px",
                fontWeight: 500,
                color: checked ? "#6b7280" : "#1e293b",
                textDecoration: checked ? "line-through" : "none",
                opacity: checked ? 0.7 : 1,
                lineHeight: "1.4",
              }}
            >
              {task.label}
            </span>
            {task.required && !checked && (
              <span
                style={{
                  fontSize: "7.5px",
                  fontWeight: 700,
                  color: "#dc2626",
                  textTransform: "uppercase" as const,
                  letterSpacing: "0.04em",
                  flexShrink: 0,
                }}
              >
                REQ
              </span>
            )}
            {task.compliance && !checked && (
              <ShieldCheck
                size={10}
                style={{ color: "#f59e0b", flexShrink: 0 }}
              />
            )}
          </div>
          {task.description && !checked && !compact && (
            <div
              style={{
                fontSize: "9.5px",
                color: "#94a3b8",
                lineHeight: "1.4",
                marginTop: 2,
              }}
            >
              {task.description}
            </div>
          )}

          {/* Learning & DAP action buttons */}
          {!checked && !compact && (hasLearning || hasDap) && (
            <div className="flex items-center gap-1.5 mt-2">
              {hasLearning && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleLearning(task.id);
                  }}
                  className="flex items-center gap-1 px-2 py-1 rounded cursor-pointer"
                  style={{
                    fontSize: "9px",
                    fontWeight: 600,
                    color: AI.textMuted,
                    backgroundColor: AI.bg,
                    border: `1px solid ${AI.border}`,
                  }}
                >
                  <BookOpen size={9} />
                  {isLearningExpanded ? "Hide" : "View"} Learning
                  {isLearningExpanded ? <ChevronUp size={8} /> : <ChevronDown size={8} />}
                </button>
              )}
              {hasDap && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    // DAP flow launch logic would go here
                    console.log("Launch DAP flow:", task.dapFlowId);
                  }}
                  className="flex items-center gap-1 px-2 py-1 rounded cursor-pointer"
                  style={{
                    fontSize: "9px",
                    fontWeight: 600,
                    color: "#10b981",
                    backgroundColor: "#ecfdf5",
                    border: "1px solid #a7f3d0",
                  }}
                  title="Launch step-by-step flow"
                >
                  <Play size={9} />
                  Launch Flow
                </button>
              )}
            </div>
          )}
        </div>

        {/* Done badge */}
        {checked && (
          <span
            style={{
              fontSize: "8px",
              fontWeight: 700,
              color: "#16a34a",
              letterSpacing: "0.04em",
              textTransform: "uppercase" as const,
              flexShrink: 0,
              marginTop: 1,
            }}
          >
            DONE
          </span>
        )}

        {/* 3-dot menu */}
        {onOpenFeedback && (
          <div className="relative shrink-0" ref={menuRef}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-1 rounded cursor-pointer"
              style={{
                border: "none",
                background: showMenu ? "#f1f5f9" : "transparent",
                color: "#94a3b8",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              title="Report issue with this step"
            >
              <MoreVertical size={12} />
            </button>

            {/* Dropdown menu */}
            {showMenu && createPortal(
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -4 }}
                transition={{ duration: 0.15 }}
                className="rounded-lg overflow-hidden"
                style={{
                  position: "fixed",
                  top: menuRef.current ? menuRef.current.getBoundingClientRect().bottom + 4 : 0,
                  left: menuRef.current ? menuRef.current.getBoundingClientRect().left - 140 : 0,
                  width: 160,
                  background: "#fff",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 8px 24px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0,0,0,0.06)",
                  zIndex: 10001,
                  fontFamily: "Inter, sans-serif",
                }}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(false);
                    onOpenFeedback(task.id, "update");
                  }}
                  className="w-full text-left px-3 py-2 cursor-pointer flex items-center gap-2"
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 500,
                    color: "#374151",
                    border: "none",
                    background: "transparent",
                    borderBottom: "1px solid #f0f2f5",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#f8fafc";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "transparent";
                  }}
                >
                  <AlertCircle size={12} style={{ color: AI.accent }} />
                  Flag for Update
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(false);
                    onOpenFeedback(task.id, "delete");
                  }}
                  className="w-full text-left px-3 py-2 cursor-pointer flex items-center gap-2"
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 500,
                    color: "#374151",
                    border: "none",
                    background: "transparent",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#fef2f2";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "transparent";
                  }}
                >
                  <Trash2 size={12} style={{ color: "#dc2626" }} />
                  Flag for Deletion
                </button>
              </motion.div>,
              document.body
            )}
          </div>
        )}
      </motion.div>

      {/* Inline Learning Preview Card */}
      <AnimatePresence>
        {isLearningExpanded && task.lmsContent && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div
              className="mt-1.5 ml-6 rounded-lg"
              style={{
                backgroundColor: "#fafbff",
                border: `1px solid ${AI.border}`,
                padding: "10px 12px",
              }}
            >
              {/* Header */}
              <div className="flex items-start gap-2 mb-2">
                <BookOpen size={12} style={{ color: AI.accent, marginTop: 1, flexShrink: 0 }} />
                <div className="flex-1">
                  <div
                    style={{
                      fontSize: "10.5px",
                      fontWeight: 700,
                      color: "#1e293b",
                    }}
                  >
                    {task.lmsContent.title}
                  </div>
                  <div
                    className="flex items-center gap-1 mt-0.5"
                  >
                    <span
                      className="px-1.5 py-0.5 rounded-full flex items-center gap-0.5"
                      style={{
                        fontSize: "7.5px",
                        fontWeight: 600,
                        color: AI.accent,
                        backgroundColor: AI.bg,
                      }}
                    >
                      <Sparkles size={7} />
                      LMS CONTENT
                    </span>
                    <span
                      style={{
                        fontSize: "8px",
                        color: "#94a3b8",
                      }}
                    >
                      Micro-learning snippet
                    </span>
                  </div>
                </div>
              </div>

              {/* Snippet */}
              <div
                style={{
                  fontSize: "10px",
                  color: "#475569",
                  lineHeight: "1.6",
                  marginBottom: task.lmsContent.checklist || task.lmsContent.regulation ? 8 : 0,
                }}
              >
                {task.lmsContent.snippet}
              </div>

              {/* Checklist */}
              {task.lmsContent.checklist && (
                <div
                  className="rounded"
                  style={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #e0e7ff",
                    padding: "8px 10px",
                    marginBottom: task.lmsContent.regulation ? 8 : 0,
                  }}
                >
                  <div
                    style={{
                      fontSize: "9px",
                      fontWeight: 700,
                      color: AI.textMuted,
                      marginBottom: 6,
                      textTransform: "uppercase" as const,
                      letterSpacing: "0.04em",
                    }}
                  >
                    ✓ Key Steps
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {task.lmsContent.checklist.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-1.5">
                        <div
                          className="shrink-0 rounded-sm"
                          style={{
                            width: 4,
                            height: 4,
                            backgroundColor: AI.accent,
                            marginTop: 4,
                          }}
                        />
                        <span
                          style={{
                            fontSize: "9.5px",
                            color: "#334155",
                            lineHeight: "1.5",
                          }}
                        >
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Content Standard */}
              {task.lmsContent.regulation && (
                <div
                  className="rounded"
                  style={{
                    backgroundColor: "#fef3c7",
                    border: "1px solid #fde047",
                    padding: "8px 10px",
                  }}
                >
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <ShieldCheck size={10} style={{ color: "#f59e0b" }} />
                    <span
                      style={{
                        fontSize: "9px",
                        fontWeight: 700,
                        color: "#92400e",
                        textTransform: "uppercase" as const,
                        letterSpacing: "0.04em",
                      }}
                    >
                      Content Standard
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: "9.5px",
                      color: "#78350f",
                      lineHeight: "1.5",
                      fontStyle: "italic",
                    }}
                  >
                    {task.lmsContent.regulation}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}