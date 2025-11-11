import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, ArrowRight, Eye, EyeOff, User, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { ForgotPassword } from "@/components/forgot-password";
import { ResetPassword } from "@/components/reset-password";

export default function AuthPage() {
  const { isAuthenticated, user, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<"login" | "signup" | "forgot" | "reset">("login");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: "",
  });

  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Redirect if already authenticated or handle reset password mode
  useEffect(() => {
    // Check if we're in reset password mode
    const params = new URLSearchParams(window.location.search);
    const resetToken = params.get('token');
    
    if (resetToken) {
      setMode('reset');
    } else if (!authLoading && isAuthenticated) {
      if (user?.role === "admin") {
        setLocation("/admin");
      } else {
        setLocation("/dashboard");
      }
    }
  }, [isAuthenticated, user, authLoading, setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/signup";
      const body = mode === "login" 
        ? { email: formData.email, password: formData.password }
        : {
            email: formData.email,
            password: formData.password,
            name: formData.name,
            phone: formData.phone || undefined,
            address: formData.address || undefined,
          };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      // Handle both login and signup responses
      if (data.user) {
        // Invalidate and refetch auth query to refresh user state
        await queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
        
        // Wait for the query to refetch and complete
        try {
          await queryClient.refetchQueries({ queryKey: ["/api/auth/me"] });
        } catch (e) {
          console.error('Auth verification error:', e);
        }

        // Merge guest cart if exists (for both login and signup)
        if (data.user?.role === "user") {
          const guestCart = localStorage.getItem('guestCart');
          if (guestCart) {
            try {
              const cartItems = JSON.parse(guestCart);
              if (Array.isArray(cartItems) && cartItems.length > 0) {
                // Merge cart items
                for (const item of cartItems) {
                  await fetch('/api/cart/add', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({
                      productId: item.productId,
                      quantity: item.quantity
                    })
                  });
                }
                localStorage.removeItem('guestCart');
              }
            } catch (e) {
              console.error('Cart merge error:', e);
            }
          }
        }

        // Redirect based on role
        if (data.user.role === "admin") {
          setLocation("/admin");
        } else {
          setLocation("/dashboard");
        }
      }
    } catch (error: any) {
      setError(error.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    setMode("forgot");
    setError("");
  };

  const handleBackToLogin = () => {
    setMode("login");
    setError("");
  };


  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-50 to-white dark:from-gray-950 dark:to-gray-900 py-6 sm:py-12 px-2 sm:px-4 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-orange-500/10 to-red-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 w-full max-w-md px-2 sm:px-0">
          {/* Card Container */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-500 to-red-600 p-8 text-white text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-white/10 backdrop-blur-sm" />
              <div className="relative">
                <motion.div
                  key={isLogin ? "login-icon" : "signup-icon"}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ duration: 0.5 }}
                  className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/20 mb-4"
                >
                  {isLogin ? (
                    <Lock className="h-8 w-8" />
                  ) : (
                    <Sparkles className="h-8 w-8" />
                  )}
                </motion.div>
                <h2 className="text-3xl font-bold mb-2">
                  {isLogin ? "Welcome Back" : "Get Started"}
                </h2>
                <p className="text-white/90">
                  {isLogin ? "Sign in to access your account" : "Create your account today"}
                </p>
              </div>
            </div>

            {/* Form Container */}
            <div className="p-8 relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {mode === "forgot" && (
                    <ForgotPassword onBack={handleBackToLogin} />
                  )}
                  
                  {mode === "reset" && (
                    <ResetPassword />
                  )}

                  {(mode === "login" || mode === "signup") && (
                    <form onSubmit={handleSubmit} className="space-y-6">
                      {/* Error message */}
                      {error && (
                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
                          {error}
                        </div>
                      )}

                      {/* Name field - only for signup */}
                      {mode === "signup" && (
                        <div className="space-y-2">
                          <Label htmlFor="name">Full Name</Label>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <Input
                              id="name"
                              type="text"
                              placeholder="John Doe"
                              value={formData.name}
                              onChange={(e) =>
                                setFormData({ ...formData, name: e.target.value })
                              }
                              className="pl-10 h-12 border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-orange-500"
                              required
                            />
                          </div>
                        </div>
                      )}

                      {/* Email field */}
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                          <Input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={formData.email}
                            onChange={(e) =>
                              setFormData({ ...formData, email: e.target.value })
                            }
                            className="pl-10 h-12 border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-orange-500"
                            required
                          />
                        </div>
                      </div>

                      {/* Password field */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="password">Password</Label>
                          {mode === "login" && (
                            <button
                              type="button"
                              onClick={handleForgotPassword}
                              className="text-sm text-orange-600 hover:text-orange-700"
                            >
                              Forgot password?
                            </button>
                          )}
                        </div>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                          <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={(e) =>
                              setFormData({ ...formData, password: e.target.value })
                            }
                            className="pl-10 pr-10 h-12 border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-orange-500"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showPassword ? (
                              <EyeOff className="h-5 w-5" />
                            ) : (
                              <Eye className="h-5 w-5" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Phone field - only for signup */}
                      {mode === "signup" && (
                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone Number (Optional)</Label>
                          <Input
                            id="phone"
                            type="tel"
                            placeholder="+1 234 567 8900"
                            value={formData.phone}
                            onChange={(e) =>
                              setFormData({ ...formData, phone: e.target.value })
                            }
                            className="h-12 border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-orange-500"
                          />
                        </div>
                      )}

                      {/* Address field - only for signup */}
                      {mode === "signup" && (
                        <div className="space-y-2">
                          <Label htmlFor="address">Address (Optional)</Label>
                          <Input
                            id="address"
                            type="text"
                            placeholder="123 Main St, City, Country"
                            value={formData.address}
                            onChange={(e) =>
                              setFormData({ ...formData, address: e.target.value })
                            }
                            className="h-12 border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-orange-500"
                          />
                        </div>
                      )}

                      {/* Submit button */}
                      <Button
                        type="submit"
                        disabled={loading}
                        className="w-full h-12 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-lg font-semibold group disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loading ? "Please wait..." : (mode === "login" ? "Sign In" : "Create Account")}
                        {!loading && <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />}
                      </Button>
                    </form>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Toggle mode - only show for login/signup */}
            {(mode === "login" || mode === "signup") && (
              <div className="px-8 py-6 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-800 text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
                  <button
                    onClick={() => {
                      setMode(mode === "login" ? "signup" : "login");
                      setFormData({ name: "", email: "", password: "", phone: "", address: "" });
                      setError("");
                    }}
                    className="font-semibold text-orange-600 hover:text-orange-700 transition-colors"
                  >
                    {mode === "login" ? "Sign up" : "Sign in"}
                  </button>
                </p>
              </div>
            )}
          </motion.div>

          {/* Additional info */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6"
          >
            By continuing, you agree to our{" "}
            <a href="#" className="text-orange-600 hover:text-orange-700">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="#" className="text-orange-600 hover:text-orange-700">
              Privacy Policy
            </a>
          </motion.p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
