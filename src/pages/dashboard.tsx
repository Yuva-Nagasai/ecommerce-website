import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { AnnouncementBar } from "@/components/announcement-bar";
import { Footer } from "@/components/footer";
import { useAuth } from "@/hooks/useAuth";
import { 
  User, ShoppingCart, Package, LogOut, 
  Trash2, Plus, Minus, CreditCard, Edit2, Save, X, Tag, Check, XCircle, Star, Menu
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

const REVIEW_PROMPT_STORAGE_PREFIX = "digitalhub_review_prompt_order_";
const REVIEW_STAR_VALUES = [1, 2, 3, 4, 5];

export default function UserDashboard() {
  const { user: authUser, isAuthenticated, refreshUser, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("profile");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: "",
    phone: "",
    address: "",
  });
  const [saving, setSaving] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [loadingOrder, setLoadingOrder] = useState(false);
  const [reviewForms, setReviewForms] = useState<Record<string, { rating: number; comment: string }>>({});
  const [activeReviewProductId, setActiveReviewProductId] = useState<string | null>(null);
  const [submittingReviewId, setSubmittingReviewId] = useState<string | null>(null);

  useEffect(() => {
    // Wait for auth to finish loading before checking
    if (authLoading) {
      return; // Still loading
    }
    
    if (!isAuthenticated) {
      setLocation('/auth');
      return;
    }

    // Check URL params for tab
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (tab) {
      setActiveTab(tab);
    }

    // Initialize profile data
    if (authUser) {
      setProfileData({
        name: authUser.name || "",
        phone: authUser.phone || "",
        address: authUser.address || "",
      });
    }

    loadData();
  }, [isAuthenticated, authUser, authLoading]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [cartRes, ordersRes] = await Promise.all([
        fetch('/api/cart', { credentials: 'include' })
          .then(async r => {
            if (!r.ok) {
              console.error('Cart API error:', r.status, r.statusText);
              return [];
            }
            return r.json();
          })
          .catch(err => {
            console.error('Cart fetch error:', err);
            return [];
          }),
        fetch('/api/orders', { credentials: 'include' })
          .then(async r => {
            if (!r.ok) return [];
            return r.json();
          })
          .catch(() => [])
      ]);
      // Ensure cartRes is an array
      const cartData = Array.isArray(cartRes) ? cartRes : (cartRes?.items || []);
      setCartItems(cartData);
      setOrders(Array.isArray(ordersRes) ? ordersRes : []);
    } catch (error) {
      console.error('Error loading data:', error);
      setCartItems([]);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!orders.length) return;
    if (typeof window === "undefined") return;

    const pendingOrder = orders.find((order) => {
      if (!order || order.status !== 'completed') return false;
      return !window.localStorage.getItem(`${REVIEW_PROMPT_STORAGE_PREFIX}${order.id}`);
    });

    if (pendingOrder) {
      window.localStorage.setItem(`${REVIEW_PROMPT_STORAGE_PREFIX}${pendingOrder.id}`, 'shown');
      openOrderDetails(pendingOrder.id, { promptReview: true });
    }
  }, [orders]);

  const handleRemoveFromCart = async (cartItemId: string) => {
    try {
      const res = await fetch(`/api/cart/${cartItemId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (res.ok) {
        toast({ title: "Success", description: "Item removed from cart" });
        loadData();
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to remove item", variant: "destructive" });
    }
  };

  const handleUpdateQuantity = async (cartItemId: string, quantity: number) => {
    if (quantity < 1) {
      handleRemoveFromCart(cartItemId);
      return;
    }
    try {
      const res = await fetch(`/api/cart/${cartItemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ quantity })
      });
      if (res.ok) {
        loadData();
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to update quantity", variant: "destructive" });
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
      localStorage.removeItem('guestCart');
      window.location.href = '/';
    } catch (error) {
      window.location.href = '/';
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(profileData)
      });

      if (res.ok) {
        const data = await res.json();
        toast({ title: "Success", description: "Profile updated successfully!" });
        setIsEditing(false);
        // Refresh user data
        if (refreshUser) {
          await refreshUser();
        }
      } else {
        const error = await res.json();
        throw new Error(error.message || 'Failed to update profile');
      }
    } catch (error: any) {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to update profile",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    // Reset to original values
    if (authUser) {
      setProfileData({
        name: authUser.name || "",
        phone: authUser.phone || "",
        address: authUser.address || "",
      });
    }
    setIsEditing(false);
  };

  const openOrderDetails = async (orderId: string, options?: { promptReview?: boolean; keepDialog?: boolean }) => {
    try {
      setLoadingOrder(true);
      setSelectedOrderId(orderId);
      if (!options?.keepDialog) {
        setOrderDialogOpen(true);
      } else if (!orderDialogOpen) {
        setOrderDialogOpen(true);
      }
      const res = await fetch(`/api/orders/${orderId}`, { credentials: 'include' });
      if (!res.ok) {
        throw new Error('Failed to load order details');
      }
      const data = await res.json();
      setSelectedOrder(data);
      const existingForms: Record<string, { rating: number; comment: string }> = {};
      if (Array.isArray(data.items)) {
        data.items.forEach((item: any) => {
          if (item.userReview) {
            existingForms[item.productId] = {
              rating: item.userReview.rating,
              comment: item.userReview.comment || "",
            };
          }
        });
      }
      setReviewForms(existingForms);
      if (options?.promptReview && Array.isArray(data.items)) {
        const pendingItem = data.items.find((item: any) => !item.userReview);
        if (pendingItem) {
          setReviewForms(prev => ({
            ...prev,
            [pendingItem.productId]: prev[pendingItem.productId] ?? { rating: 5, comment: "" },
          }));
          setActiveReviewProductId(pendingItem.productId);
        }
      } else if (!options?.keepDialog) {
        setActiveReviewProductId(null);
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to load order details", variant: "destructive" });
      if (!options?.keepDialog) {
        setOrderDialogOpen(false);
      }
    } finally {
      setLoadingOrder(false);
    }
  };

  const startReview = (productId: string) => {
    setActiveReviewProductId(productId);
    setReviewForms((prev) => ({
      ...prev,
      [productId]: prev[productId] ?? { rating: 5, comment: "" },
    }));
  };

  const updateReviewField = (productId: string, field: "rating" | "comment", value: number | string) => {
    setReviewForms((prev) => ({
      ...prev,
      [productId]: {
        rating: field === "rating" ? (value as number) : (prev[productId]?.rating ?? 5),
        comment: field === "comment" ? (value as string) : (prev[productId]?.comment ?? ""),
      },
    }));
  };

  const submitReview = async (productId: string) => {
    const form = reviewForms[productId];
    if (!form) {
      toast({ title: "Error", description: "Please share your feedback first.", variant: "destructive" });
      return;
    }

    if (!form.rating) {
      toast({ title: "Rating required", description: "Select a rating to continue.", variant: "destructive" });
      return;
    }

    if (form.comment.trim().length < 10) {
      toast({
        title: "More details needed",
        description: "Please provide at least 10 characters describing your experience.",
        variant: "destructive",
      });
      return;
    }

    try {
      setSubmittingReviewId(productId);
      const res = await fetch(`/api/products/${productId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          rating: form.rating,
          comment: form.comment.trim(),
        }),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => null);
        throw new Error(error?.message || 'Failed to submit review');
      }

      toast({ title: "Thank you!", description: "Your review has been submitted." });
      await queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      await queryClient.invalidateQueries({ queryKey: ['/api/products/featured'] });
      if (selectedOrderId) {
        await openOrderDetails(selectedOrderId, { keepDialog: true });
      }
      setActiveReviewProductId(null);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to submit review",
        variant: "destructive",
      });
    } finally {
      setSubmittingReviewId(null);
    }
  };

  if (!isAuthenticated || !authUser) {
    return null;
  }

  const user = authUser;

  const totalCartAmount = cartItems.reduce((sum, item) => {
    return sum + parseFloat(item.product?.price || '0') * item.quantity;
  }, 0);

  const discountAmount = appliedCoupon 
    ? (totalCartAmount * appliedCoupon.discountPercent) / 100 
    : 0;

  const finalAmount = totalCartAmount - discountAmount;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError("Please enter a coupon code");
      return;
    }

    setValidatingCoupon(true);
    setCouponError("");

    try {
      const res = await fetch('/api/coupon/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ code: couponCode.trim().toUpperCase() })
      });

      // Check if response is actually JSON
      const contentType = res.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await res.text();
        console.error('Non-JSON response received:', text.substring(0, 200));
        throw new Error('Server returned non-JSON response. Please check the API endpoint.');
      }

      const data = await res.json();
      console.log('Coupon validation response:', { status: res.status, data });

      if (res.ok && data.valid === true) {
        setAppliedCoupon(data.deal);
        setCouponError("");
        toast({ 
          title: "Coupon Applied!", 
          description: `${data.deal.discountPercent}% discount applied successfully` 
        });
      } else {
        setAppliedCoupon(null);
        const errorMsg = data.message || "Invalid or expired coupon code";
        setCouponError(errorMsg);
        toast({ 
          title: "Invalid Coupon", 
          description: errorMsg,
          variant: "destructive"
        });
      }
    } catch (error: any) {
      console.error('Coupon validation error:', error);
      setAppliedCoupon(null);
      const errorMsg = error.message || "Failed to validate coupon code. Please try again.";
      setCouponError(errorMsg);
      toast({ 
        title: "Error", 
        description: errorMsg,
        variant: "destructive"
      });
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError("");
  };

  const menuItems = [
    { id: "profile", label: "Profile", icon: User },
    { id: "cart", label: "Cart", icon: ShoppingCart, badge: cartItems.length },
    { id: "orders", label: "Orders", icon: Package, badge: orders.length },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      <AnnouncementBar />
      <Header />
      <div className="flex flex-1 min-h-0">
        {/* Sidebar */}
        <aside className={`
          fixed md:sticky md:top-[140px] top-[140px] left-0 z-50
          w-full md:w-64 h-auto md:h-[calc(100vh-280px)] bg-card border-b md:border-r border-border
          transform transition-transform duration-300 ease-in-out md:translate-x-0
          ${sidebarOpen ? 'translate-y-0' : '-translate-y-full md:translate-y-0'}
          shadow-lg md:shadow-sm pointer-events-auto
          ${!sidebarOpen ? 'hidden md:flex' : 'flex'}
        `}>
          <div className="flex flex-col h-full">
            {/* Sidebar Header */}
            <div className="flex items-center justify-between p-4 border-b border-border md:hidden">
              <h2 className="text-lg font-semibold">My Account</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(false)}
                className="md:hidden"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            
            <div className="p-6 border-b border-border bg-card bg-gradient-to-br from-orange-500/10 to-red-500/10 flex-shrink-0">
              <h2 className="text-xl font-bold mb-1 text-foreground">My Account</h2>
              <p className="text-sm text-muted-foreground">Welcome back, {user.name || user.email}!</p>
            </div>

            {/* Navigation Menu */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto min-h-0">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`
                      w-full flex items-center gap-3 px-4 py-3 rounded-lg
                      text-sm font-medium transition-all duration-200 relative
                      ${
                        activeTab === item.id
                          ? 'bg-orange-500 text-white shadow-md scale-[1.02]'
                          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:scale-[1.01]'
                      }
                    `}
                  >
                    <Icon className={`h-5 w-5 ${activeTab === item.id ? 'text-white' : ''}`} />
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <Badge className={`ml-auto ${activeTab === item.id ? 'bg-white text-orange-500' : 'bg-orange-500 text-white'}`}>
                        {item.badge}
                      </Badge>
                    )}
                  </button>
                );
              })}
            </nav>
            
            {/* Sidebar Footer */}
            <div className="p-4 border-t border-border space-y-2 flex-shrink-0">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="h-5 w-5" />
                <span className="flex-1 text-left">Logout</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950">
          <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8">
            {/* Mobile Header */}
            <div className="mb-4 sm:mb-8 flex items-center justify-between md:hidden">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold mb-2">My Account</h1>
                <p className="text-sm sm:text-base text-muted-foreground">Welcome back, {user.name || user.email}!</p>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setSidebarOpen(true)}
                className="md:hidden"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </div>

            {/* Desktop Header */}
            <div className="mb-4 sm:mb-8 hidden md:block">
              <h1 className="text-2xl sm:text-3xl font-bold mb-2">
                {menuItems.find(item => item.id === activeTab)?.label || "My Account"}
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground">Manage your account and orders</p>
            </div>

            <div>

              {activeTab === "profile" && (
                <div className="space-y-4 md:space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              <Card className="md:col-span-2 bg-white dark:bg-gray-900 shadow-sm">
                <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b pb-4">
                  <CardTitle className="text-lg md:text-xl">Personal Information</CardTitle>
                  {!isEditing ? (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setIsEditing(true)}
                      className="border-orange-500 text-orange-500 hover:bg-orange-50"
                    >
                      <Edit2 className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                  ) : (
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={handleCancelEdit}
                        disabled={saving}
                      >
                        <X className="mr-2 h-4 w-4" />
                        Cancel
                      </Button>
                      <Button 
                        size="sm"
                        onClick={handleSaveProfile}
                        disabled={saving}
                        className="bg-orange-500 hover:bg-orange-600"
                      >
                        <Save className="mr-2 h-4 w-4" />
                        {saving ? "Saving..." : "Save"}
                      </Button>
                    </div>
                  )}
                </CardHeader>
                <CardContent className="pt-4 md:pt-6">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 mb-6 md:mb-8 pb-4 md:pb-6 border-b">
                    <Avatar className="h-20 w-20 sm:h-24 sm:w-24 border-4 border-orange-100 dark:border-orange-900">
                      <AvatarImage src={user.avatar || undefined} />
                      <AvatarFallback className="text-2xl sm:text-3xl bg-gradient-to-br from-orange-500 to-red-600 text-white">
                        {user.name?.charAt(0) || user.email?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-center sm:text-left">
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{user.name || 'User'}</h3>
                      <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1">{user.email}</p>
                      <Badge className="mt-2 bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300">{user.role}</Badge>
                    </div>
                  </div>
                  <div className="grid gap-6">
                    {isEditing ? (
                      <>
                        <div className="space-y-2">
                          <Label htmlFor="name" className="text-gray-700 dark:text-gray-300">Full Name</Label>
                          <Input
                            id="name"
                            value={profileData.name}
                            onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                            placeholder="Enter your full name"
                            className="border-gray-300"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phone" className="text-gray-700 dark:text-gray-300">Phone Number</Label>
                          <Input
                            id="phone"
                            type="tel"
                            value={profileData.phone}
                            onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                            placeholder="Enter your phone number"
                            className="border-gray-300"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="address" className="text-gray-700 dark:text-gray-300">Address</Label>
                          <Input
                            id="address"
                            value={profileData.address}
                            onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                            placeholder="Enter your address"
                            className="border-gray-300"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="pb-4 border-b">
                          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Full Name</p>
                          <p className="font-semibold text-gray-900 dark:text-white text-lg">{user.name || 'Not provided'}</p>
                        </div>
                        <div className="pb-4 border-b">
                          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Phone Number</p>
                          <p className="font-semibold text-gray-900 dark:text-white text-lg">{user.phone || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Address</p>
                          <p className="font-semibold text-gray-900 dark:text-white text-lg">{user.address || 'Not provided'}</p>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
              
              {/* Logout Card */}
              <Card className="bg-white dark:bg-gray-900 shadow-sm">
                <CardHeader className="border-b pb-4">
                  <CardTitle className="text-lg md:text-xl">Account Actions</CardTitle>
                </CardHeader>
                <CardContent className="pt-4 md:pt-6">
                  <Button 
                    variant="outline" 
                    size="lg"
                    onClick={handleLogout}
                    className="w-full border-red-500 text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </Button>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 text-center">
                    Sign out of your account
                  </p>
                </CardContent>
              </Card>

            </div>
                </div>
              )}

              {activeTab === "cart" && (
                <div className="space-y-6">
            {loading ? (
              <Card className="bg-white dark:bg-gray-900 shadow-sm">
                <CardContent className="py-12">
                  <div className="text-center">Loading...</div>
                </CardContent>
              </Card>
            ) : cartItems.length === 0 ? (
              <Card className="bg-white dark:bg-gray-900 shadow-sm">
                <CardContent className="py-16">
                  <div className="text-center">
                    <ShoppingCart className="h-20 w-20 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Your cart is empty</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">Looks like you haven't added anything to your cart yet</p>
                    <Button onClick={() => window.location.href = '/products'} className="bg-orange-500 hover:bg-orange-600">
                      Browse Products
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                <div className="md:col-span-2 space-y-4">
                  <Card className="bg-white dark:bg-gray-900 shadow-sm">
                    <CardHeader className="border-b pb-4">
                      <CardTitle className="text-lg md:text-xl">Shopping Cart ({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                      {cartItems.map((item, index) => (
                        <div 
                          key={item.id} 
                          className={`flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 p-4 sm:p-6 ${index !== cartItems.length - 1 ? 'border-b' : ''}`}
                        >
                          <img 
                            src={item.product?.image || '/placeholder.png'} 
                            alt={item.product?.title}
                            className="w-full sm:w-24 h-48 sm:h-24 object-cover rounded-lg border border-gray-200 dark:border-gray-800"
                          />
                          <div className="flex-1 min-w-0 w-full sm:w-auto">
                            <h4 className="font-semibold text-gray-900 dark:text-white text-base sm:text-lg mb-1">{item.product?.title}</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{item.product?.category}</p>
                            <p className="text-lg sm:text-xl font-bold text-orange-600 dark:text-orange-500">${parseFloat(item.product?.price || '0').toFixed(2)}</p>
                          </div>
                          <div className="flex items-center justify-between sm:justify-start w-full sm:w-auto gap-4">
                            <div className="flex items-center gap-3 border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span className="w-8 text-center font-semibold text-gray-900 dark:text-white">{item.quantity}</span>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                            <div className="text-right sm:text-left">
                              <p className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">
                                ${(parseFloat(item.product?.price || '0') * item.quantity).toFixed(2)}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveFromCart(item.id)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-5 w-5" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
                
                <Card className="bg-white dark:bg-gray-900 shadow-sm h-fit md:sticky md:top-6">
                  <CardHeader className="border-b pb-4">
                    <CardTitle className="text-lg md:text-xl">Price Details</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-4">
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Price ({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})</span>
                      <span>${totalCartAmount.toFixed(2)}</span>
                    </div>
                    
                    {/* Coupon Code Section */}
                    <div className="space-y-2 border-t pt-4">
                      <Label htmlFor="coupon" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Coupon Code
                      </Label>
                      {appliedCoupon ? (
                        <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                              <span className="text-sm font-semibold text-green-700 dark:text-green-300">
                                {appliedCoupon.code} - {appliedCoupon.discountPercent}% OFF
                              </span>
                            </div>
                            <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                              {appliedCoupon.title}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-green-600 hover:text-green-700"
                            onClick={handleRemoveCoupon}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <Input
                            id="coupon"
                            type="text"
                            placeholder="Enter coupon code"
                            value={couponCode}
                            onChange={(e) => {
                              setCouponCode(e.target.value.toUpperCase());
                              setCouponError("");
                            }}
                            className="flex-1"
                            disabled={validatingCoupon}
                          />
                          <Button
                            type="button"
                            onClick={handleApplyCoupon}
                            disabled={validatingCoupon || !couponCode.trim()}
                            className="bg-orange-500 hover:bg-orange-600"
                            size="default"
                          >
                            <Tag className="h-4 w-4 mr-1" />
                            {validatingCoupon ? "..." : "Apply"}
                          </Button>
                        </div>
                      )}
                      {couponError && (
                        <p className="text-xs text-red-600 dark:text-red-400">{couponError}</p>
                      )}
                    </div>

                    {appliedCoupon && (
                      <div className="flex justify-between text-green-600 dark:text-green-400">
                        <span>Discount ({appliedCoupon.discountPercent}%)</span>
                        <span>-${discountAmount.toFixed(2)}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Delivery Charges</span>
                      <span className="text-green-600 dark:text-green-400">FREE</span>
                    </div>
                    <div className="border-t pt-4 flex justify-between text-xl font-bold text-gray-900 dark:text-white">
                      <span>Total Amount</span>
                      <span className="text-orange-600 dark:text-orange-500">${finalAmount.toFixed(2)}</span>
                    </div>
                    <Button 
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white" 
                      size="lg"
                      onClick={() => {
                        // TODO: Implement checkout
                        toast({ title: "Checkout", description: "Checkout functionality coming soon!" });
                      }}
                    >
                      <CreditCard className="mr-2 h-5 w-5" />
                      Place Order
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
                </div>
              )}

              {activeTab === "orders" && (
                <div className="space-y-6">
            {loading ? (
              <Card className="bg-white dark:bg-gray-900 shadow-sm">
                <CardContent className="py-12">
                  <div className="text-center">Loading...</div>
                </CardContent>
              </Card>
            ) : orders.length === 0 ? (
              <Card className="bg-white dark:bg-gray-900 shadow-sm">
                <CardContent className="py-16">
                  <div className="text-center">
                    <Package className="h-20 w-20 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No orders yet</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">Start shopping to see your orders here</p>
                    <Button onClick={() => window.location.href = '/products'} className="bg-orange-500 hover:bg-orange-600">
                      Browse Products
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <Card key={order.id} className="bg-white dark:bg-gray-900 shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Order ID</p>
                          <p className="font-semibold text-gray-900 dark:text-white">#{order.id.slice(0, 8).toUpperCase()}</p>
                        </div>
                        <Badge 
                          className={
                            order.status === 'completed' ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' :
                            order.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300' :
                            'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                          }
                        >
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 pb-4 border-b">
                        <div>
                          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-1">Order Date</p>
                          <p className="font-medium text-sm sm:text-base text-gray-900 dark:text-white">
                            {new Date(order.createdAt).toLocaleDateString('en-US', { 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-1">Total Amount</p>
                          <p className="font-bold text-lg sm:text-xl text-orange-600 dark:text-orange-500">
                            ${parseFloat(order.totalAmount).toFixed(2)}
                          </p>
                        </div>
                        <div className="flex items-end">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => openOrderDetails(order.id)}
                            className="w-full text-xs sm:text-sm"
                          >
                            View Details
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Expected delivery by {new Date(new Date(order.createdAt).getTime() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                        </p>
                        {order.status === 'completed' && (
                          <Button variant="outline" size="sm">
                            Download Invoice
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
      
      {/* Order Details Dialog */}
      <Dialog
        open={orderDialogOpen}
        onOpenChange={(next) => {
          setOrderDialogOpen(next);
          if (!next) {
            setSelectedOrderId(null);
            setSelectedOrder(null);
            setActiveReviewProductId(null);
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order Details {selectedOrderId ? `#${selectedOrderId.slice(0,8).toUpperCase()}` : ""}</DialogTitle>
          </DialogHeader>
          {loadingOrder ? (
            <div className="py-8 text-center">Loading...</div>
          ) : selectedOrder ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Status</p>
                  <p className="font-semibold capitalize">{selectedOrder.status}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Date</p>
                  <p className="font-semibold">
                    {new Date(selectedOrder.createdAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
                  <p className="font-bold text-orange-600 dark:text-orange-500">
                    ${parseFloat(selectedOrder.totalAmount).toFixed(2)}
                  </p>
                </div>
              </div>
              <div className="border rounded-md divide-y">
                {selectedOrder.items?.map((it: any) => {
                  const form = reviewForms[it.productId] ?? { rating: 5, comment: "" };
                  const existingReview = it.userReview;
                  return (
                    <div key={it.id} className="p-4 space-y-3">
                      <div className="flex items-center gap-4">
                        <img
                          src={it.product?.image || '/placeholder.png'}
                          alt={it.product?.title}
                          className="w-16 h-16 object-cover rounded border"
                        />
                        <div className="flex-1">
                          <p className="font-medium">{it.product?.title}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Qty: {it.quantity}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">
                            ${(parseFloat(it.price) * it.quantity).toFixed(2)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {it.product?.stockCount > 0 ? `${it.product?.stockCount} remaining` : "Coming Soon"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {it.product?.downloads ?? 0} downloads
                          </p>
                        </div>
                      </div>
                      {selectedOrder.status === 'completed' && (
                        <div className="mt-2">
                          {existingReview ? (
                            <div className="rounded-md border border-orange-200 dark:border-orange-900 bg-orange-50 dark:bg-orange-950/20 p-3">
                              <div className="flex items-center gap-1 mb-1">
                                {REVIEW_STAR_VALUES.map((value) => (
                                  <Star
                                    key={value}
                                    className={`h-4 w-4 ${value <= existingReview.rating ? 'fill-orange-500 text-orange-500' : 'text-gray-300 dark:text-gray-600'}`}
                                  />
                                ))}
                                <span className="text-xs font-semibold text-orange-700 dark:text-orange-300">
                                  You rated {existingReview.rating}/5
                                </span>
                              </div>
                              {existingReview.comment && (
                                <p className="text-sm text-gray-700 dark:text-gray-300 italic">
                                  “{existingReview.comment}”
                                </p>
                              )}
                            </div>
                          ) : activeReviewProductId === it.productId ? (
                            <div className="border rounded-md p-4 space-y-3 bg-gray-50 dark:bg-gray-900/40">
                              <div className="flex items-center gap-2 justify-center">
                                {REVIEW_STAR_VALUES.map((value) => (
                                  <button
                                    key={value}
                                    type="button"
                                    onClick={() => updateReviewField(it.productId, "rating", value)}
                                    className="p-1"
                                    aria-label={`Rate ${value} star${value > 1 ? 's' : ''}`}
                                  >
                                    <Star
                                      className={`h-5 w-5 transition-colors ${value <= form.rating ? 'fill-orange-500 text-orange-500' : 'text-gray-300 dark:text-gray-600'}`}
                                    />
                                  </button>
                                ))}
                              </div>
                              <Textarea
                                value={form.comment}
                                onChange={(event) => updateReviewField(it.productId, "comment", event.target.value)}
                                placeholder="Share your experience with this product (min 10 characters)"
                                rows={3}
                              />
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setActiveReviewProductId(null)}
                                  disabled={submittingReviewId === it.productId}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  size="sm"
                                  className="bg-orange-500 hover:bg-orange-600"
                                  onClick={() => submitReview(it.productId)}
                                  disabled={submittingReviewId === it.productId}
                                >
                                  {submittingReviewId === it.productId ? 'Submitting...' : 'Submit Review'}
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => startReview(it.productId)}
                            >
                              Leave a review
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {selectedOrder.status === 'completed' && (
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Digital products are available in your order confirmation email.
                </div>
              )}
            </div>
          ) : (
            <div className="py-8 text-center text-sm text-muted-foreground">No details found.</div>
          )}
        </DialogContent>
      </Dialog>
      <Footer />
    </div>
  );
}

