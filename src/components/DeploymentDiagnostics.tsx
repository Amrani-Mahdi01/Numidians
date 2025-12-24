/**
 * Deployment Diagnostics Component
 * Add this to your admin page or any diagnostic route for troubleshooting
 */

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { AlertCircle, CheckCircle, AlertTriangle } from "lucide-react";
import DeploymentLogger from "@/lib/DeploymentLogger";

interface DiagnosticResult {
  name: string;
  status: "ok" | "error" | "warning";
  message: string;
  details?: string;
}

export const DeploymentDiagnostics = () => {
  const [results, setResults] = useState<DiagnosticResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const runDiagnostics = async () => {
    setIsLoading(true);
    const diagnostics: DiagnosticResult[] = [];

    // Environment check
    diagnostics.push({
      name: "Environment Variables",
      status: import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ? "ok" : "error",
      message: import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY 
        ? "All required environment variables configured"
        : "Missing required environment variables",
      details: `URL: ${import.meta.env.VITE_SUPABASE_URL ? "✓" : "✗"}, Key: ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ? "✓" : "✗"}`
    });

    // Supabase connection test
    try {
      const { data, error } = await supabase.from("gaming_rooms").select("count()", { count: "exact" }).limit(1);
      diagnostics.push({
        name: "Supabase Connection",
        status: error ? "error" : "ok",
        message: error ? `Connection failed: ${error.message}` : "Connection successful",
      });
    } catch (err) {
      diagnostics.push({
        name: "Supabase Connection",
        status: "error",
        message: `Exception: ${err instanceof Error ? err.message : String(err)}`,
      });
    }

    // Gaming Rooms data availability
    try {
      const { count, error } = await supabase.from("gaming_rooms").select("*", { count: "exact" }).eq("is_available", true);
      diagnostics.push({
        name: "Gaming Rooms",
        status: error ? "error" : "ok",
        message: error ? `Error loading: ${error.message}` : `Loaded successfully`,
        details: error ? undefined : `Available rooms: ${count || 0}`
      });
    } catch (err) {
      diagnostics.push({
        name: "Gaming Rooms",
        status: "error",
        message: `Exception: ${err instanceof Error ? err.message : String(err)}`,
      });
    }

    // Workshops data availability
    try {
      const { count, error } = await supabase.from("workshops").select("*", { count: "exact" }).eq("is_published", true);
      diagnostics.push({
        name: "Workshops",
        status: error ? "error" : "ok",
        message: error ? `Error loading: ${error.message}` : `Loaded successfully`,
        details: error ? undefined : `Published workshops: ${count || 0}`
      });
    } catch (err) {
      diagnostics.push({
        name: "Workshops",
        status: "error",
        message: `Exception: ${err instanceof Error ? err.message : String(err)}`,
      });
    }

    // Events data availability
    try {
      const { count, error } = await supabase.from("events").select("*", { count: "exact" }).eq("is_published", true);
      diagnostics.push({
        name: "Events",
        status: error ? "error" : "ok",
        message: error ? `Error loading: ${error.message}` : `Loaded successfully`,
        details: error ? undefined : `Published events: ${count || 0}`
      });
    } catch (err) {
      diagnostics.push({
        name: "Events",
        status: "error",
        message: `Exception: ${err instanceof Error ? err.message : String(err)}`,
      });
    }

    // Browser API checks
    const hasLocalStorage = (() => {
      try {
        const test = "__test__";
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
      } catch {
        return false;
      }
    })();

    diagnostics.push({
      name: "Local Storage",
      status: hasLocalStorage ? "ok" : "warning",
      message: hasLocalStorage ? "Available" : "Not available or disabled",
    });

    setResults(diagnostics);
    setIsLoading(false);

    // Log results to console
    console.log("[Diagnostics] Complete results:", diagnostics);
  };

  useEffect(() => {
    runDiagnostics();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "ok":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "error":
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ok":
        return "bg-green-500/10 border-green-500/30";
      case "error":
        return "bg-red-500/10 border-red-500/30";
      case "warning":
        return "bg-yellow-500/10 border-yellow-500/30";
      default:
        return "";
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ok":
        return <Badge className="bg-green-500">OK</Badge>;
      case "error":
        return <Badge className="bg-red-500">Error</Badge>;
      case "warning":
        return <Badge className="bg-yellow-500">Warning</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      <Card className="border-primary/20">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Deployment Diagnostics
          </CardTitle>
          <Button onClick={runDiagnostics} disabled={isLoading} variant="outline">
            {isLoading ? "Running..." : "Run Diagnostics"}
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {results.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Click "Run Diagnostics" to check system health</p>
            </div>
          ) : (
            results.map((result, idx) => (
              <div key={idx} className={`border rounded-lg p-4 ${getStatusColor(result.status)}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    {getStatusIcon(result.status)}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm">{result.name}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{result.message}</p>
                      {result.details && (
                        <p className="text-xs text-muted-foreground mt-1">{result.details}</p>
                      )}
                    </div>
                  </div>
                  {getStatusBadge(result.status)}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DeploymentDiagnostics;
