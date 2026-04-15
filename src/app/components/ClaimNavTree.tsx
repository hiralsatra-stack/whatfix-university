import { useState } from "react";
import {
  LayoutDashboard,
  Puzzle,
  BarChart3,
  Palette,
  Tags,
  Settings,
  Bell,
  BookOpen,
  MessageCircle,
  User,
  ChevronDown,
} from "lucide-react";

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
}

function NavItem({ icon, label, active, onClick }: NavItemProps) {
  return (
    <button
      className="flex items-center gap-3 px-4 py-2.5 w-full cursor-pointer transition-colors rounded-lg"
      style={{
        backgroundColor: active ? "#374151" : "transparent",
        color: active ? "#ffffff" : "#d1d5db",
        fontSize: "13px",
        fontWeight: active ? 600 : 400,
        border: "none",
        textAlign: "left",
      }}
      onClick={onClick}
    >
      <span className="shrink-0" style={{ opacity: active ? 1 : 0.7 }}>{icon}</span>
      <span>{label}</span>
    </button>
  );
}

interface WhatfixNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function ClaimNavTree({ activeTab, onTabChange }: WhatfixNavProps) {
  const [accountOpen, setAccountOpen] = useState(false);

  const mainNavItems = [
    { id: "content", label: "Content", icon: <LayoutDashboard size={18} /> },
    { id: "widgets", label: "Widgets", icon: <Puzzle size={18} /> },
    { id: "analytics", label: "Guidance analytics", icon: <BarChart3 size={18} /> },
    { id: "style", label: "Style", icon: <Palette size={18} /> },
    { id: "tags", label: "Tags", icon: <Tags size={18} /> },
    { id: "settings", label: "Settings", icon: <Settings size={18} /> },
  ];

  /* Map any "editor" sub-tab back to "content" for nav highlight */
  const activeNavId = ["editor", "content"].includes(activeTab) ? "content" : activeTab;

  return (
    <div
      className="h-full flex flex-col shrink-0"
      style={{
        width: "240px",
        backgroundColor: "#1f2937",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* Organization selector */}
      <div
        className="flex items-center gap-2 px-4 py-3 cursor-pointer"
        style={{ borderBottom: "1px solid #374151" }}
        onClick={() => setAccountOpen(!accountOpen)}
      >
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: "#374151", border: "1px solid #4b5563" }}
        >
          <User size={14} style={{ color: "#9ca3af" }} />
        </div>
        <div className="flex-1 min-w-0">
          <div
            className="truncate"
            style={{ fontSize: "13px", fontWeight: 500, color: "#e5e7eb" }}
          >
            hiral_mirror
          </div>
        </div>
        <ChevronDown
          size={14}
          style={{
            color: "#9ca3af",
            transform: accountOpen ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s ease",
          }}
        />
      </div>

      {/* Main navigation */}
      <div className="flex-1 flex flex-col py-2 px-2 gap-0.5 overflow-y-auto">
        {mainNavItems.map((item) => (
          <NavItem
            key={item.id}
            icon={item.icon}
            label={item.label}
            active={activeNavId === item.id}
            onClick={() => onTabChange(item.id === "content" ? "content" : item.id)}
          />
        ))}
      </div>

      {/* Bottom nav items */}
      <div
        className="flex flex-col px-2 py-2 gap-0.5"
        style={{ borderTop: "1px solid #374151" }}
      >
        <NavItem
          icon={
            <div
              className="w-5 h-5 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "#7c3aed", color: "#fff", fontSize: "10px", fontWeight: 700 }}
            >
              H
            </div>
          }
          label="Hiral"
          onClick={() => {}}
        />
        <NavItem
          icon={<Bell size={18} />}
          label="Notifications"
          onClick={() => {}}
        />
        <NavItem
          icon={<BookOpen size={18} />}
          label="Resources"
          onClick={() => {}}
        />
        <NavItem
          icon={<MessageCircle size={18} />}
          label="Chat"
          onClick={() => {}}
        />
      </div>

      {/* Whatfix logo at bottom */}
      <div
        className="flex items-center justify-center py-3"
        style={{ borderTop: "1px solid #374151" }}
      >
        <div className="flex items-center gap-1.5">
          <svg width="16" height="16" viewBox="0 0 32 32" fill="none">
            <rect x="4" y="4" width="24" height="24" rx="4" fill="#c0502d" />
            <path d="M10 16 L16 10 L22 16 L16 22 Z" fill="#e8733a" />
            <path d="M13 16 L16 13 L19 16 L16 19 Z" fill="#ffffff" />
          </svg>
          <span style={{ fontSize: "11px", fontWeight: 600, color: "#9ca3af" }}>
            whatfix
          </span>
        </div>
      </div>
    </div>
  );
}
