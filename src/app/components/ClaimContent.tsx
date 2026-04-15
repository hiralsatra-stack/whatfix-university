import { useState } from "react";
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  LayoutList,
  Columns,
  FolderOpen,
  FileText,
  Pencil,
  Copy,
  MoreHorizontal,
  Plus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Sparkles,
  Eye,
  BarChart3,
  Puzzle,
  Palette,
  Tags,
  Settings,
  Info,
  Type,
  MousePointer,
  CheckSquare,
  MessageSquare,
  Lightbulb,
  X,
  AlertTriangle,
} from "lucide-react";
import { motion } from "motion/react";
import { LearningMoment } from "./LearningMoment";
import type { CompanionStage, CompanionAnswers } from "./LearningMoment";

interface ClaimContentProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  faultPercent: number;
  onFaultChange: (val: number) => void;
  faultEditCount: number;
  biCoverageActive: boolean;
  onBiCoverageToggle: () => void;
  companionStage: CompanionStage;
  companionAnswers: CompanionAnswers;
  onCompanionStageChange: (stage: CompanionStage) => void;
  onCompanionAnswersChange: (
    updater: (prev: CompanionAnswers) => CompanionAnswers
  ) => void;
  onOpenTaskList?: () => void;
}

export function ClaimContent({
  activeTab,
  onTabChange,
  faultPercent,
  onFaultChange,
  faultEditCount,
  biCoverageActive,
  onBiCoverageToggle,
  companionStage,
  companionAnswers,
  onCompanionStageChange,
  onCompanionAnswersChange,
  onOpenTaskList,
}: ClaimContentProps) {
  return (
    <div
      className="flex-1 flex flex-col overflow-hidden"
      style={{ fontFamily: "Inter, sans-serif" }}
    >
      {/* Tab content — wrapper with relative for learning moment positioning */}
      <div className="flex-1 relative overflow-hidden">
        <div className="h-full overflow-y-auto" style={{ backgroundColor: "#ffffff" }}>
          {activeTab === "content" && <ContentListView onTabChange={onTabChange} />}
          {activeTab === "editor" && (
            <EditorView
              faultEditCount={faultEditCount}
              onFaultChange={onFaultChange}
              faultPercent={faultPercent}
            />
          )}
          {activeTab === "analytics" && <AnalyticsView />}
          {activeTab === "widgets" && <WidgetsView />}
          {activeTab === "style" && <StyleView />}
          {activeTab === "tags" && <TagsView />}
          {activeTab === "settings" && <SettingsView />}
          {activeTab === "knowledge" && <KnowledgeContent />}
        </div>

        {/* Learning moment — floats above the content area */}
        <LearningMoment
          tabId={activeTab}
          faultPercent={faultPercent}
          faultEditCount={faultEditCount}
          onTabChange={onTabChange}
          companionStage={companionStage}
          companionAnswers={companionAnswers}
          onCompanionStageChange={onCompanionStageChange}
          onCompanionAnswersChange={onCompanionAnswersChange}
          onOpenTaskList={onOpenTaskList}
        />
      </div>
    </div>
  );
}

