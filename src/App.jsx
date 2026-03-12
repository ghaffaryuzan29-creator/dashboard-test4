import React, { useState } from "react";
import { C } from "./theme.js";
import BusinessOverview from "./components/BusinessOverview.jsx";
import AdsPerformance from "./components/AdsPerformance.jsx";

const TABS = [
  { id: "overview", label: "Business Overview", icon: "📈", color: C.accent },
  { id: "ads", label: "Ads Performance", icon: "🎯", color: C.shopee },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div style={{ background: C.bg, minHeight: "100vh", fontFamily: C.sans }}>

      {/* ── TOP HEADER ── */}
      <div style={{
        background: C.surface,
        borderBottom: `1px solid ${C.border}`,
        padding: "0 32px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: 60,
        position: "sticky",
        top: 0,
        zIndex: 50,
        backdropFilter: "blur(12px)",
      }}>
        {/* Logo + Brand */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 9,
            background: `linear-gradient(135deg, ${C.accent}, ${C.blue})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: C.sans, fontWeight: 800, fontSize: 14, color: "#000",
            flexShrink: 0,
          }}>G</div>
          <div>
            <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 15, letterSpacing: "-0.01em", lineHeight: 1.2 }}>LeJoise × Growbiz</div>
            <div style={{ color: C.textDim, fontSize: 9, fontFamily: C.mono, letterSpacing: "0.06em" }}>BUSINESS INTELLIGENCE · SHOPEE</div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={{ display: "flex", gap: 4, background: C.surfaceUp, borderRadius: 12, padding: 4, border: `1px solid ${C.border}` }}>
          {TABS.map(tab => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  background: active ? tab.color + "20" : "transparent",
                  color: active ? tab.color : C.textDim,
                  border: `1px solid ${active ? tab.color + "50" : "transparent"}`,
                  borderRadius: 9,
                  padding: "7px 18px",
                  fontSize: 12,
                  fontFamily: C.sans,
                  fontWeight: active ? 700 : 500,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 7,
                  transition: "all 0.18s",
                  whiteSpace: "nowrap",
                }}
              >
                <span style={{ fontSize: 13 }}>{tab.icon}</span>
                {tab.label}
                {active && (
                  <span style={{
                    width: 6, height: 6, borderRadius: "50%",
                    background: tab.color,
                    display: "inline-block",
                    animation: "pulse 2s infinite",
                  }} />
                )}
              </button>
            );
          })}
        </div>

        {/* Right meta */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>Nov 2025 – Feb 2026</div>
          <div style={{
            background: C.accentDim, color: C.accent,
            border: `1px solid ${C.accentMid}`,
            fontSize: 10, fontFamily: C.mono,
            padding: "4px 12px", borderRadius: 20,
            display: "flex", alignItems: "center", gap: 5,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: C.accent, display: "inline-block" }} />
            LIVE
          </div>
        </div>
      </div>

      {/* ── BREADCRUMB BAR ── */}
      <div style={{
        background: C.surface + "AA",
        borderBottom: `1px solid ${C.border}44`,
        padding: "8px 32px",
        display: "flex",
        alignItems: "center",
        gap: 8,
      }}>
        <span style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono }}>LeJoise</span>
        <span style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono }}>›</span>
        <span style={{ fontSize: 10, color: TABS.find(t => t.id === activeTab)?.color, fontFamily: C.mono, fontWeight: 600 }}>
          {TABS.find(t => t.id === activeTab)?.label}
        </span>
        {activeTab === "overview" && (
          <>
            <span style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono }}>›</span>
            <span style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono }}>Shopee Store Analytics</span>
          </>
        )}
        {activeTab === "ads" && (
          <>
            <span style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono }}>›</span>
            <span style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono }}>Shopee Ads + Meta CPAS</span>
          </>
        )}
      </div>

      {/* ── MAIN CONTENT ── */}
      <div style={{ padding: "28px 32px 64px", maxWidth: 1400, margin: "0 auto" }}>
        {activeTab === "overview" && <BusinessOverview />}
        {activeTab === "ads" && <AdsPerformance />}
      </div>

      {/* ── FOOTER ── */}
      <div style={{
        borderTop: `1px solid ${C.border}`,
        padding: "16px 32px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: C.surface,
      }}>
        <div style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono }}>
          LeJoise × Growbiz Business Intelligence Dashboard · Data: Nov 2025 – Feb 2026
        </div>
        <div style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono }}>
          Built with React + Recharts · Powered by Growbiz
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        * { box-sizing: border-box; }
        select option { background: #1A1E29; color: #E4E8F0; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #2A2F42; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #3D4560; }
      `}</style>
    </div>
  );
}
