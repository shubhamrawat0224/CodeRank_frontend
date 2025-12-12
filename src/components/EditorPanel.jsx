import React, { useState, useRef } from "react";
import AceEditor from "react-ace";
import "brace/mode/python";
import "brace/mode/javascript";
import "brace/theme/monokai";

export default function EditorPanel({
  onRun,
  initialCode = "",
  initialLang = "python",
  disabled = false,
}) {
  const [code, setCode] = useState(initialCode);
  const [language, setLanguage] = useState(initialLang);
  const [running, setRunning] = useState(false);

  const run = async () => {
    if (!onRun) return;
    setRunning(true);
    try {
      await onRun({ code, language });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="card left">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <div className="row">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="input"
            style={{ padding: "6px 8px" }}
          >
            <option value="python">Python</option>
            <option value="node">Node (JS)</option>
          </select>
          <div style={{ marginLeft: 8 }} className="small">
            Select language
          </div>
        </div>
        <div>
          <button
            className="btn"
            onClick={() => {
              setCode("");
            }}
          >
            Reset
          </button>
          <button
            className="btn primary"
            onClick={run}
            disabled={disabled || running}
            style={{ marginLeft: 8 }}
          >
            {running ? "Running..." : "Run"}
          </button>
        </div>
      </div>

      <AceEditor
        mode={language === "python" ? "python" : "javascript"}
        theme="monokai"
        name="code-editor"
        onChange={(v) => setCode(v)}
        value={code}
        width="100%"
        height="480px"
        setOptions={{ useWorker: false }}
        editorProps={{ $blockScrolling: true }}
      />
      <div className="footer-note">
        This runs code on the backend. Do not input secrets. Output is streamed
        to the right panel.
      </div>
    </div>
  );
}
