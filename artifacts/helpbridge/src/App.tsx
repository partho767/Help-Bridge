import { Switch, Route, Router as WouterRouter, useLocation, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { UserProvider, useCurrentUser } from "@/contexts/user-context";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";
import Register from "@/pages/register";

import Home from "@/pages/home";
import BrowseRequests from "@/pages/browse-requests";
import NewRequest from "@/pages/new-request";
import RequestDetail from "@/pages/request-detail";
import UserProfile from "@/pages/user-profile";

const queryClient = new QueryClient();

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { currentUserId, isLoaded } = useCurrentUser();
  const [location] = useLocation();

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!currentUserId && location !== "/register") {
    return <Redirect to="/register" />;
  }

  if (currentUserId && location === "/register") {
    return <Redirect to="/" />;
  }

  return <>{children}</>;
}

function Router() {
  return (
    <AuthGuard>
      <Switch>
        <Route path="/register" component={Register} />
        <Route>
          <Layout>
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/requests" component={BrowseRequests} />
              <Route path="/requests/new" component={NewRequest} />
              <Route path="/requests/:id" component={RequestDetail} />
              <Route path="/profile/:id" component={UserProfile} />
              <Route component={NotFound} />
            </Switch>
          </Layout>
        </Route>
      </Switch>
    </AuthGuard>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <UserProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        </UserProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
