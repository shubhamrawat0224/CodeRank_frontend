import React from "react";

export default function JobCard({ job, onSelect }) {
  return (
    <div
      className="card"
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <div>
        <div style={{ fontSize: 14, fontWeight: 600 }}>{job.id}</div>
        <div className="small">
          {job.language} • {new Date(job.createdAt).toLocaleString()}
        </div>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <div className="small">{job.status}</div>
        <button className="btn" onClick={() => onSelect(job)}>
          View
        </button>
      </div>
    </div>
  );
}
