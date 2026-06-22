import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider } from "@/contexts/AppContext";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { DashboardLayout } from "@/layouts/DashboardLayout";

import Calculator from "@/pages/Calculator";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import Profile from "@/pages/Profile";
import Contacts from "@/pages/Contacts";
import SOS from "@/pages/SOS";
import AlertHistory from "@/pages/History";
import JourneyMonitor from "@/pages/Journey";
import Reports from "@/pages/Reports";
import Analytics from "@/pages/Analytics";
import CommunityMap from "@/pages/CommunityMap";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function ProtectedPage({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <DashboardLayout>{children}</DashboardLayout>
    </ProtectedRoute>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Calculator} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/dashboard">
        <ProtectedPage><Dashboard /></ProtectedPage>
      </Route>
      <Route path="/profile">
        <ProtectedPage><Profile /></ProtectedPage>
      </Route>
      <Route path="/contacts">
        <ProtectedPage><Contacts /></ProtectedPage>
      </Route>
      <Route path="/sos">
        <ProtectedPage><SOS /></ProtectedPage>
      </Route>
      <Route path="/history">
        <ProtectedPage><AlertHistory /></ProtectedPage>
      </Route>
      <Route path="/journey">
        <ProtectedPage><JourneyMonitor /></ProtectedPage>
      </Route>
      <Route path="/reports">
        <ProtectedPage><Reports /></ProtectedPage>
      </Route>
      <Route path="/analytics">
        <ProtectedPage><Analytics /></ProtectedPage>
      </Route>
      <Route path="/community-map">
        <ProtectedPage><CommunityMap /></ProtectedPage>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AppProvider>
    </QueryClientProvider>
  );
}

export default App;
