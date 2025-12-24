/**
 * Deployment Logging Utility for Numidians
 * This file provides structured logging for deployment diagnostics
 */

export const DeploymentLogger = {
  // Environment info
  logEnvironment: () => {
    console.log("[Deployment] Environment Information:");
    console.log("[Deployment] - Node Env:", process.env.NODE_ENV);
    console.log("[Deployment] - Supabase URL:", import.meta.env.VITE_SUPABASE_URL ? "✓ Configured" : "✗ Missing");
    console.log("[Deployment] - Supabase Key:", import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ? "✓ Configured" : "✗ Missing");
    console.log("[Deployment] - Browser:", navigator.userAgent.substring(0, 50) + "...");
  },

  // Supabase connection test
  logSupabaseConnection: async (supabase: any) => {
    try {
      console.log("[Deployment] Testing Supabase connection...");
      const { data, error } = await supabase.from("gaming_rooms").select("count()", { count: "exact" });
      if (error) {
        console.error("[Deployment] Supabase connection error:", error);
        return false;
      }
      console.log("[Deployment] ✓ Supabase connection successful");
      return true;
    } catch (err) {
      console.error("[Deployment] Exception testing Supabase:", err);
      return false;
    }
  },

  // Data availability check
  logDataAvailability: async (supabase: any) => {
    console.log("[Deployment] Checking data availability...");
    
    const tables = ["gaming_rooms", "workshops", "events"];
    const results: Record<string, any> = {};

    for (const table of tables) {
      try {
        const { data, error, count } = await supabase.from(table).select("*", { count: "exact" }).limit(1);
        if (error) {
          results[table] = { status: "error", message: error.message };
          console.error(`[Deployment] ${table}: ✗ Error -`, error.message);
        } else {
          results[table] = { status: "ok", count: count || 0 };
          console.log(`[Deployment] ${table}: ✓ ${count || 0} records`);
        }
      } catch (err) {
        results[table] = { status: "exception", message: String(err) };
        console.error(`[Deployment] ${table}: ✗ Exception -`, err);
      }
    }

    return results;
  },

  // Application startup log
  logAppStart: () => {
    console.log("\n========== NUMIDIANS DEPLOYMENT LOG ==========");
    console.log("[Deployment] Application starting at:", new Date().toISOString());
    console.log("[Deployment] Version: 1.0.0");
    console.log("[Deployment] URL:", window.location.href);
    console.log("===============================================\n");
  },

  // Runtime error logging
  logRuntimeError: (context: string, error: any) => {
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`[Deployment] [${context}] Runtime Error at ${timestamp}:`, errorMessage);
    if (error instanceof Error && error.stack) {
      console.error("[Deployment] Stack trace:", error.stack);
    }
  },

  // Performance metrics
  logPerformanceMetrics: () => {
    if (window.performance && window.performance.timing) {
      const perfData = window.performance.timing;
      const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
      const connectTime = perfData.responseEnd - perfData.requestStart;
      const renderTime = perfData.domComplete - perfData.domLoading;

      console.log("[Deployment] Performance Metrics:");
      console.log(`[Deployment] - Page Load Time: ${pageLoadTime}ms`);
      console.log(`[Deployment] - Connection Time: ${connectTime}ms`);
      console.log(`[Deployment] - Render Time: ${renderTime}ms`);
    }
  },
};

// Export for use in main.tsx
export default DeploymentLogger;
