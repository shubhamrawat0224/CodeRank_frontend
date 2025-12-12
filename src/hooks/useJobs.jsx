import { useState, useEffect, useRef } from "react";
import api from "../services/api";
import { connectSocket, getSocket } from "../services/socket";

export function useJobs() {
  const [jobs, setJobs] = useState([]);
  const socketRef = useRef(null);
  const callbacksRef = useRef({});
  const recentEventsRef = useRef(new Set());

  const fetchJobs = async () => {
    try {
      const res = await api.get("/jobs");
      setJobs(res.data.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchJobs();

    // connect socket once and attach global handlers
    socketRef.current = connectSocket() || getSocket();
    const sock = socketRef.current;
    if (sock) {
      sock.on("jobLog", (d) => {
        try {
          const jobId = d.jobId || d.job?.jobId;
          if (!jobId) return;
          const key = `log:${jobId}:${d.seq || Date.now()}`;
          if (recentEventsRef.current.has(key)) return;
          recentEventsRef.current.add(key);
          setTimeout(() => recentEventsRef.current.delete(key), 2000);
          // call per-job callback if present
          const cb = callbacksRef.current[jobId];
          cb && cb.onLog && cb.onLog(d);
        } catch (e) {
          console.error(e);
        }
      });

      sock.on("jobEvent", (e) => {
        try {
          const jobId = e.jobId;
          if (!jobId) return;
          const key = `evt:${jobId}:${e.type}:${JSON.stringify(
            e.result || {}
          )}`;
          if (recentEventsRef.current.has(key)) return;
          recentEventsRef.current.add(key);
          setTimeout(() => recentEventsRef.current.delete(key), 2000);

          // update jobs list with event data if available
          if (e.status || e.result) {
            setJobs((prev) =>
              prev.map((j) =>
                j.id === jobId
                  ? {
                      ...j,
                      status: e.status || j.status,
                      result: e.result || j.result,
                    }
                  : j
              )
            );
          }

          // call per-job callback if present
          const cb = callbacksRef.current[jobId];
          cb && cb.onEvent && cb.onEvent(e);
        } catch (err) {
          console.error(err);
        }
      });
    }
    // eslint-disable-next-line
  }, []);

  async function submitJob(payload, onLog, onEvent) {
    const res = await api.post("/jobs", payload);
    let job = res.data.data;

    // ensure socket is connected
    socketRef.current = connectSocket() || getSocket();
    console.log("[jobs] submitJob created job", job?.id);
    if (socketRef.current && job?.id) {
      const room = `job:${job.id}`;
      // register per-job callbacks for the global handlers
      callbacksRef.current[job.id] = { onLog, onEvent };
      // emit join to tell server to add this socket to the job room
      console.log(`[jobs] emitting joinJob for job:${job.id}`);
      socketRef.current.emit("joinJob", { jobId: job.id });
    }

    // optimistic add
    setJobs((prev) => [job, ...prev]);

    // Immediately fetch persisted job state to avoid missing a fast completion
    try {
      const fresh = await api.get(`/jobs/${job.id}`);
      const persisted = fresh.data.data;
      setJobs((prev) => {
        return prev.map((j) => (j.id === persisted.id ? persisted : j));
      });
      job = persisted;
    } catch (e) {
      // ignore — network may fail but socket will update later
    }

    return job;
  }

  return { jobs, fetchJobs, submitJob };
}
