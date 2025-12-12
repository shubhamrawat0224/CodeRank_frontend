import React, { useEffect, useRef } from "react";

export default function ResultPanel({ job, logs }) {
  const logsRef = useRef(null);

  // auto-scroll logs
  useEffect(() => {
    if (logsRef.current) {
      logsRef.current.scrollTop = logsRef.current.scrollHeight;
    }
  }, [logs]);

  if (!job) {
    return (
      <div className="card right">
        <h3>Output</h3>
        <div className="small">No job selected.</div>
        <h4>Result</h4>
        <div className="small">Run code to see results.</div>
      </div>
    );
  }

  const result = job.result; // backend result

  return (
    <div className="card right">
      <h3>Output</h3>

      <div className="small">
        Job Status: <strong>{job.status || "..."}</strong>
      </div>

      <div ref={logsRef} className="logs">
        {logs.length === 0 && <div className="small">No logs yet.</div>}

        {logs.map((l, i) => (
          <div
            key={i}
            style={{
              whiteSpace: "pre-wrap",
              color: l.type === "stderr" ? "#ff9b9b" : "#bff2db",
            }}
          >
            {l.chunk}
          </div>
        ))}
      </div>

      <h4>Result</h4>

      {!result && (
        <div className="small">No final result yet. Wait for job to finish.</div>
      )}

      {result && (
        <>
          <div
            className={result.success ? "result-success" : "result-fail"}
            style={{ marginBottom: 8 }}
          >
            {result.success ? "Success" : "Failed"}
          </div>

          <div>
            <strong>stdout:</strong>
            <pre className="logs">{result.stdout || ""}</pre>
          </div>

          {result.stderr && (
            <div>
              <strong>stderr:</strong>
              <pre className="logs" style={{ color: "#ff9b84" }}>
                {result.stderr}
              </pre>
            </div>
          )}

          <div className="small">Exit Code: {result.exitCode}</div>
        </>
      )}
    </div>
  );
}
