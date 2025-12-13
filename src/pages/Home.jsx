import React, { useState, useRef } from "react";
import { useJobs } from "../hooks/useJobs";
import { useAuth } from "../hooks/useAuth";
import EditorPanel from "../components/EditorPanel";
import ResultPanel from "../components/ResultPanel";
import JobCard from "../components/JobCard";

export default function Home() {
  const { jobs, fetchJobs, submitJob } = useJobs();
  const { user } = useAuth();
  const [selected, setSelected] = useState(null);
  const [logs, setLogs] = useState([]);
  const recentFetches = useRef(new Set());

  const handleRun = async ({ code, language }) => {
    if (!user) {
      window.location.href = "/login";
      return;
    }

    setLogs([]);

    const job = await submitJob(
      { code, language },

      // LOG STREAM HANDLER
      (log) => {
        setLogs((prev) => [...prev, log]);
      },

      // EVENT STREAM HANDLER
      (evt) => {
        console.log("[socket] jobEvent", evt);

        // ⚡ Update selected job immediately
        setSelected((prev) => {
          if (!prev) return prev;
          if (prev.id !== evt.jobId) return prev;

          return {
            ...prev,
            status: evt.status || prev.status,
            result: evt.result || prev.result,
          };
        });

        // ⚡ Only fetch Latest Job Listing
        if (evt.type === "completed" || evt.type === "failed") {
          const key = `${evt.jobId}:${evt.type}`;
          if (!recentFetches.current.has(key)) {
            recentFetches.current.add(key);

            fetchJobs().then(() => {
              // 🔥 FIX: re-select updated job from fresh list
              const updated = jobs.find((j) => j.id === evt.jobId);
              if (updated) setSelected(updated);
            });

            setTimeout(() => recentFetches.current.delete(key), 2000);
          }
        }
      }
    );

    // Select job immediately
    setSelected(job);
  };

  return (
    <div className="container layout">
      <div className="left">
        <EditorPanel onRun={handleRun} />
        <div style={{ marginTop: 12 }} className="card">
          <h4>Recent Jobs</h4>
          <div className="job-list">
            {jobs.map((j) => (
              <JobCard
                key={j.id}
                job={j}
                onSelect={(jb) => {
                  setSelected(jb);
                  setLogs([]);
                  try {
                    const sock = getSocket() || connectSocket();
                    if (sock && jb?.id) {
                      console.log(`[home] join existing job:${jb.id}`);
                      sock.emit("joinJob", { jobId: jb.id });
                    }
                  } catch {}
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <ResultPanel job={selected} logs={logs} />
    </div>
  );
}
