import {
  Grid3X3,
  ChevronLeft,
} from "lucide-react";

export function Header() {
  return (
    <div className="flex flex-col" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Survey banner */}
      <div
        className="flex items-center justify-center px-4 py-1.5"
        style={{ backgroundColor: "#1a1a2e", color: "#e0d4f7", fontSize: "12px" }}
      >
        <span>✨ We'd love to understand the AI tools used at your workplace. Take a quick survey & share your valuable feedback: </span>
        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          style={{ color: "#fbbf24", fontWeight: 600, textDecoration: "underline", marginLeft: 4 }}
        >
          Take Survey
        </a>
        <span>✨</span>
      </div>

      {/* Main header */}
      <div
        className="flex items-center justify-between px-4 h-12"
        style={{ backgroundColor: "#ffffff", borderBottom: "1px solid #e5e7eb" }}
      >
        <div className="flex items-center gap-3">
          {/* Whatfix orange diamond logo */}
          <div className="flex items-center gap-2">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
              <rect x="4" y="4" width="24" height="24" rx="4" transform="rotate(0 16 16)" fill="#c0502d" />
              <path d="M10 16 L16 10 L22 16 L16 22 Z" fill="#e8733a" />
              <path d="M13 16 L16 13 L19 16 L16 19 Z" fill="#ffffff" />
            </svg>
            <span style={{ fontSize: "15px", fontWeight: 700, color: "#1f2937" }}>
              Guidance
            </span>
          </div>

          {/* App grid */}
          <button
            className="p-1.5 rounded cursor-pointer"
            style={{ background: "transparent", border: "none", color: "#6b7280" }}
          >
            <Grid3X3 size={18} />
          </button>
        </div>

        {/* Right side — collapse button */}
        <div className="flex items-center gap-2">
          <button
            className="w-6 h-6 rounded-full flex items-center justify-center cursor-pointer"
            style={{
              backgroundColor: "#f3f4f6",
              border: "1px solid #e5e7eb",
              color: "#6b7280",
            }}
          >
            <ChevronLeft size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
