"use client";

import { useState } from "react";
import {
  TrendingUp,
  Download,
  Filter,
  Search,
  BarChart2,
  PieChart,
  Users,
  Building2,
  Info,
} from "lucide-react";

/* ─── Demo data ─────────────────────────────────────────────────── */

const WEEKLY_TREND = [
  { day: "Mon", genuine: 42, suspicious: 7, duplicate: 3 },
  { day: "Tue", genuine: 55, suspicious: 12, duplicate: 5 },
  { day: "Wed", genuine: 38, suspicious: 5, duplicate: 2 },
  { day: "Thu", genuine: 61, suspicious: 9, duplicate: 6 },
  { day: "Fri", genuine: 49, suspicious: 14, duplicate: 4 },
  { day: "Sat", genuine: 24, suspicious: 3, duplicate: 1 },
  { day: "Sun", genuine: 18, suspicious: 2, duplicate: 0 },
];

const FRAUD_TREND = [
  { month: "Jun", count: 4 },
  { month: "Jul", count: 7 },
  { month: "Aug", count: 5 },
  { month: "Sep", count: 11 },
  { month: "Oct", count: 9 },
  { month: "Nov", count: 14 },
];

const REGISTRATION_STATS = {
  companies: { total: 48, thisMonth: 7, verified: 41, pending: 7 },
  hr: { total: 213, thisMonth: 29, active: 189, pending: 24 },
  candidates: { total: 1847, thisMonth: 312, active: 1821 },
};

