import { spawn } from "child_process";
import path from "path";

const pythonProcess = spawn("python", ["server_python/main.py"], {
  cwd: process.cwd(),
  env: { ...process.env, NODE_ENV: process.env.NODE_ENV || "development" },
  stdio: "inherit",
});

pythonProcess.on("error", (err) => {
  console.error("Failed to start Python server:", err);
  process.exit(1);
});

pythonProcess.on("exit", (code) => {
  process.exit(code || 0);
});

process.on("SIGINT", () => {
  pythonProcess.kill("SIGINT");
});

process.on("SIGTERM", () => {
  pythonProcess.kill("SIGTERM");
});
