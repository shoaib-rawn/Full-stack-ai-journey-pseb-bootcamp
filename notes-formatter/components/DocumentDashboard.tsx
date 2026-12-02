"use client";

import { useState } from "react";
import type { Dashboard, WorkSource } from "../lib/document-work";

export default function DocumentDashboard({ dashboard, sources }: { dashboard: Dashboard; sources: WorkSource[] }) {
  const [filter, setFilter] = useState("");
  const rows = dashboard.rows.filter(({ label }) => label.toLowerCase().includes(filter.trim().toLowerCase()));
  return <div className="document-dashboard">
    <dl className="kpi-metrics" aria-label="Metrics for all included inputs">
      {dashboard.metrics.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
    <label>Filter chart by item<input type="search" value={filter} onChange={(event) => setFilter(event.target.value)} /></label>
    <ul className="kpi-chart" aria-label="Chart of included inputs">
      {rows.map(({ label, value, magnitude, negative, citation }, index) => {
        const source = sources[citation - 1];
        return <li key={`${citation}-${index}`}>
          <details>
            <summary><span>{label}</span><strong>{value}</strong></summary>
            {source && <p dir="auto">{source.label} · {source.excerpt}</p>}
          </details>
          <div className="kpi-bar" aria-hidden="true"><span data-negative={negative} style={{ width: `${magnitude}%` }} /></div>
        </li>;
      })}
    </ul>
    {!rows.length && <p className="chat-empty">No chart items match the filter.</p>}
  </div>;
}