/* ── Content List View (Draft / Ready / Production) ── */
function ContentListView({ onTabChange }: { onTabChange: (tab: string) => void }) {
  const [activeSubTab, setActiveSubTab] = useState("draft");
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);
  const [filterActive, setFilterActive] = useState(true);

  const contentItems = [
    {
      id: "folder-1",
      name: "Employee Onboarding",
      type: "Folder",
      version: null,
      updatedOn: "Mar 01, 2026",
      updatedBy: "Hiral",
      createdBy: "Hiral",
      icon: "folder",
      count: 4,
    },
    {
      id: "article-1",
      name: "Add Bank Details — Guidance Flow",
      type: "Flow",
      version: 3,
      updatedOn: "Mar 08, 2026",
      updatedBy: "Hiral",
      createdBy: "Hiral",
      icon: "article",
      highlight: true,
    },
    {
      id: "article-2",
      name: "Select Tax Declarations — Smart Tips",
      type: "Smart Tip",
      version: 2,
      updatedOn: "Mar 05, 2026",
      updatedBy: "Hiral",
      createdBy: "Hiral",
      icon: "article",
    },
    {
      id: "article-3",
      name: "Benefits Plan Enrollment Checklist",
      type: "Task List",
      version: 1,
      updatedOn: "Feb 28, 2026",
      updatedBy: "Hiral",
      createdBy: "Hiral",
      icon: "article",
    },
    {
      id: "article-4",
      name: "Submit Onboarding Checklist — Popup",
      type: "Popup",
      version: 1,
      updatedOn: "Feb 25, 2026",
      updatedBy: "Hiral",
      createdBy: "Hiral",
      icon: "article",
    },
  ];

  return (
    <div className="p-6">
      {/* Page title + create button */}
      <div className="flex items-center justify-between mb-6">
        <h1 style={{ fontSize: "24px", fontWeight: 700, color: "#111827", margin: 0 }}>
          Content
        </h1>
        <button
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg cursor-pointer"
          style={{
            backgroundColor: "#c0502d",
            color: "#ffffff",
            fontSize: "13px",
            fontWeight: 600,
            border: "none",
          }}
        >
          Create content
          <ChevronDown size={14} />
        </button>
      </div>

      {/* Sub-tabs + toolbar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-0">
          {["Draft", "Ready", "Production"].map((tab) => {
            const tabId = tab.toLowerCase();
            const isActive = activeSubTab === tabId;
            return (
              <button
                key={tab}
                onClick={() => setActiveSubTab(tabId)}
                className="px-4 py-2.5 cursor-pointer relative"
                style={{
                  fontSize: "14px",
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? "#2563eb" : "#6b7280",
                  background: "transparent",
                  border: "none",
                  borderBottom: isActive ? "2px solid #2563eb" : "2px solid transparent",
                }}
              >
                {tab}
              </button>
            );
          })}

          <button
            className="flex items-center gap-1.5 px-3 py-2 ml-4 cursor-pointer"
            style={{
              fontSize: "13px",
              fontWeight: 500,
              color: "#2563eb",
              background: "transparent",
              border: "none",
            }}
          >
            <FolderOpen size={14} />
            Create folder
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Search */}
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-lg"
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e5e7eb",
              width: 220,
            }}
          >
            <Search size={14} style={{ color: "#9ca3af" }} />
            <span style={{ fontSize: "13px", color: "#9ca3af" }}>Search content</span>
          </div>

          {/* Filter */}
          <button
            onClick={() => setFilterActive(!filterActive)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg cursor-pointer"
            style={{
              fontSize: "13px",
              fontWeight: 500,
              color: filterActive ? "#2563eb" : "#374151",
              backgroundColor: filterActive ? "#eff6ff" : "#ffffff",
              border: filterActive ? "1px solid #93c5fd" : "1px solid #e5e7eb",
            }}
          >
            <SlidersHorizontal size={14} />
            Filter{filterActive ? " (1)" : ""}
          </button>

          {/* View toggles */}
          <div className="flex items-center border rounded-lg overflow-hidden" style={{ borderColor: "#e5e7eb" }}>
            <button className="p-2 cursor-pointer" style={{ background: "#f9fafb", border: "none", color: "#374151" }}>
              <LayoutGrid size={16} />
            </button>
            <button className="p-2 cursor-pointer" style={{ background: "#ffffff", border: "none", borderLeft: "1px solid #e5e7eb", color: "#9ca3af" }}>
              <Columns size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Content table */}
      <div
        className="rounded-lg overflow-hidden"
        style={{ border: "1px solid #e5e7eb" }}
      >
        <table className="w-full" style={{ fontSize: "13px" }}>
          <thead>
            <tr style={{ backgroundColor: "#f9fafb", borderBottom: "1px solid #e5e7eb" }}>
              <th className="text-left py-3 px-4" style={{ width: 32 }}>
                <input type="checkbox" className="w-4 h-4 rounded" style={{ accentColor: "#2563eb" }} />
              </th>
              <th className="text-left py-3 px-2" style={{ color: "#6b7280", fontWeight: 500 }}>
                <span className="flex items-center gap-1 cursor-pointer">
                  Name <ArrowUpDown size={12} />
                </span>
              </th>
              <th className="text-left py-3 px-2" style={{ color: "#6b7280", fontWeight: 500 }}>Type</th>
              <th className="text-left py-3 px-2" style={{ color: "#6b7280", fontWeight: 500 }}>Version</th>
              <th className="text-left py-3 px-2" style={{ color: "#6b7280", fontWeight: 500 }}>
                <span className="flex items-center gap-1 cursor-pointer">
                  Last updated on <ArrowUpDown size={12} />
                </span>
              </th>
              <th className="text-left py-3 px-2" style={{ color: "#6b7280", fontWeight: 500 }}>Last updated by</th>
              <th className="text-left py-3 px-2" style={{ color: "#6b7280", fontWeight: 500 }}>Created by</th>
            </tr>
          </thead>
          <tbody>
            {contentItems.map((item) => (
              <tr
                key={item.id}
                className="cursor-pointer"
                style={{
                  borderBottom: "1px solid #f3f4f6",
                  backgroundColor: hoveredRow === item.id
                    ? "#f0f7ff"
                    : item.highlight
                    ? "#fffbeb"
                    : "#ffffff",
                }}
                onMouseEnter={() => setHoveredRow(item.id)}
                onMouseLeave={() => setHoveredRow(null)}
                onClick={() => {
                  if (item.id === "article-1") {
                    onTabChange("editor");
                  }
                }}
              >
                <td className="py-3 px-4">
                  <input type="checkbox" className="w-4 h-4 rounded" style={{ accentColor: "#2563eb" }} />
                </td>
                <td className="py-3 px-2">
                  <div className="flex items-center gap-2">
                    {item.icon === "folder" ? (
                      <FolderOpen size={16} style={{ color: "#f59e0b" }} />
                    ) : (
                      <FileText size={16} style={{ color: "#6b7280" }} />
                    )}
                    <span style={{ fontWeight: 500, color: "#111827" }}>
                      {item.name}
                    </span>
                    {item.count !== undefined && (
                      <span style={{ fontSize: "12px", color: "#9ca3af" }}>
                        {item.count}
                      </span>
                    )}
                    {item.highlight && (
                      <span
                        className="px-1.5 py-0.5 rounded"
                        style={{
                          fontSize: "10px",
                          fontWeight: 600,
                          backgroundColor: "#fef3c7",
                          color: "#92400e",
                        }}
                      >
                        ACTIVE ASSIGNMENT
                      </span>
                    )}
                    {/* Action icons on hover */}
                    {hoveredRow === item.id && item.icon !== "folder" && (
                      <div className="flex items-center gap-1 ml-2">
                        <button className="p-1 rounded cursor-pointer" style={{ background: "transparent", border: "none", color: "#6b7280" }}>
                          <Pencil size={14} />
                        </button>
                        <button className="p-1 rounded cursor-pointer" style={{ background: "transparent", border: "none", color: "#6b7280" }}>
                          <Copy size={14} />
                        </button>
                        <button className="p-1 rounded cursor-pointer" style={{ background: "transparent", border: "none", color: "#6b7280" }}>
                          <MoreHorizontal size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </td>
                <td className="py-3 px-2" style={{ color: "#6b7280" }}>{item.type}</td>
                <td className="py-3 px-2">
                  {item.version ? (
                    <span style={{ color: "#2563eb", fontWeight: 500 }}>{item.version}</span>
                  ) : (
                    <span style={{ color: "#d1d5db" }}>—</span>
                  )}
                </td>
                <td className="py-3 px-2" style={{ color: "#6b7280" }}>{item.updatedOn}</td>
                <td className="py-3 px-2" style={{ color: "#6b7280" }}>{item.updatedBy}</td>
                <td className="py-3 px-2" style={{ color: "#6b7280" }}>{item.createdBy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4">
        <span style={{ fontSize: "13px", color: "#6b7280" }}>
          Rows 1-{contentItems.length} of {contentItems.length}
        </span>
        <div className="flex items-center gap-1">
          <button
            className="w-8 h-8 rounded flex items-center justify-center cursor-pointer"
            style={{ background: "#f9fafb", border: "1px solid #e5e7eb", color: "#9ca3af" }}
          >
            <ChevronLeft size={14} />
          </button>
          <button
            className="w-8 h-8 rounded flex items-center justify-center cursor-pointer"
            style={{ background: "#2563eb", border: "none", color: "#fff", fontSize: "12px", fontWeight: 600 }}
          >
            1
          </button>
          <button
            className="w-8 h-8 rounded flex items-center justify-center cursor-pointer"
            style={{ background: "#f9fafb", border: "1px solid #e5e7eb", color: "#9ca3af" }}
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Editor View — simulated flow/article editor ── */
function EditorView({
  faultEditCount,
  onFaultChange,
  faultPercent,
}: {
  faultEditCount: number;
  onFaultChange: (v: number) => void;
  faultPercent: number;
}) {
  const [stepCount, setStepCount] = useState(3);
  const [tooltipText, setTooltipText] = useState("Enter your bank account number in the format shown below.");
  const [selectedType, setSelectedType] = useState<string>("tooltip");

  /* Simulate "edits" by counting text changes as the edit trigger for companion */
  const handleTextChange = (text: string) => {
    setTooltipText(text);
    if (text.length > 0 && text.length % 20 === 0) {
      onFaultChange(faultPercent + 1);
    }
  };

  const interventionTypes = [
    { id: "tooltip", label: "Tooltip", icon: <MousePointer size={14} />, desc: "Contextual tooltip on field focus" },
    { id: "checklist", label: "Task List", icon: <CheckSquare size={14} />, desc: "Step-by-step checklist" },
    { id: "smarttip", label: "Smart Tip", icon: <Lightbulb size={14} />, desc: "Persistent guidance element" },
    { id: "popup", label: "Popup", icon: <MessageSquare size={14} />, desc: "Modal guidance overlay" },
  ];

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-4" style={{ fontSize: "13px", color: "#6b7280" }}>
        <span
          className="cursor-pointer"
          style={{ color: "#2563eb" }}
          onClick={() => {}}
        >
          Content
        </span>
        <ChevronRight size={12} />
        <span
          className="cursor-pointer"
          style={{ color: "#2563eb" }}
        >
          Employee Onboarding
        </span>
        <ChevronRight size={12} />
        <span style={{ color: "#111827", fontWeight: 500 }}>Add Bank Details — Guidance Flow</span>
      </div>

      {/* Title + status */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 style={{ fontSize: "20px", fontWeight: 700, color: "#111827", margin: 0 }}>
            Add Bank Details — Guidance Flow
          </h1>
          <div className="flex items-center gap-3 mt-1">
            <span
              className="px-2 py-0.5 rounded-full"
              style={{ fontSize: "11px", fontWeight: 600, backgroundColor: "#fef3c7", color: "#92400e" }}
            >
              DRAFT
            </span>
            <span style={{ fontSize: "12px", color: "#9ca3af" }}>Version 3 • Last saved 10 min ago</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="px-3 py-2 rounded-lg cursor-pointer flex items-center gap-1.5"
            style={{ fontSize: "12px", fontWeight: 500, color: "#374151", backgroundColor: "#f9fafb", border: "1px solid #e5e7eb" }}
          >
            <Eye size={14} />
            Preview
          </button>
          <button
            className="px-3 py-2 rounded-lg cursor-pointer"
            style={{ fontSize: "12px", fontWeight: 600, color: "#ffffff", backgroundColor: "#c0502d", border: "none" }}
          >
            Save & Continue
          </button>
        </div>
      </div>

      {/* Assignment context card */}
      <div
        className="rounded-lg p-4 mb-6"
        style={{ backgroundColor: "#fffbeb", border: "1px solid #fde68a" }}
      >
        <div className="flex items-start gap-3">
          <AlertTriangle size={18} style={{ color: "#d97706", flexShrink: 0, marginTop: 2 }} />
          <div>
            <div style={{ fontSize: "13px", fontWeight: 600, color: "#92400e", marginBottom: 4 }}>
              Certification Assignment: High-Risk Data Entry Step
            </div>
            <p style={{ fontSize: "12px", color: "#78350f", lineHeight: "1.6", margin: 0 }}>
              You are building guidance for "Add Bank Details" — a high-risk step in the employee onboarding workflow.
              Common issues include: missing mandatory fields, incorrect format, and user abandonment.
              Your guidance should help users complete this step accurately on the first attempt.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left: Flow steps */}
        <div className="col-span-2">
          {/* Intervention type selector */}
          <div
            className="rounded-lg p-4 mb-4"
            style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb" }}
          >
            <div style={{ fontSize: "13px", fontWeight: 600, color: "#111827", marginBottom: 12 }}>
              Choose Intervention Type
            </div>
            <div className="grid grid-cols-4 gap-2">
              {interventionTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedType(type.id)}
                  className="flex flex-col items-center gap-1.5 p-3 rounded-lg cursor-pointer"
                  style={{
                    backgroundColor: selectedType === type.id ? "#eff6ff" : "#f9fafb",
                    border: selectedType === type.id ? "2px solid #3b82f6" : "1px solid #e5e7eb",
                    color: selectedType === type.id ? "#1d4ed8" : "#6b7280",
                  }}
                >
                  {type.icon}
                  <span style={{ fontSize: "11px", fontWeight: 600 }}>{type.label}</span>
                  <span style={{ fontSize: "9px", textAlign: "center", color: "#9ca3af" }}>{type.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Flow steps */}
          <div
            className="rounded-lg p-4"
            style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb" }}
          >
            <div className="flex items-center justify-between mb-4">
              <div style={{ fontSize: "13px", fontWeight: 600, color: "#111827" }}>
                Flow Steps ({stepCount})
              </div>
              <button
                onClick={() => setStepCount(stepCount + 1)}
                className="flex items-center gap-1 px-2 py-1 rounded cursor-pointer"
                style={{ fontSize: "11px", fontWeight: 500, color: "#2563eb", backgroundColor: "#eff6ff", border: "1px solid #bfdbfe" }}
              >
                <Plus size={12} />
                Add Step
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {/* Step 1 */}
              <div
                className="rounded-lg p-3"
                style={{ backgroundColor: "#f9fafb", border: "1px solid #e5e7eb" }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: "#2563eb", color: "#fff", fontSize: "11px", fontWeight: 700 }}
                  >
                    1
                  </span>
                  <span style={{ fontSize: "12px", fontWeight: 600, color: "#111827" }}>
                    Welcome & Context
                  </span>
                  <span className="px-1.5 py-0.5 rounded" style={{ fontSize: "9px", backgroundColor: "#d1fae5", color: "#065f46", fontWeight: 500 }}>
                    Popup
                  </span>
                </div>
                <div
                  className="px-3 py-2 rounded"
                  style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb", fontSize: "12px", color: "#374151" }}
                >
                  "You're about to add your bank details for direct deposit. Have your bank routing number and account number ready."
                </div>
              </div>

              {/* Step 2 — active editing */}
              <div
                className="rounded-lg p-3"
                style={{ backgroundColor: "#eff6ff", border: "2px solid #3b82f6" }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: "#2563eb", color: "#fff", fontSize: "11px", fontWeight: 700 }}
                  >
                    2
                  </span>
                  <span style={{ fontSize: "12px", fontWeight: 600, color: "#111827" }}>
                    Field-Level Tooltip — Account Number
                  </span>
                  <span className="px-1.5 py-0.5 rounded" style={{ fontSize: "9px", backgroundColor: "#dbeafe", color: "#1e40af", fontWeight: 500 }}>
                    EDITING
                  </span>
                </div>
                <div className="mb-2">
                  <div style={{ fontSize: "10px", color: "#6b7280", marginBottom: 4 }}>Tooltip microcopy (≤140 chars)</div>
                  <textarea
                    value={tooltipText}
                    onChange={(e) => handleTextChange(e.target.value)}
                    className="w-full px-3 py-2 rounded"
                    rows={2}
                    style={{
                      fontSize: "12px",
                      color: "#374151",
                      backgroundColor: "#ffffff",
                      border: "1px solid #3b82f6",
                      outline: "none",
                      resize: "none",
                      fontFamily: "Inter, sans-serif",
                    }}
                  />
                  <div className="flex items-center justify-between mt-1">
                    <span style={{ fontSize: "10px", color: tooltipText.length > 140 ? "#dc2626" : "#9ca3af" }}>
                      {tooltipText.length}/140 characters
                    </span>
                    {tooltipText.length > 140 && (
                      <span style={{ fontSize: "10px", color: "#dc2626", fontWeight: 500 }}>
                        Exceeds recommended length
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div style={{ fontSize: "10px", color: "#6b7280" }}>Format example:</div>
                  <span
                    className="px-2 py-1 rounded"
                    style={{ fontSize: "11px", backgroundColor: "#f3f4f6", color: "#374151", fontFamily: "monospace" }}
                  >
                    123456789
                  </span>
                </div>
              </div>

              {/* Step 3 */}
              <div
                className="rounded-lg p-3"
                style={{ backgroundColor: "#f9fafb", border: "1px solid #e5e7eb" }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: "#6b7280", color: "#fff", fontSize: "11px", fontWeight: 700 }}
                  >
                    3
                  </span>
                  <span style={{ fontSize: "12px", fontWeight: 600, color: "#111827" }}>
                    Validation & Error Recovery
                  </span>
                  <span className="px-1.5 py-0.5 rounded" style={{ fontSize: "9px", backgroundColor: "#fef3c7", color: "#92400e", fontWeight: 500 }}>
                    TODO
                  </span>
                </div>
                <div
                  className="px-3 py-2 rounded"
                  style={{ backgroundColor: "#ffffff", border: "1px dashed #d1d5db", fontSize: "12px", color: "#9ca3af" }}
                >
                  Click to add error recovery guidance...
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Properties panel */}
        <div className="flex flex-col gap-4">
          {/* Step properties */}
          <div
            className="rounded-lg p-4"
            style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb" }}
          >
            <div style={{ fontSize: "13px", fontWeight: 600, color: "#111827", marginBottom: 12 }}>
              Step Properties
            </div>
            <div className="flex flex-col gap-3" style={{ fontSize: "12px" }}>
              <div>
                <div style={{ color: "#6b7280", marginBottom: 4, fontWeight: 500, fontSize: "11px" }}>Target Element</div>
                <div className="px-2 py-1.5 rounded" style={{ backgroundColor: "#f9fafb", border: "1px solid #e5e7eb", color: "#374151" }}>
                  #bank-account-input
                </div>
              </div>
              <div>
                <div style={{ color: "#6b7280", marginBottom: 4, fontWeight: 500, fontSize: "11px" }}>Trigger</div>
                <select className="w-full px-2 py-1.5 rounded" style={{ backgroundColor: "#f9fafb", border: "1px solid #e5e7eb", color: "#374151", fontSize: "12px" }}>
                  <option>On field focus</option>
                  <option>On page load</option>
                  <option>On click</option>
                </select>
              </div>
              <div>
                <div style={{ color: "#6b7280", marginBottom: 4, fontWeight: 500, fontSize: "11px" }}>Position</div>
                <select className="w-full px-2 py-1.5 rounded" style={{ backgroundColor: "#f9fafb", border: "1px solid #e5e7eb", color: "#374151", fontSize: "12px" }}>
                  <option>Bottom</option>
                  <option>Top</option>
                  <option>Left</option>
                  <option>Right</option>
                </select>
              </div>
            </div>
          </div>

          {/* Validation checklist */}
          <div
            className="rounded-lg p-4"
            style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb" }}
          >
            <div style={{ fontSize: "13px", fontWeight: 600, color: "#111827", marginBottom: 12 }}>
              Quality Checks
            </div>
            <div className="flex flex-col gap-2" style={{ fontSize: "11px" }}>
              {[
                { label: "Microcopy ≤ 140 chars", done: tooltipText.length <= 140 },
                { label: "Action verb first", done: /^[A-Z][a-z]/.test(tooltipText) },
                { label: "Format example included", done: true },
                { label: "Error recovery step added", done: false },
                { label: "Tested in staging", done: false },
              ].map((check) => (
                <div key={check.label} className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded flex items-center justify-center"
                    style={{
                      backgroundColor: check.done ? "#d1fae5" : "#f3f4f6",
                      border: check.done ? "1px solid #6ee7b7" : "1px solid #d1d5db",
                    }}
                  >
                    {check.done && (
                      <span style={{ fontSize: "10px", color: "#059669" }}>✓</span>
                    )}
                  </div>
                  <span style={{ color: check.done ? "#059669" : "#6b7280" }}>{check.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Target app preview */}
          <div
            className="rounded-lg p-4"
            style={{ backgroundColor: "#f9fafb", border: "1px solid #e5e7eb" }}
          >
            <div style={{ fontSize: "13px", fontWeight: 600, color: "#111827", marginBottom: 8 }}>
              Target Application
            </div>
            <div style={{ fontSize: "11px", color: "#6b7280" }}>
              <div className="flex justify-between mb-1"><span>App:</span><span style={{ fontWeight: 500, color: "#374151" }}>Workday HR</span></div>
              <div className="flex justify-between mb-1"><span>Page:</span><span style={{ fontWeight: 500, color: "#374151" }}>Employee Onboarding</span></div>
              <div className="flex justify-between mb-1"><span>Step:</span><span style={{ fontWeight: 500, color: "#d97706" }}>Add Bank Details</span></div>
              <div className="flex justify-between"><span>Risk Level:</span><span style={{ fontWeight: 600, color: "#dc2626" }}>HIGH</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Analytics View ── */
function AnalyticsView() {
  return (
    <div className="p-6">
      <h1 style={{ fontSize: "24px", fontWeight: 700, color: "#111827", margin: "0 0 24px 0" }}>
        Guidance Analytics
      </h1>
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Total Flows", value: "4", change: "+1 this week" },
          { label: "Completion Rate", value: "67%", change: "↑ 12% from last month" },
          { label: "Drop-off Rate", value: "23%", change: "Step 2: Bank Details", alert: true },
        ].map((metric) => (
          <div key={metric.label} className="rounded-lg p-4" style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb" }}>
            <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: 4 }}>{metric.label}</div>
            <div style={{ fontSize: "28px", fontWeight: 700, color: metric.alert ? "#dc2626" : "#111827" }}>{metric.value}</div>
            <div style={{ fontSize: "11px", color: metric.alert ? "#dc2626" : "#6b7280", marginTop: 4 }}>{metric.change}</div>
          </div>
        ))}
      </div>
      <div className="rounded-lg p-4" style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb" }}>
        <div style={{ fontSize: "14px", fontWeight: 600, color: "#111827", marginBottom: 16 }}>Flow Performance — Add Bank Details</div>
        <div className="flex flex-col gap-3">
          {[
            { step: "Step 1: Welcome", completions: 245, rate: 95 },
            { step: "Step 2: Account Number", completions: 178, rate: 73 },
            { step: "Step 3: Routing Number", completions: 165, rate: 67 },
            { step: "Step 4: Confirmation", completions: 158, rate: 64 },
          ].map((step) => (
            <div key={step.step} className="flex items-center gap-3">
              <span style={{ fontSize: "12px", color: "#374151", width: 200, flexShrink: 0 }}>{step.step}</span>
              <div className="flex-1 h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: "#f3f4f6" }}>
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${step.rate}%`,
                    backgroundColor: step.rate > 80 ? "#22c55e" : step.rate > 60 ? "#f59e0b" : "#ef4444",
                  }}
                />
              </div>
              <span style={{ fontSize: "11px", fontWeight: 600, color: "#374151", width: 40, textAlign: "right" }}>{step.rate}%</span>
              <span style={{ fontSize: "10px", color: "#9ca3af", width: 80 }}>{step.completions} users</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Widgets View ── */
function WidgetsView() {
  return (
    <div className="p-6">
      <h1 style={{ fontSize: "24px", fontWeight: 700, color: "#111827", margin: "0 0 24px 0" }}>Widgets</h1>
      <div className="grid grid-cols-2 gap-4">
        {[
          { name: "Self Help Widget", status: "Active", type: "Knowledge Base", users: "1.2K" },
          { name: "Onboarding Beacon", status: "Active", type: "Beacon", users: "890" },
          { name: "Task List Widget", status: "Draft", type: "Checklist", users: "—" },
          { name: "Feedback Popup", status: "Active", type: "Survey", users: "456" },
        ].map((w) => (
          <div key={w.name} className="rounded-lg p-4" style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb" }}>
            <div className="flex items-center justify-between mb-2">
              <span style={{ fontSize: "14px", fontWeight: 600, color: "#111827" }}>{w.name}</span>
              <span
                className="px-2 py-0.5 rounded-full"
                style={{
                  fontSize: "10px",
                  fontWeight: 600,
                  backgroundColor: w.status === "Active" ? "#d1fae5" : "#f3f4f6",
                  color: w.status === "Active" ? "#065f46" : "#6b7280",
                }}
              >
                {w.status}
              </span>
            </div>
            <div style={{ fontSize: "12px", color: "#6b7280" }}>Type: {w.type}</div>
            <div style={{ fontSize: "12px", color: "#6b7280" }}>Users: {w.users}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Style View ── */
function StyleView() {
  return (
    <div className="p-6">
      <h1 style={{ fontSize: "24px", fontWeight: 700, color: "#111827", margin: "0 0 24px 0" }}>Style</h1>
      <div className="rounded-lg p-4" style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb" }}>
        <div style={{ fontSize: "14px", fontWeight: 600, color: "#111827", marginBottom: 16 }}>Theme Customization</div>
        <div className="grid grid-cols-2 gap-4" style={{ fontSize: "12px" }}>
          <div>
            <div style={{ color: "#6b7280", marginBottom: 4, fontWeight: 500 }}>Primary Color</div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded" style={{ backgroundColor: "#c0502d" }} />
              <span style={{ color: "#374151" }}>#c0502d</span>
            </div>
          </div>
          <div>
            <div style={{ color: "#6b7280", marginBottom: 4, fontWeight: 500 }}>Secondary Color</div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded" style={{ backgroundColor: "#2563eb" }} />
              <span style={{ color: "#374151" }}>#2563eb</span>
            </div>
          </div>
          <div>
            <div style={{ color: "#6b7280", marginBottom: 4, fontWeight: 500 }}>Font Family</div>
            <span style={{ color: "#374151" }}>Inter</span>
          </div>
          <div>
            <div style={{ color: "#6b7280", marginBottom: 4, fontWeight: 500 }}>Border Radius</div>
            <span style={{ color: "#374151" }}>8px</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Tags View ── */
function TagsView() {
  return (
    <div className="p-6">
      <h1 style={{ fontSize: "24px", fontWeight: 700, color: "#111827", margin: "0 0 24px 0" }}>Tags</h1>
      <div className="rounded-lg p-4" style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb" }}>
        <div className="flex flex-wrap gap-2">
          {["onboarding", "high-risk", "data-entry", "bank-details", "compliance", "HR", "employee", "new-hire"].map((tag) => (
            <span
              key={tag}
              className="px-3 py-1.5 rounded-full"
              style={{ fontSize: "12px", backgroundColor: "#f3f4f6", color: "#374151", border: "1px solid #e5e7eb" }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Settings View ── */
function SettingsView() {
  return (
    <div className="p-6">
      <h1 style={{ fontSize: "24px", fontWeight: 700, color: "#111827", margin: "0 0 24px 0" }}>Settings</h1>
      <div className="flex flex-col gap-4">
        {[
          { label: "Content Governance", desc: "Set review workflows and approval rules", status: "Configured" },
          { label: "User Segmentation", desc: "Define user groups for targeted guidance", status: "3 segments" },
          { label: "Maintenance Reminders", desc: "Auto-flag stale content for review", status: "Every 90 days" },
          { label: "Publishing Rules", desc: "QA checklist required before publish", status: "Enabled" },
        ].map((s) => (
          <div key={s.label} className="rounded-lg p-4 flex items-center justify-between" style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb" }}>
            <div>
              <div style={{ fontSize: "14px", fontWeight: 600, color: "#111827" }}>{s.label}</div>
              <div style={{ fontSize: "12px", color: "#6b7280" }}>{s.desc}</div>
            </div>
            <span className="px-3 py-1 rounded-full" style={{ fontSize: "11px", fontWeight: 500, backgroundColor: "#f3f4f6", color: "#374151" }}>
              {s.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Knowledge Tab ── */
function KnowledgeContent() {
  return (
    <div className="p-6">
      <div className="rounded-lg p-4" style={{ backgroundColor: "#fff", border: "1px solid #e5e7eb" }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles size={16} style={{ color: "#6366f1" }} />
              <span style={{ fontSize: "16px", fontWeight: 700, color: "#111827" }}>
                Supplementary Knowledge
              </span>
              <span className="px-1.5 py-0.5 rounded" style={{ backgroundColor: "#eef2ff", color: "#6366f1", fontSize: "10px", fontWeight: 600 }}>AI</span>
            </div>
            <p style={{ fontSize: "12px", color: "#9ca3af", margin: "4px 0 0 0" }}>
              Instructional design references and best practices for this assignment
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="p-3 rounded-lg" style={{ backgroundColor: "#fffbeb", border: "1px solid #fde68a" }}>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-1.5 py-0.5 rounded" style={{ backgroundColor: "#fef3c7", color: "#92400e", fontSize: "10px", fontWeight: 600 }}>HIGH-RISK</span>
              <span style={{ fontWeight: 600, color: "#111827", fontSize: "13px" }}>Data Entry Steps — Intervention Strategy</span>
            </div>
            <p style={{ color: "#6b7280", lineHeight: "1.6", margin: 0, fontSize: "12px" }}>
              For data-entry steps like bank details, avoid long tooltips. Use 1 instruction + example format.
              If multiple mandatory fields exist, chunk into a checklist rather than one long step.
              If errors happen often, add a "What to do if you see X error" callout.
            </p>
          </div>

          <div className="p-3 rounded-lg" style={{ backgroundColor: "#f0f4f8", border: "1px solid #e2e8f0" }}>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-1.5 py-0.5 rounded" style={{ backgroundColor: "#e0e7ff", color: "#4338ca", fontSize: "10px", fontWeight: 600 }}>GUIDE</span>
              <span style={{ fontWeight: 600, color: "#111827", fontSize: "13px" }}>Microcopy Best Practices</span>
            </div>
            <p style={{ color: "#6b7280", lineHeight: "1.6", margin: 0, fontSize: "12px" }}>
              Good microcopy: ≤140 characters, starts with an action verb, includes a format example for data entry fields.
              Bad microcopy: passive voice, jargon-heavy, no example, exceeds 2 lines on mobile.
            </p>
          </div>

          <div className="p-3 rounded-lg" style={{ backgroundColor: "#f9fafb", border: "1px solid #e5e7eb" }}>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-1.5 py-0.5 rounded" style={{ backgroundColor: "#e0f2fe", color: "#0369a1", fontSize: "10px", fontWeight: 600 }}>BEST PRACTICE</span>
              <span style={{ fontWeight: 600, color: "#111827", fontSize: "13px" }}>Error Recovery Patterns</span>
            </div>
            <p style={{ color: "#6b7280", lineHeight: "1.6", margin: 0, fontSize: "12px" }}>
              Always include error recovery guidance for high-risk steps. Pattern: Acknowledge error → Explain cause → Provide fix action → Show example of correct input.
              Steps without error recovery have 34% higher abandonment rates.
            </p>
          </div>

          <div className="p-3 rounded-lg" style={{ backgroundColor: "#f9fafb", border: "1px solid #e5e7eb" }}>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-1.5 py-0.5 rounded" style={{ backgroundColor: "#fce7f3", color: "#9d174d", fontSize: "10px", fontWeight: 600 }}>POLICY</span>
              <span style={{ fontWeight: 600, color: "#111827", fontSize: "13px" }}>HR Policy — Bank Details Formatting</span>
            </div>
            <p style={{ color: "#6b7280", lineHeight: "1.6", margin: 0, fontSize: "12px" }}>
              Bank account numbers must be 9-12 digits. Routing numbers are exactly 9 digits.
              Employee must confirm details twice before submission. Invalid entries trigger a review by Payroll.
            </p>
          </div>

          <div className="p-3 rounded-lg" style={{ backgroundColor: "#f9fafb", border: "1px solid #e5e7eb" }}>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-1.5 py-0.5 rounded" style={{ backgroundColor: "#d1fae5", color: "#065f46", fontSize: "10px", fontWeight: 600 }}>REFERENCE</span>
              <span style={{ fontWeight: 600, color: "#111827", fontSize: "13px" }}>Testing & Validation Checklist</span>
            </div>
            <p style={{ color: "#6b7280", lineHeight: "1.6", margin: 0, fontSize: "12px" }}>
              Before publishing: (1) Test with 1-2 real users in staging, (2) Verify tooltip renders on target element,
              (3) Check mobile responsiveness, (4) Confirm analytics tracking fires on each step,
              (5) Get SME sign-off on accuracy of content.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
