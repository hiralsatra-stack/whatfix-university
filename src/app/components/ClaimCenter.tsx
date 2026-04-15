import { useState, useCallback, useRef, useEffect } from "react";
import { Header } from "./Header";
import { ClaimNavTree } from "./ClaimNavTree";
import { ClaimContent } from "./ClaimContent";
import { WorkContextPanel } from "./WorkContextPanel";
import { AiHelper } from "./AiHelper";
import type { CompanionStage, CompanionAnswers } from "./LearningMoment";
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

/* ── Simulated user context (certification learner) ── */
const userContext = {
  tenureBucket: "new" as const,
  certifications: {
    "Instructional Design Foundations": { lastCompleted: new Date("2025-11-01") },
    "Whatfix Content Creation": { lastCompleted: new Date("2025-10-15") },
  },
  assessmentScores: {
    "Microcopy Quality": 0.65,
    "Error Recovery Patterns": 0.88,
  },
};

/* ── Content context ── */
const contentContext = {
  type: "Employee Onboarding",
  targetApp: "Workday HR",
  hasHighRiskStep: true,
  currentPhase: "building",
};

export function ClaimCenter() {
  const [activeTab, setActiveTab] = useState("content");
  const [faultPercent, setFaultPercent] = useState(0);
  const [biCoverageActive, setBiCoverageActive] = useState(true);
  const [faultEditCount, setFaultEditCount] = useState(0);
  const lastFaultValue = useRef(0);
  const [visitedTabs, setVisitedTabs] = useState<Set<string>>(
    () => new Set(["content"])
  );

  /* ── Smart nudge state ── */
  const [activeNudges, setActiveNudges] = useState<NudgeData[]>([]);
  const [dismissedNudges, setDismissedNudges] = useState<Set<string>>(
    new Set()
  );
  const [nudgeDismissalLog, setNudgeDismissalLog] = useState<
    Array<{ nudgeId: string; reason?: string; timestamp: Date }>
  >([]);

  /* ── Companion state (lifted for coordination) ── */
  const [companionStage, setCompanionStage] =
    useState<CompanionStage>("silent");
  const [companionAnswers, setCompanionAnswers] = useState<CompanionAnswers>(
    {}
  );

  const companionCardVisible =
    companionStage !== "silent" &&
    companionStage !== "dismissed" &&
    companionStage !== "complete";

  /* ── Nudge triggering logic ── */
  useEffect(() => {
    if (companionCardVisible) return;

    const newNudges: NudgeData[] = [];

    // TRIGGER 1: High-risk task type detected — when entering editor
    if (
      activeTab === "editor" &&
      !visitedTabs.has("editor") &&
      !dismissedNudges.has("compliance-high-risk-data-entry")
    ) {
      newNudges.push(
        createComplianceUpdateNudge(
          "High-Risk Data Entry",
          "Employee Onboarding",
          "Active Assignment",
          () => {
            console.log("Open instructional design guidelines");
          }
        )
      );
    }

    // TRIGGER 2: Process checkpoint on analytics tab
    if (
      activeTab === "analytics" &&
      !dismissedNudges.has("checkpoint-Review & Publish")
    ) {
      newNudges.push(
        createProcessCheckpointNudge(
          contentContext.type,
          "Review & Publish",
          () => {
            console.log("Open QA checklist");
          }
        )
      );
    }

    // TRIGGER 3: Pattern match on editor (too many steps)
    if (
      activeTab === "editor" &&
      contentContext.hasHighRiskStep &&
      !dismissedNudges.has("pattern-Guidance Overload Risk")
    ) {
      newNudges.push(
        createPatternMatchNudge(
          "Guidance Overload Risk",
          "chunking content into shorter, focused steps",
          "lms-content-design-201",
          () => {
            console.log("Open content design guide");
          }
        )
      );
    }

    // TRIGGER 4: Knowledge recency on analytics tab
    if (activeTab === "analytics") {
      const idCert = userContext.certifications["Instructional Design Foundations"];
      const daysSinceCert = idCert
        ? Math.floor(
            (new Date().getTime() - idCert.lastCompleted.getTime()) /
              (1000 * 60 * 60 * 24)
          )
        : 999;

      if (
        daysSinceCert > 90 &&
        !dismissedNudges.has("recency-Instructional Design Foundations")
      ) {
        newNudges.push(
          createKnowledgeRecencyNudge(
            "Instructional Design Foundations",
            daysSinceCert,
            contentContext.type,
            () => {
              console.log("Open ID refresher");
            }
          )
        );
      }
    }

    // TRIGGER 5: Tenure-calibrated on first visit to editor
    if (
      activeTab === "editor" &&
      !visitedTabs.has("editor") &&
      userContext.tenureBucket === "new" &&
      !dismissedNudges.has("tenure-new-Content Editor")
    ) {
      newNudges.push(
        createTenureNudge(
          "new",
          "Content Editor",
          "high-complexity",
          () => {
            console.log("Open guided walkthrough");
          }
        )
      );
    }

    // TRIGGER 6: Concept reinforcement on widgets tab
    if (
      activeTab === "widgets" &&
      userContext.assessmentScores["Microcopy Quality"] < 0.7 &&
      !dismissedNudges.has("concept-Microcopy Best Practices")
    ) {
      newNudges.push(
        createConceptReinforcementNudge(
          "Microcopy Best Practices",
          "Widget Configuration",
          () => {
            console.log("Open microcopy reference");
          }
        )
      );
    }

    if (newNudges.length > 0) {
      setActiveNudges([newNudges[0]]);
    }
  }, [
    activeTab,
    visitedTabs,
    dismissedNudges,
    companionCardVisible,
  ]);

  /* ── Nudge dismissal handler ── */
  const handleNudgeDismiss = useCallback(
    (nudgeId: string, reason?: string) => {
      setNudgeDismissalLog((prev) => [
        ...prev,
        { nudgeId, reason, timestamp: new Date() },
      ]);
      setDismissedNudges((prev) => new Set([...prev, nudgeId]));
      setActiveNudges((prev) => prev.filter((n) => n.id !== nudgeId));
      console.log("Nudge dismissed:", { nudgeId, reason, timestamp: new Date() });
    },
    []
  );

  const handleFaultChange = useCallback((val: number) => {
    setFaultPercent(val);
    if (Math.abs(val - lastFaultValue.current) >= 1) {
      setFaultEditCount((prev) => prev + 1);
      lastFaultValue.current = val;
    }
  }, []);

  const handleTabChange = useCallback((tab: string) => {
    setActiveTab(tab);
    setVisitedTabs((prev) => {
      if (prev.has(tab)) return prev;
      const next = new Set(prev);
      next.add(tab);
      return next;
    });
  }, []);

  const handleOpenTaskList = useCallback(() => {
    if ((window as any).__openAiHelperTasks) {
      (window as any).__openAiHelperTasks();
    }
  }, []);

  return (
    <div
      className="h-screen w-screen flex flex-col overflow-hidden"
      style={{ fontFamily: "Inter, sans-serif" }}
    >
      <Header />

      <div className="flex flex-1 overflow-hidden">
        {/* Left navigation */}
        <ClaimNavTree activeTab={activeTab} onTabChange={handleTabChange} />

        {/* Main content area */}
        <div className="flex flex-1 overflow-hidden">
          <ClaimContent
            activeTab={activeTab}
            onTabChange={handleTabChange}
            faultPercent={faultPercent}
            onFaultChange={handleFaultChange}
            faultEditCount={faultEditCount}
            biCoverageActive={biCoverageActive}
            onBiCoverageToggle={() => setBiCoverageActive(!biCoverageActive)}
            companionStage={companionStage}
            companionAnswers={companionAnswers}
            onCompanionStageChange={setCompanionStage}
            onCompanionAnswersChange={setCompanionAnswers}
            onOpenTaskList={handleOpenTaskList}
          />

          {/* Self Help panel (right sidebar) */}
          <WorkContextPanel />
        </div>
      </div>

      {/* AI Companion — floating overlay */}
      <AiHelper
        companionStage={companionStage}
        companionAnswers={companionAnswers}
        companionCardVisible={companionCardVisible}
        onTabChange={handleTabChange}
        visitedTabs={visitedTabs}
        activeTab={activeTab}
        onOpenTasks={handleOpenTaskList}
      />

      {/* Smart Nudges — floating notifications */}
      <AnimatePresence mode="wait">
        {activeNudges.map((nudge) => (
          <SmartNudge
            key={nudge.id}
            nudge={nudge}
            onDismiss={handleNudgeDismiss}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}