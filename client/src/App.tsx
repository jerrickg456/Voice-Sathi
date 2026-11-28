// client/src/App.tsx
import { useEffect } from "react";
import { Switch, Route, useLocation, useParams } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import HomePage from "@/pages/home";

/** /case/VS-2611-4F7A → opens the saved application pack on the main screen. */
function CaseRedirect() {
  const { ref } = useParams<{ ref: string }>();
  const [, navigate] = useLocation();
  useEffect(() => { window.location.replace(`/?case=${encodeURIComponent(ref ?? "")}`); }, [ref, navigate]);
  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Switch>
        <Route path="/case/:ref" component={CaseRedirect} />
        <Route component={HomePage} />
      </Switch>
    </QueryClientProvider>
  );
}
