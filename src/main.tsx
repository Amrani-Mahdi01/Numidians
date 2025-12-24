import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import DeploymentLogger from "./lib/DeploymentLogger";

// Initialize deployment logging
DeploymentLogger.logAppStart();
DeploymentLogger.logEnvironment();

createRoot(document.getElementById("root")!).render(<App />);

// Log performance metrics after app loads
window.addEventListener("load", () => {
  DeploymentLogger.logPerformanceMetrics();
});

// Global error handling for deployment diagnostics
window.addEventListener("error", (event) => {
  DeploymentLogger.logRuntimeError("Window Error", event.error);
});

window.addEventListener("unhandledrejection", (event) => {
  DeploymentLogger.logRuntimeError("Unhandled Promise Rejection", event.reason);
});

