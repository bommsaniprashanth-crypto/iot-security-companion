import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Standard React Error Boundary to catch runtime crashes.
 */
class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = "/";
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-center">
          <div className="mb-6 rounded-full bg-status-critical/15 p-4">
            <AlertTriangle className="h-12 w-12 text-status-critical" />
          </div>
          <h1 className="mb-2 text-2xl font-bold text-foreground">Something went wrong</h1>
          <p className="mb-8 max-w-md text-muted-foreground">
            The application has encountered a runtime error. This might be due to missing data or a connection issue.
          </p>
          
          <div className="mb-8 max-h-48 w-full max-w-2xl overflow-auto rounded-lg border bg-secondary/50 p-4 text-left font-mono text-xs text-status-critical">
            <p className="font-bold">{this.state.error?.toString()}</p>
            <pre className="mt-2 text-[10px] opacity-70">
              {this.state.error?.stack}
            </pre>
          </div>

          <div className="flex gap-4">
            <Button onClick={this.handleReset} className="gap-2">
              <RotateCcw className="h-4 w-4" />
              Try Again
            </Button>
            <Button variant="outline" onClick={() => (window.location.href = "/")} className="gap-2">
              <Home className="h-4 w-4" />
              Go Home
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