/* ─── SVG bar chart ──────────────────────────────────────────────── */
function VerificationBarChart() {
  const maxVal = Math.max(...WEEKLY_TREND.map((d) => d.genuine + d.suspicious + d.duplicate));
  const chartH = 120;
  const barW = 28;
  const gap = 20;
  const totalW = WEEKLY_TREND.length * (barW + gap) - gap;

  return (
    <div>
      <svg width="100%" viewBox={`0 0 ${totalW + 10} ${chartH + 36}`} style={{ overflow: "visible" }}>
        {WEEKLY_TREND.map((d, i) => {
          const x = i * (barW + gap);
          const genuineH = (d.genuine / maxVal) * chartH;
          const suspH = (d.suspicious / maxVal) * chartH;
          const dupH = (d.duplicate / maxVal) * chartH;
          const totalH = genuineH + suspH + dupH;
          return (
            <g key={d.day} transform={`translate(${x}, 0)`}>
              {/* duplicate (top) */}
              <rect
                x={0} y={chartH - totalH} width={barW} height={dupH}
                fill="var(--red)" rx={dupH > 2 ? 2 : 0}
              />
              {/* suspicious (middle) */}
              <rect
                x={0} y={chartH - totalH + dupH} width={barW} height={suspH}
                fill="var(--amber)"
              />
              {/* genuine (bottom) */}
              <rect
                x={0} y={chartH - genuineH} width={barW} height={genuineH}
                fill="var(--green)" rx={2}
              />
              <text
                x={barW / 2} y={chartH + 16}
                textAnchor="middle"
                fontSize={10}
                fill="var(--mute)"
                fontFamily="var(--bd)"
              >
                {d.day}
              </text>
            </g>
          );
        })}
      </svg>
      {/* Legend */}
      <div style={{ display: "flex", gap: 20, marginTop: 8 }}>
        {[
          { color: "var(--green)", label: "Genuine" },
          { color: "var(--amber)", label: "Suspicious" },
          { color: "var(--red)", label: "Duplicate" },
        ].map((l) => (
          <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: l.color, flexShrink: 0 }} />
            <span style={{ fontSize: "var(--xs)", fontFamily: "var(--bd)", color: "var(--mute)" }}>{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── SVG mini line chart for fraud trend ───────────────────────── */
function FraudLineChart() {
  const max = Math.max(...FRAUD_TREND.map((d) => d.count));
  const W = 300;
  const H = 80;
  const pts = FRAUD_TREND.map((d, i) => {
    const x = (i / (FRAUD_TREND.length - 1)) * (W - 24) + 12;
    const y = H - (d.count / max) * (H - 10) - 5;
    return `${x},${y}`;
  });

  return (
    <div>
      <svg width="100%" viewBox={`0 0 ${W} ${H + 20}`}>
        <polyline
          points={pts.join(" ")}
          fill="none"
          stroke="var(--red)"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {FRAUD_TREND.map((d, i) => {
          const x = (i / (FRAUD_TREND.length - 1)) * (W - 24) + 12;
          const y = H - (d.count / max) * (H - 10) - 5;
          return (
            <g key={d.month}>
              <circle cx={x} cy={y} r={4} fill="var(--red)" />
              <text x={x} y={H + 16} textAnchor="middle" fontSize={10} fill="var(--mute)" fontFamily="var(--bd)">
                {d.month}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ─── Donut-style distribution ──────────────────────────────────── */
function DistributionDonut() {
  const total = WEEKLY_TREND.reduce((s, d) => s + d.genuine + d.suspicious + d.duplicate, 0);
  const genuineTotal = WEEKLY_TREND.reduce((s, d) => s + d.genuine, 0);
  const suspTotal = WEEKLY_TREND.reduce((s, d) => s + d.suspicious, 0);
  const dupTotal = WEEKLY_TREND.reduce((s, d) => s + d.duplicate, 0);

  const segments = [
    { label: "Genuine", value: genuineTotal, color: "var(--green)" },
    { label: "Suspicious", value: suspTotal, color: "var(--amber)" },
    { label: "Duplicate", value: dupTotal, color: "var(--red)" },
  ];

  // Simple SVG arc donut
  const r = 44;
  const cx = 60;
  const cy = 60;
  let startAngle = -90;

  function arcPath(start: number, sweep: number) {
    const toRad = (d: number) => (d * Math.PI) / 180;
    const x1 = cx + r * Math.cos(toRad(start));
    const y1 = cy + r * Math.sin(toRad(start));
    const x2 = cx + r * Math.cos(toRad(start + sweep));
    const y2 = cy + r * Math.sin(toRad(start + sweep));
    const large = sweep > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
      <svg width={120} height={120}>
        {segments.map((seg) => {
          const sweep = (seg.value / total) * 360;
          const path = arcPath(startAngle, sweep - 1);
          startAngle += sweep;
          return (
            <path
              key={seg.label}
              d={path}
              fill="none"
              stroke={seg.color}
              strokeWidth={14}
              strokeLinecap="butt"
            />
          );
        })}
        <circle cx={cx} cy={cy} r={30} fill="var(--paper)" />
        <text x={cx} y={cy - 4} textAnchor="middle" fontSize={13} fontWeight="600" fill="var(--ink)" fontFamily="var(--bd)">
          {total}
        </text>
        <text x={cx} y={cy + 12} textAnchor="middle" fontSize={9} fill="var(--mute)" fontFamily="var(--bd)">
          total
        </text>
      </svg>
      <div style={{ display: "grid", gap: 8 }}>
        {segments.map((s) => (
          <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: s.color, flexShrink: 0 }} />
            <span style={{ fontSize: "var(--xs)", fontFamily: "var(--bd)", color: "var(--mute)" }}>{s.label}</span>
            <span style={{ marginLeft: "auto", fontSize: "var(--xs)", fontFamily: "var(--bd)", fontWeight: 600, color: "var(--ink)" }}>
              {s.value} ({Math.round((s.value / total) * 100)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Registration stats ─────────────────────────────────────────── */
function RegistrationStats() {
  const stats = REGISTRATION_STATS;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
      {[
        {
          icon: <Building2 className="w-4 h-4" style={{ color: "var(--blue)" }} />,
          label: "Companies",
          total: stats.companies.total,
          sub: `${stats.companies.verified} verified · ${stats.companies.pending} pending · +${stats.companies.thisMonth} this month`,
        },
        {
          icon: <Users className="w-4 h-4" style={{ color: "var(--blue)" }} />,
          label: "HR professionals",
          total: stats.hr.total,
          sub: `${stats.hr.active} active · ${stats.hr.pending} pending · +${stats.hr.thisMonth} this month`,
        },
        {
          icon: <Users className="w-4 h-4" style={{ color: "var(--green)" }} />,
          label: "Candidates",
          total: stats.candidates.total,
          sub: `${stats.candidates.active} registered · +${stats.candidates.thisMonth} this month`,
        },
      ].map((s) => (
        <div key={s.label} className="hs-card hs-pad">
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            {s.icon}
            <span style={{ fontSize: "var(--xs)", fontFamily: "var(--bd)", fontWeight: 600, color: "var(--mute)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              {s.label}
            </span>
          </div>
          <span style={{ display: "block", fontSize: "var(--xl)", fontFamily: "var(--hd)", color: "var(--ink)", lineHeight: 1.1, marginBottom: 6 }}>
            {s.total.toLocaleString()}
          </span>
          <span style={{ fontSize: "var(--xs)", color: "var(--mute)", fontFamily: "var(--bd)", lineHeight: 1.5 }}>
            {s.sub}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ─── Main AnalyticsPanel ─────────────────────────────────────────── */
export function AnalyticsPanel() {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <p style={{ fontSize: "var(--xs)", color: "var(--mute)", marginBottom: 4, fontFamily: "var(--bd)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Analytics
          </p>
          <h2 style={{ fontFamily: "var(--hd)", fontSize: "var(--xl)", color: "var(--ink)", margin: 0 }}>
            Platform analytics
          </h2>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button
            className="hs-btn alt sm"
            type="button"
            disabled
            title="Connects to backend in next phase"
            style={{ display: "flex", alignItems: "center", gap: 6 }}
          >
            <Download className="w-3.5 h-3.5" /> Export report
          </button>
        </div>
      </div>

      {/* Demo notice */}
      <div
        className="hs-card"
        style={{ padding: "10px 16px", marginBottom: 20, display: "flex", alignItems: "center", gap: 10, background: "var(--sand)", borderColor: "var(--amber)" }}
      >
        <Info className="w-4 h-4 shrink-0" style={{ color: "var(--amber)" }} />
        <span style={{ fontSize: "var(--xs)", color: "var(--amber)", fontFamily: "var(--bd)", fontWeight: 500 }}>
          Prototype Demonstration Data — charts show illustrative sample values, not live platform metrics.
        </span>
      </div>

      {/* KPI strip */}
      <RegistrationStats />

      <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Verification trend */}
        <div className="hs-card hs-pad">
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <BarChart2 className="w-4 h-4" style={{ color: "var(--blue)" }} />
            <span style={{ fontFamily: "var(--bd)", fontWeight: 600, fontSize: "var(--sm)", color: "var(--ink)" }}>
              Verification trends — past 7 days
            </span>
          </div>
          <VerificationBarChart />
        </div>

        {/* Distribution donut */}
        <div className="hs-card hs-pad">
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <PieChart className="w-4 h-4" style={{ color: "var(--blue)" }} />
            <span style={{ fontFamily: "var(--bd)", fontWeight: 600, fontSize: "var(--sm)", color: "var(--ink)" }}>
              Offer outcome distribution — past 7 days
            </span>
          </div>
          <DistributionDonut />
        </div>

        {/* Fraud trend */}
        <div className="hs-card hs-pad" style={{ gridColumn: "1 / -1" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <TrendingUp className="w-4 h-4" style={{ color: "var(--red)" }} />
            <span style={{ fontFamily: "var(--bd)", fontWeight: 600, fontSize: "var(--sm)", color: "var(--ink)" }}>
              Fraud report trend — past 6 months
            </span>
          </div>
          <FraudLineChart />
        </div>
      </div>
    </div>
  );
}
