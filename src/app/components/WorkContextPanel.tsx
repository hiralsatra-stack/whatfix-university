import { HelpCircle } from "lucide-react";

/* Self Help sidebar — Whatfix native element (blue pill on right edge) */
export function WorkContextPanel() {
  return (
    <div
      className="h-full flex items-center shrink-0 relative"
      style={{
        width: "40px",
        backgroundColor: "#ffffff",
        borderLeft: "1px solid #e5e7eb",
      }}
    >
      {/* Self Help pill button */}
      <div
        className="absolute right-0 top-1/3 flex flex-col items-center cursor-pointer"
        style={{
          backgroundColor: "#3b5998",
          borderRadius: "8px 0 0 8px",
          padding: "12px 8px",
          boxShadow: "-2px 2px 8px rgba(0,0,0,0.15)",
        }}
      >
        <span
          style={{
            writingMode: "vertical-rl",
            textOrientation: "mixed",
            fontSize: "12px",
            fontWeight: 600,
            color: "#ffffff",
            letterSpacing: "0.5px",
            marginBottom: 8,
          }}
        >
          Self Help
        </span>
        <HelpCircle size={18} style={{ color: "#ffffff" }} />
      </div>
    </div>
  );
}
