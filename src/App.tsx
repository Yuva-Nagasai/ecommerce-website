import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { Chatbot } from "@/components/chatbot";
import { RatingPrompt } from "@/components/rating-prompt";
import Home from "@/pages/home";
import ProductsPage from "@/pages/products";
import DealsPage from "@/pages/deals";
import ContactPage from "@/pages/contact";
import ProductRequestPage from "@/pages/product-request";
import AuthPage from "@/pages/auth";
import AdminDashboard from "@/pages/admin";
import UserDashboard from "@/pages/dashboard";
import NotFound from "@/pages/not-found";


function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/products" component={ProductsPage} />
      <Route path="/deals" component={DealsPage} />
      <Route path="/contact" component={ContactPage} />
      <Route path="/request-product" component={ProductRequestPage} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/dashboard" component={UserDashboard} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/login" component={AuthPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
          <RatingPrompt />
          <Chatbot />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
