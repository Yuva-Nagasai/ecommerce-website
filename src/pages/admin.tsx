import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Header } from "@/components/header";
import { AnnouncementBar } from "@/components/announcement-bar";
import { useAuth } from "@/hooks/useAuth";
import { 
  Package, Tag, BarChart3, MessageSquare, Mail, 
  ShoppingCart, Users, Plus, Edit, Trash2,
  TrendingUp, Eye, EyeOff, LayoutDashboard, Menu, X, LogOut
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function AdminDashboard() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [deals, setDeals] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [productRequests, setProductRequests] = useState<any[]>([]);
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loginEvents, setLoginEvents] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [userQuery, setUserQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<any[]>([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [orderSearch, setOrderSearch] = useState<string>('');

  useEffect(() => {
    // Wait for auth to finish loading before checking
    if (authLoading) {
      return; // Still loading
    }
    
    if (!isAuthenticated || user?.role !== 'admin') {
      setLocation('/');
      return;
    }
    loadData();
  }, [isAuthenticated, user, authLoading, setLocation]);

  // Dialog states
  const [dealDialogOpen, setDealDialogOpen] = useState(false);
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [testimonialDialogOpen, setTestimonialDialogOpen] = useState(false);
  const [announcementDialogOpen, setAnnouncementDialogOpen] = useState(false);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  // Form states
  const [dealForm, setDealForm] = useState({
    title: '',
    description: '',
    discountPercent: 10,
    code: '',
    startDate: '',
    endDate: '',
    isActive: true,
  });
  const [testimonialForm, setTestimonialForm] = useState({
    name: '',
    role: '',
    avatar: '',
    content: '',
    rating: 5,
    isVerified: false,
    isVisible: true,
  });
  const [announcementForm, setAnnouncementForm] = useState({
    content: '',
    link: '',
    type: 'info',
    isActive: true,
    priority: 0,
  });
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    slug: '',
    description: '',
    image: '',
  });
  const [requestStatus, setRequestStatus] = useState('pending');

  // Helper to fetch JSON with better errors
  const fetchJson = async (url: string) => {
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`HTTP ${res.status} for ${url} - ${text.slice(0, 120)}`);
    }
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      const text = await res.text();
      throw new Error(`Non-JSON response for ${url}: ${text.slice(0, 120)}`);
    }
    return res.json();
  };

  const loadData = async () => {
    try {
      setLoading(true);
      
      const [productsRes, dealsRes, testimonialsRes, announcementsRes, categoriesRes, requestsRes, subscribersRes, analyticsRes, loginsRes, usersRes, ordersRes] = await Promise.all([
        fetchJson('/api/products'),
        fetchJson('/api/admin/deals'),
        fetchJson('/api/admin/testimonials'),
        fetchJson('/api/admin/announcements'),
        fetchJson('/api/admin/categories'),
        fetchJson('/api/admin/product-requests'),
        fetchJson('/api/admin/newsletter-subscribers'),
        fetchJson('/api/admin/analytics/logins?days=30'),
        fetchJson('/api/admin/logins'),
        fetchJson('/api/admin/users'),
        fetchJson('/api/admin/orders'),
      ]);

      setProducts(productsRes || []);
      setDeals(dealsRes || []);
      setTestimonials(testimonialsRes || []);
      setAnnouncements(announcementsRes || []);
      setCategories(categoriesRes || []);
      setProductRequests(requestsRes || []);
      setSubscribers(subscribersRes || []);
      setAnalytics(analyticsRes);
      setLoginEvents(Array.isArray(loginsRes) ? loginsRes : []);
      setUsers(Array.isArray(usersRes) ? usersRes : []);
      setOrders(Array.isArray(ordersRes) ? ordersRes : []);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({ title: "Error", description: "Failed to load dashboard data", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  // Handler functions
  const openDealDialog = (deal?: any) => {
    if (deal) {
      setEditingItem(deal);
      setDealForm({
        title: deal.title || '',
        description: deal.description || '',
        discountPercent: deal.discountPercent || 10,
        code: deal.code || '',
        startDate: deal.startDate ? new Date(deal.startDate).toISOString().split('T')[0] : '',
        endDate: deal.endDate ? new Date(deal.endDate).toISOString().split('T')[0] : '',
        isActive: deal.isActive ?? true,
      });
    } else {
      setEditingItem(null);
      setDealForm({
        title: '',
        description: '',
        discountPercent: 10,
        code: '',
        startDate: '',
        endDate: '',
        isActive: true,
      });
    }
    setDealDialogOpen(true);
  };

  const handleSaveDeal = async () => {
    try {
      if (!dealForm.startDate || !dealForm.endDate) {
        toast({ title: "Error", description: "Please select both start and end dates", variant: "destructive" });
        return;
      }

      if (!dealForm.title || !dealForm.description || !dealForm.code) {
        toast({ title: "Error", description: "Please fill in all required fields", variant: "destructive" });
        return;
      }

      const url = editingItem 
        ? `/api/admin/deals/${editingItem.id}`
        : '/api/admin/deals';
      const method = editingItem ? 'PATCH' : 'POST';
      
      // Format dates properly for the API
      const startDate = new Date(dealForm.startDate + 'T00:00:00');
      const endDate = new Date(dealForm.endDate + 'T23:59:59');
      
      // Prepare payload - only include fields that are in the schema
      const payload: any = {
        title: dealForm.title,
        description: dealForm.description,
        discountPercent: dealForm.discountPercent,
        code: dealForm.code,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        isActive: dealForm.isActive,
      };
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Failed to parse error response' }));
        console.error('Deal save error:', errorData);
        console.error('Response status:', response.status);
        console.error('Response headers:', response.headers);
        
        // Show detailed validation errors if available
        if (errorData.errors && Array.isArray(errorData.errors) && errorData.errors.length > 0) {
          const errorMessages = errorData.errors.map((err: any) => 
            `${err.path?.join('.') || 'field'}: ${err.message}`
          ).join(', ');
          throw new Error(`Validation error: ${errorMessages}`);
        }
        
        // Show detailed error if available in development
        if (errorData.error) {
          const errorMsg = typeof errorData.error === 'string' 
            ? errorData.error 
            : errorData.error.message || JSON.stringify(errorData.error);
          throw new Error(errorData.message ? `${errorData.message}: ${errorMsg}` : errorMsg);
        }
        
        throw new Error(errorData.message || `Failed to save deal (${response.status})`);
      }
      
      toast({ title: "Success", description: `Deal ${editingItem ? 'updated' : 'created'} successfully` });
      setDealDialogOpen(false);
      loadData();
    } catch (error: any) {
      console.error('Deal save error:', error);
      toast({ title: "Error", description: error.message || "Failed to save deal", variant: "destructive" });
    }
  };

  const handleDeleteDeal = async (id: string) => {
    if (!confirm('Are you sure you want to delete this deal?')) return;
    
    try {
      const response = await fetch(`/api/admin/deals/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to delete deal');
      }
      
      toast({ title: "Success", description: "Deal deleted successfully" });
      loadData();
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to delete deal", variant: "destructive" });
    }
  };

  const openProductDialog = (product?: any) => {
    if (product) {
      setEditingItem(product);
    } else {
      setEditingItem(null);
    }
    setProductDialogOpen(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to delete product');
      }
      
      toast({ title: "Success", description: "Product deleted successfully" });
      loadData();
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to delete product", variant: "destructive" });
    }
  };

  const openTestimonialDialog = (testimonial?: any) => {
    if (testimonial) {
      setEditingItem(testimonial);
      setTestimonialForm({
        name: testimonial.name || '',
        role: testimonial.role || '',
        avatar: testimonial.avatar || '',
        content: testimonial.content || '',
        rating: testimonial.rating || 5,
        isVerified: testimonial.isVerified ?? false,
        isVisible: testimonial.isVisible ?? true,
      });
    } else {
      setEditingItem(null);
      setTestimonialForm({
        name: '',
        role: '',
        avatar: '',
        content: '',
        rating: 5,
        isVerified: false,
        isVisible: true,
      });
    }
    setTestimonialDialogOpen(true);
  };

  const handleSaveTestimonial = async () => {
    try {
      const url = editingItem 
        ? `/api/admin/testimonials/${editingItem.id}`
        : '/api/admin/testimonials';
      const method = editingItem ? 'PATCH' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(testimonialForm),
      });

      if (!response.ok) throw new Error('Failed to save testimonial');
      
      toast({ title: "Success", description: `Testimonial ${editingItem ? 'updated' : 'created'} successfully` });
      setTestimonialDialogOpen(false);
      loadData();
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to save testimonial", variant: "destructive" });
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    if (!confirm('Are you sure you want to delete this testimonial?')) return;
    
    try {
      const response = await fetch(`/api/admin/testimonials/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Failed to delete testimonial');
      
      toast({ title: "Success", description: "Testimonial deleted successfully" });
      loadData();
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to delete testimonial", variant: "destructive" });
    }
  };

  const openAnnouncementDialog = (announcement?: any) => {
    if (announcement) {
      setEditingItem(announcement);
      setAnnouncementForm({
        content: announcement.content || '',
        link: announcement.link || '',
        type: announcement.type || 'info',
        isActive: announcement.isActive ?? true,
        priority: announcement.priority || 0,
      });
    } else {
      setEditingItem(null);
      setAnnouncementForm({
        content: '',
        link: '',
        type: 'info',
        isActive: true,
        priority: 0,
      });
    }
    setAnnouncementDialogOpen(true);
  };

  const handleSaveAnnouncement = async () => {
    try {
      const url = editingItem 
        ? `/api/admin/announcements/${editingItem.id}`
        : '/api/admin/announcements';
      const method = editingItem ? 'PATCH' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(announcementForm),
      });

      if (!response.ok) throw new Error('Failed to save announcement');
      
      toast({ title: "Success", description: `Announcement ${editingItem ? 'updated' : 'created'} successfully` });
      setAnnouncementDialogOpen(false);
      loadData();
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to save announcement", variant: "destructive" });
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    if (!confirm('Are you sure you want to delete this announcement?')) return;
    
    try {
      const response = await fetch(`/api/admin/announcements/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Failed to delete announcement');
      
      toast({ title: "Success", description: "Announcement deleted successfully" });
      loadData();
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to delete announcement", variant: "destructive" });
    }
  };

  const openCategoryDialog = (category?: any) => {
    if (category) {
      setEditingItem(category);
      setCategoryForm({
        name: category.name || '',
        slug: category.slug || '',
        description: category.description || '',
        image: category.image || '',
      });
    } else {
      setEditingItem(null);
      setCategoryForm({
        name: '',
        slug: '',
        description: '',
        image: '',
      });
    }
    setCategoryDialogOpen(true);
  };

  const handleSaveCategory = async () => {
    try {
      // Auto-generate slug from name if not provided
      if (!categoryForm.slug && categoryForm.name) {
        categoryForm.slug = categoryForm.name.toLowerCase().replace(/\s+/g, '-');
      }

      const url = editingItem 
        ? `/api/admin/categories/${editingItem.id}`
        : '/api/admin/categories';
      const method = editingItem ? 'PATCH' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(categoryForm),
      });

      if (!response.ok) throw new Error('Failed to save category');
      
      toast({ title: "Success", description: `Category ${editingItem ? 'updated' : 'created'} successfully` });
      setCategoryDialogOpen(false);
      loadData();
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to save category", variant: "destructive" });
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return;
    
    try {
      const response = await fetch(`/api/admin/categories/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Failed to delete category');
      
      toast({ title: "Success", description: "Category deleted successfully" });
      loadData();
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to delete category", variant: "destructive" });
    }
  };

  const handleUpdateRequestStatus = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/product-requests/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: requestStatus }),
      });

      if (!response.ok) throw new Error('Failed to update request status');
      
      toast({ title: "Success", description: "Request status updated successfully" });
      setRequestDialogOpen(false);
      loadData();
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to update request", variant: "destructive" });
    }
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  const chartData = analytics?.byDate ? Object.entries(analytics.byDate).map(([date, count]) => ({
    date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    logins: count as number
  })) : [];

  const menuItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "deals", label: "Deals", icon: Tag },
    { id: "categories", label: "Categories", icon: ShoppingCart },
    { id: "announcements", label: "Announcements", icon: Mail },
    { id: "testimonials", label: "Testimonials", icon: MessageSquare },
    { id: "requests", label: "Requests", icon: MessageSquare },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "users", label: "Users", icon: Users },
    { id: "orders", label: "Orders", icon: ShoppingCart },
  ];

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <Header />
      <div className="flex h-[calc(100vh-140px)]">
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
              <h2 className="text-lg font-semibold">Admin Menu</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(false)}
                className="md:hidden"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            
            <div className="p-6 border-b border-border sticky top-0 z-10 bg-card bg-gradient-to-br from-primary/5 to-primary/10">
              <h2 className="text-xl font-bold mb-1 text-foreground">Admin Dashboard</h2>
              <p className="text-sm text-muted-foreground">Manage your eCommerce platform</p>
            </div>

            {/* Navigation Menu */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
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
                      text-sm font-medium transition-all duration-200
                      ${
                        activeTab === item.id
                          ? 'bg-primary text-primary-foreground shadow-md scale-[1.02]'
                          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:scale-[1.01]'
                      }
                    `}
                  >
                    <Icon className={`h-5 w-5 ${activeTab === item.id ? 'text-primary-foreground' : ''}`} />
                    <span className="flex-1 text-left">{item.label}</span>
                  </button>
                );
              })}
            </nav>
            
            {/* Sidebar Footer */}
            <div className="p-4 border-t border-border space-y-2 flex-shrink-0">
              <button
                onClick={async () => {
                  try {
                    await fetch('/api/auth/logout', {
                      method: 'POST',
                      credentials: 'include'
                    });
                    // Clear cart from localStorage if exists
                    localStorage.removeItem('guestCart');
                    window.location.href = '/';
                  } catch (error) {
                    console.error('Logout error:', error);
                    window.location.href = '/';
                  }
                }}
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
        <main className="flex-1 overflow-y-auto bg-background md:ml-64 ml-0">
          <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8">
            {/* Mobile Header */}
            <div className="mb-4 sm:mb-8 flex items-center justify-between md:hidden">
              <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-sm sm:text-base text-muted-foreground">Manage your eCommerce platform</p>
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
                {menuItems.find(item => item.id === activeTab)?.label || "Admin Dashboard"}
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground">Manage your eCommerce platform</p>
            </div>

            <div>
              {activeTab === "overview" && (
                <div className="space-y-4 sm:space-y-6">
            <div className="grid gap-3 sm:gap-4 grid-cols-2 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xs sm:text-sm font-medium">Total Products</CardTitle>
                  <Package className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-xl sm:text-2xl font-bold">{products.length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xs sm:text-sm font-medium">Active Deals</CardTitle>
                  <Tag className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-xl sm:text-2xl font-bold">{deals.filter(d => d.isActive).length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xs sm:text-sm font-medium">Subscribers</CardTitle>
                  <Mail className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-xl sm:text-2xl font-bold">{subscribers.length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xs sm:text-sm font-medium">Pending Requests</CardTitle>
                  <MessageSquare className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-xl sm:text-2xl font-bold">{productRequests.filter(r => r.status === 'pending').length}</div>
                </CardContent>
              </Card>
            </div>

            {analytics && (
              <Card>
                <CardHeader>
                  <CardTitle>Login Analytics (Last 30 Days)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="mb-4 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Logins</p>
                      <p className="text-2xl font-bold">{analytics.totalLogins}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Unique Users</p>
                      <p className="text-2xl font-bold">{analytics.uniqueUsers}</p>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="logins" stroke="#8884d8" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}
                </div>
              )}

              {activeTab === "products" && (
            <Card>
              <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <CardTitle className="text-lg sm:text-xl">Products</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-4 flex justify-end">
                  <Button size="sm" className="w-full sm:w-auto" onClick={() => openProductDialog()}>
                    <Plus className="mr-2 h-4 w-4" />
                    <span className="text-xs sm:text-sm">Add Product</span>
                  </Button>
                </div>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs sm:text-sm">Title</TableHead>
                        <TableHead className="text-xs sm:text-sm">Category</TableHead>
                        <TableHead className="text-xs sm:text-sm">Price</TableHead>
                        <TableHead className="text-xs sm:text-sm">Featured</TableHead>
                        <TableHead className="text-xs sm:text-sm">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {products.map((product) => (
                        <TableRow key={product.id}>
                          <TableCell className="font-medium text-xs sm:text-sm">{product.title}</TableCell>
                          <TableCell className="text-xs sm:text-sm">{product.category}</TableCell>
                          <TableCell className="text-xs sm:text-sm">${product.price}</TableCell>
                          <TableCell className="text-xs sm:text-sm">{product.isFeatured ? 'Yes' : 'No'}</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => openProductDialog(product)}>
                                <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" className="text-destructive h-7 w-7 p-0" onClick={() => handleDeleteProduct(product.id)}>
                                <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
            )}

              {activeTab === "deals" && (
            <Card>
              <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <CardTitle className="text-lg sm:text-xl">Deals</CardTitle>
                <Button onClick={() => openDealDialog()} size="sm" className="w-full sm:w-auto">
                  <Plus className="mr-2 h-4 w-4" />
                  <span className="text-xs sm:text-sm">Add Deal</span>
                </Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs sm:text-sm">Title</TableHead>
                        <TableHead className="text-xs sm:text-sm">Discount</TableHead>
                        <TableHead className="text-xs sm:text-sm">Code</TableHead>
                        <TableHead className="text-xs sm:text-sm">Status</TableHead>
                        <TableHead className="text-xs sm:text-sm">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {deals.map((deal) => (
                        <TableRow key={deal.id}>
                          <TableCell className="font-medium text-xs sm:text-sm">{deal.title}</TableCell>
                          <TableCell className="text-xs sm:text-sm">{deal.discountPercent}%</TableCell>
                          <TableCell className="text-xs sm:text-sm font-mono">{deal.code}</TableCell>
                          <TableCell className="text-xs sm:text-sm">{deal.isActive ? 'Active' : 'Inactive'}</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="sm" onClick={() => openDealDialog(deal)} className="h-7 w-7 p-0">
                                <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" className="text-destructive h-7 w-7 p-0" onClick={() => handleDeleteDeal(deal.id)}>
                                <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
            )}

              {activeTab === "categories" && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Categories</CardTitle>
                <Button onClick={() => openCategoryDialog()}><Plus className="mr-2 h-4 w-4" />Add Category</Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Slug</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.map((cat) => (
                      <TableRow key={cat.id}>
                        <TableCell className="font-medium">{cat.name}</TableCell>
                        <TableCell>{cat.slug}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" onClick={() => openCategoryDialog(cat)}><Edit className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleDeleteCategory(cat.id)}><Trash2 className="h-4 w-4" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            )}

              {activeTab === "announcements" && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Announcements</CardTitle>
                <Button onClick={() => openAnnouncementDialog()}><Plus className="mr-2 h-4 w-4" />Add Announcement</Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Content</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {announcements.map((ann) => (
                      <TableRow key={ann.id}>
                        <TableCell className="font-medium">{ann.content}</TableCell>
                        <TableCell>{ann.type}</TableCell>
                        <TableCell>{ann.isActive ? <Eye className="h-4 w-4 text-green-500" /> : <EyeOff className="h-4 w-4 text-gray-400" />}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" onClick={() => openAnnouncementDialog(ann)}><Edit className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleDeleteAnnouncement(ann.id)}><Trash2 className="h-4 w-4" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            )}

              {activeTab === "testimonials" && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Testimonials</CardTitle>
                <Button onClick={() => openTestimonialDialog()}><Plus className="mr-2 h-4 w-4" />Add Testimonial</Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead>Verified</TableHead>
                      <TableHead>Visible</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {testimonials.map((test) => (
                      <TableRow key={test.id}>
                        <TableCell className="font-medium">{test.name}</TableCell>
                        <TableCell>{'★'.repeat(test.rating)}</TableCell>
                        <TableCell>{test.isVerified ? 'Yes' : 'No'}</TableCell>
                        <TableCell>{test.isVisible ? 'Yes' : 'No'}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" onClick={() => openTestimonialDialog(test)}><Edit className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleDeleteTestimonial(test.id)}><Trash2 className="h-4 w-4" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            )}

              {activeTab === "requests" && (
            <Card>
              <CardHeader>
                <CardTitle>Product Requests</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {productRequests.map((req) => (
                      <TableRow key={req.id}>
                        <TableCell className="font-medium">{req.productName}</TableCell>
                        <TableCell>{req.email}</TableCell>
                        <TableCell>{req.status}</TableCell>
                        <TableCell>{new Date(req.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" onClick={() => {
                            setEditingItem(req);
                            setRequestStatus(req.status);
                            setRequestDialogOpen(true);
                          }}>Update Status</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            )}

              {activeTab === "analytics" && (
            <>
            <Card>
              <CardHeader>
                <CardTitle>Newsletter Subscribers</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Email</TableHead>
                      <TableHead>Subscribed At</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subscribers.map((sub) => (
                      <TableRow key={sub.id}>
                        <TableCell>{sub.email}</TableCell>
                        <TableCell>{new Date(sub.createdAt).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card className="mt-4">
              <CardHeader>
                <CardTitle>User Login Events</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>When</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>IP</TableHead>
                        <TableHead>Device</TableHead>
                        <TableHead>User Agent</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loginEvents.slice(0, 100).map((evt) => (
                        <TableRow key={evt.id}>
                          <TableCell>{evt.createdAt ? new Date(evt.createdAt).toLocaleString() : '-'}</TableCell>
                          <TableCell>{evt.user?.name || '—'}</TableCell>
                          <TableCell>{evt.user?.email || '—'}</TableCell>
                          <TableCell>{evt.ip || '—'}</TableCell>
                          <TableCell className="capitalize">{evt.device || '—'}</TableCell>
                          <TableCell title={evt.userAgent} className="max-w-[360px] truncate">{evt.userAgent || '—'}</TableCell>
                        </TableRow>
                      ))}
                      {loginEvents.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-muted-foreground">No login events found.</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
            </>
              )}

              {activeTab === "users" && (
            <Card>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <CardTitle className="text-lg sm:text-xl">Users</CardTitle>
                <div className="w-full sm:w-64">
                  <Input
                    placeholder="Search users by name or email"
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs sm:text-sm">Name</TableHead>
                        <TableHead className="text-xs sm:text-sm">Email</TableHead>
                        <TableHead className="text-xs sm:text-sm">Role</TableHead>
                        <TableHead className="text-xs sm:text-sm">Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users
                        .filter(u => {
                          const q = userQuery.trim().toLowerCase();
                          if (!q) return true;
                          return (u.name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q);
                        })
                        .slice(0, 100)
                        .map((u) => (
                          <TableRow key={u.id}>
                            <TableCell className="text-xs sm:text-sm">{u.name || '—'}</TableCell>
                            <TableCell className="text-xs sm:text-sm">{u.email}</TableCell>
                            <TableCell className="text-xs sm:text-sm capitalize">{u.role}</TableCell>
                            <TableCell className="text-xs sm:text-sm">{u.createdAt ? new Date(u.createdAt).toLocaleString() : '—'}</TableCell>
                          </TableRow>
                        ))}
                      {users.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-muted-foreground text-sm">No users found.</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
              )}

              {activeTab === "orders" && (
            <Card>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <CardTitle className="text-lg sm:text-xl">Orders</CardTitle>
                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                  <Input
                    placeholder="Search by user name, email or order id"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    className="w-full sm:w-72"
                  />
                  <Select value={orderStatusFilter} onValueChange={setOrderStatusFilter}>
                    <SelectTrigger className="w-full sm:w-40">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs sm:text-sm">Order</TableHead>
                        <TableHead className="text-xs sm:text-sm">User</TableHead>
                        <TableHead className="text-xs sm:text-sm">Email</TableHead>
                        <TableHead className="text-xs sm:text-sm">Status</TableHead>
                        <TableHead className="text-xs sm:text-sm">Amount</TableHead>
                        <TableHead className="text-xs sm:text-sm">Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders
                        .filter((o) => {
                          if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
                          const q = orderSearch.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            o.id.toLowerCase().includes(q) ||
                            (o.user?.name || '').toLowerCase().includes(q) ||
                            (o.user?.email || '').toLowerCase().includes(q)
                          );
                        })
                        .slice(0, 200)
                        .map((o) => (
                          <TableRow key={o.id}>
                            <TableCell className="text-xs sm:text-sm font-mono">#{o.id.slice(0,8).toUpperCase()}</TableCell>
                            <TableCell className="text-xs sm:text-sm">{o.user?.name || '—'}</TableCell>
                            <TableCell className="text-xs sm:text-sm">{o.user?.email || '—'}</TableCell>
                            <TableCell className="text-xs sm:text-sm capitalize">{o.status}</TableCell>
                            <TableCell className="text-xs sm:text-sm">${parseFloat(o.totalAmount).toFixed(2)}</TableCell>
                            <TableCell className="text-xs sm:text-sm">{o.createdAt ? new Date(o.createdAt).toLocaleString() : '—'}</TableCell>
                          </TableRow>
                        ))}
                      {orders.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-muted-foreground text-sm">No orders found.</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
              )}

              {/* All Dialogs - Global Components */}
              {/* Product Form Dialog */}
              <Dialog open={productDialogOpen} onOpenChange={setProductDialogOpen}>
                <DialogContent className="max-w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="text-lg sm:text-xl">{editingItem ? 'Edit Product' : 'Add New Product'}</DialogTitle>
                  </DialogHeader>
                  <ProductForm product={editingItem} onSuccess={() => { setProductDialogOpen(false); loadData(); }} />
                </DialogContent>
              </Dialog>

              {/* Deal Form Dialog */}
              <Dialog open={dealDialogOpen} onOpenChange={setDealDialogOpen}>
                <DialogContent className="max-w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="text-lg sm:text-xl">{editingItem ? 'Edit Deal' : 'Add New Deal'}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-3 sm:space-y-4">
                    <div>
                      <Label>Title</Label>
                      <Input value={dealForm.title} onChange={(e) => setDealForm({...dealForm, title: e.target.value})} />
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Textarea value={dealForm.description} onChange={(e) => setDealForm({...dealForm, description: e.target.value})} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Discount Percent</Label>
                        <Input type="number" value={dealForm.discountPercent} onChange={(e) => setDealForm({...dealForm, discountPercent: parseInt(e.target.value)})} />
                      </div>
                      <div>
                        <Label>Code</Label>
                        <Input value={dealForm.code} onChange={(e) => setDealForm({...dealForm, code: e.target.value})} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Start Date</Label>
                        <Input type="date" value={dealForm.startDate} onChange={(e) => setDealForm({...dealForm, startDate: e.target.value})} />
                      </div>
                      <div>
                        <Label>End Date</Label>
                        <Input type="date" value={dealForm.endDate} onChange={(e) => setDealForm({...dealForm, endDate: e.target.value})} />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch checked={dealForm.isActive} onCheckedChange={(checked) => setDealForm({...dealForm, isActive: checked})} />
                      <Label>Active</Label>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setDealDialogOpen(false)}>Cancel</Button>
                      <Button onClick={handleSaveDeal}>Save</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Category Form Dialog */}
              <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingItem ? 'Edit Category' : 'Add New Category'}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Name</Label>
                      <Input value={categoryForm.name} onChange={(e) => {
                        setCategoryForm({...categoryForm, name: e.target.value});
                        if (!editingItem) {
                          setCategoryForm({...categoryForm, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-')});
                        }
                      }} />
                    </div>
                    <div>
                      <Label>Slug</Label>
                      <Input value={categoryForm.slug} onChange={(e) => setCategoryForm({...categoryForm, slug: e.target.value})} />
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Textarea value={categoryForm.description} onChange={(e) => setCategoryForm({...categoryForm, description: e.target.value})} />
                    </div>
                    <div>
                      <Label>Image URL</Label>
                      <Input value={categoryForm.image} onChange={(e) => setCategoryForm({...categoryForm, image: e.target.value})} />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setCategoryDialogOpen(false)}>Cancel</Button>
                      <Button onClick={handleSaveCategory}>Save</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Announcement Form Dialog */}
              <Dialog open={announcementDialogOpen} onOpenChange={setAnnouncementDialogOpen}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingItem ? 'Edit Announcement' : 'Add New Announcement'}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Content</Label>
                      <Textarea value={announcementForm.content} onChange={(e) => setAnnouncementForm({...announcementForm, content: e.target.value})} />
                    </div>
                    <div>
                      <Label>Link (Optional)</Label>
                      <Input value={announcementForm.link} onChange={(e) => setAnnouncementForm({...announcementForm, link: e.target.value})} placeholder="/deals" />
                    </div>
                    <div>
                      <Label>Type</Label>
                      <Select value={announcementForm.type} onValueChange={(value) => setAnnouncementForm({...announcementForm, type: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="info">Info</SelectItem>
                          <SelectItem value="promo">Promo</SelectItem>
                          <SelectItem value="warning">Warning</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Priority</Label>
                      <Input type="number" value={announcementForm.priority} onChange={(e) => setAnnouncementForm({...announcementForm, priority: parseInt(e.target.value)})} />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch checked={announcementForm.isActive} onCheckedChange={(checked) => setAnnouncementForm({...announcementForm, isActive: checked})} />
                      <Label>Active</Label>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setAnnouncementDialogOpen(false)}>Cancel</Button>
                      <Button onClick={handleSaveAnnouncement}>Save</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Testimonial Form Dialog */}
              <Dialog open={testimonialDialogOpen} onOpenChange={setTestimonialDialogOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{editingItem ? 'Edit Testimonial' : 'Add New Testimonial'}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Name</Label>
                        <Input value={testimonialForm.name} onChange={(e) => setTestimonialForm({...testimonialForm, name: e.target.value})} />
                      </div>
                      <div>
                        <Label>Role</Label>
                        <Input value={testimonialForm.role} onChange={(e) => setTestimonialForm({...testimonialForm, role: e.target.value})} />
                      </div>
                    </div>
                    <div>
                      <Label>Avatar URL</Label>
                      <Input value={testimonialForm.avatar} onChange={(e) => setTestimonialForm({...testimonialForm, avatar: e.target.value})} />
                    </div>
                    <div>
                      <Label>Content</Label>
                      <Textarea value={testimonialForm.content} onChange={(e) => setTestimonialForm({...testimonialForm, content: e.target.value})} />
                    </div>
                    <div>
                      <Label>Rating</Label>
                      <Select value={testimonialForm.rating.toString()} onValueChange={(value) => setTestimonialForm({...testimonialForm, rating: parseInt(value)})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 Star</SelectItem>
                          <SelectItem value="2">2 Stars</SelectItem>
                          <SelectItem value="3">3 Stars</SelectItem>
                          <SelectItem value="4">4 Stars</SelectItem>
                          <SelectItem value="5">5 Stars</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch checked={testimonialForm.isVerified} onCheckedChange={(checked) => setTestimonialForm({...testimonialForm, isVerified: checked})} />
                      <Label>Verified</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch checked={testimonialForm.isVisible} onCheckedChange={(checked) => setTestimonialForm({...testimonialForm, isVisible: checked})} />
                      <Label>Visible</Label>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setTestimonialDialogOpen(false)}>Cancel</Button>
                      <Button onClick={handleSaveTestimonial}>Save</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Request Status Dialog */}
              <Dialog open={requestDialogOpen} onOpenChange={setRequestDialogOpen}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Update Request Status</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    {editingItem && (
                      <>
                        <div>
                          <Label>Product Name</Label>
                          <Input value={editingItem.productName} disabled />
                        </div>
                        <div>
                          <Label>Email</Label>
                          <Input value={editingItem.email} disabled />
                        </div>
                        <div>
                          <Label>Message</Label>
                          <Textarea value={editingItem.message || ''} disabled />
                        </div>
                      </>
                    )}
                    <div>
                      <Label>Status</Label>
                      <Select value={requestStatus} onValueChange={setRequestStatus}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="in-progress">In Progress</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setRequestDialogOpen(false)}>Cancel</Button>
                      <Button onClick={() => handleUpdateRequestStatus(editingItem.id)}>Update</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
      </main>
      </div>
    </div>
  );
}

function ProductForm({ product, onSuccess }: { product?: any; onSuccess: () => void }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState(product?.image || '');
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const token = document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1];
      const formData = new FormData();
      formData.append('image', file);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Cookie': `token=${token}`
        },
        body: formData
      });

      if (res.ok) {
        const data = await res.json();
        setImageUrl(data.url);
        toast({ title: "Success", description: "Image uploaded successfully" });
      } else {
        throw new Error('Failed to upload image');
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to upload image", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const formElement = e.currentTarget;
    
    // Build data object properly
    const data: any = {
      title: formData.get('title') as string || '',
      description: formData.get('description') as string || '',
      shortDescription: formData.get('shortDescription') as string || undefined,
      category: formData.get('category') as string || '',
      author: formData.get('author') as string || '',
      price: String(Number(formData.get('price') || 0)),
      stockCount: Number(formData.get('stockCount') || 0),
      licenseType: formData.get('licenseType') as string || 'Standard License',
      downloads: Number(formData.get('downloads') || 0),
      reviewCount: Number(formData.get('reviewCount') || 0),
      rating: formData.get('rating') ? String(Number(formData.get('rating'))) : undefined,
      isFeatured: (formElement.querySelector('#isFeatured') as HTMLInputElement)?.checked || false,
    };
    
    // Use uploaded image URL if available, otherwise use existing image or form value
    if (imageUrl) {
      data.image = imageUrl;
    } else if (product?.image) {
      data.image = product.image;
    } else {
      const imageInput = formData.get('image') as string;
      if (imageInput) {
        data.image = imageInput;
      }
    }
    
    // For PATCH requests, only send fields that are actually being updated
    // But always include image if it exists
    if (product) {
      // Keep image if it exists
      if (!data.image && product.image) {
        data.image = product.image;
      }
      
      // Remove undefined and empty string values for optional fields only
      const requiredFields = ['title', 'description', 'category', 'price', 'image', 'author', 'licenseType'];
      Object.keys(data).forEach(key => {
        if (!requiredFields.includes(key) && (data[key] === undefined || data[key] === '')) {
          delete data[key];
        }
      });
    }
    
    console.log('Submitting product data:', data);
    
    try {
      const token = document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1];
      const url = product ? `/api/admin/products/${product.id}` : '/api/admin/products';
      const method = product ? 'PATCH' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Cookie': `token=${token}`
        },
        body: JSON.stringify(data)
      });
      
      if (res.ok) {
        toast({ title: "Success", description: `Product ${product ? 'updated' : 'created'} successfully` });
        setImageUrl('');
        if (!product) {
          (e.target as HTMLFormElement).reset();
        }
        onSuccess();
      } else {
        const errorData = await res.json().catch(() => ({ message: 'Failed to save product' }));
        console.error('Product save error:', errorData);
        
        // Show detailed validation errors if available
        if (errorData.errors && Array.isArray(errorData.errors) && errorData.errors.length > 0) {
          const errorMessages = errorData.errors.map((err: any) => 
            `${err.path?.join('.') || 'field'}: ${err.message}`
          ).join(', ');
          throw new Error(`Validation error: ${errorMessages}`);
        }
        
        throw new Error(errorData.message || `Failed to ${product ? 'update' : 'create'} product`);
      }
    } catch (error: any) {
      console.error('Product save error:', error);
      toast({ title: "Error", description: error.message || "Failed to save product", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" defaultValue={product?.title || ''} required />
      </div>
      <div>
        <Label htmlFor="shortDescription">Short Description</Label>
        <Input id="shortDescription" name="shortDescription" defaultValue={product?.shortDescription || ''} />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" defaultValue={product?.description || ''} required />
      </div>
      <div>
        <Label htmlFor="category">Category</Label>
        <Input id="category" name="category" defaultValue={product?.category || ''} required />
      </div>
      <div>
        <Label htmlFor="author">Author</Label>
        <Input id="author" name="author" defaultValue={product?.author || ''} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="price">Price</Label>
          <Input id="price" name="price" type="number" step="0.01" defaultValue={product?.price || ''} required />
        </div>
        <div>
          <Label htmlFor="stockCount">Available Quantity</Label>
          <Input id="stockCount" name="stockCount" type="number" min="0" defaultValue={product?.stockCount || 0} required />
        </div>
        <div>
          <Label htmlFor="licenseType">License Type</Label>
          <Select name="licenseType" defaultValue={product?.licenseType || 'Standard License'} required>
            <SelectTrigger>
              <SelectValue placeholder="Select license" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Standard License">Standard License</SelectItem>
              <SelectItem value="Extended License">Extended License</SelectItem>
              <SelectItem value="Commercial License">Commercial License</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="downloads">Downloads</Label>
          <Input id="downloads" name="downloads" type="number" min="0" defaultValue={product?.downloads || 0} />
        </div>
        <div>
          <Label htmlFor="rating">Rating</Label>
          <Input id="rating" name="rating" type="number" step="0.1" min="0" max="5" defaultValue={product?.rating || 0} />
        </div>
        <div>
          <Label htmlFor="reviewCount">Review Count</Label>
          <Input id="reviewCount" name="reviewCount" type="number" min="0" defaultValue={product?.reviewCount || 0} />
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <input type="checkbox" id="isFeatured" name="isFeatured" defaultChecked={product?.isFeatured || false} className="rounded" />
        <Label htmlFor="isFeatured">Featured Product</Label>
      </div>
      <div>
        <Label htmlFor="imageFile">Product Image</Label>
        {imageUrl && (
          <div className="mt-2 mb-2">
            <img src={imageUrl} alt="Product" className="w-32 h-32 object-cover rounded" />
          </div>
        )}
        <Input 
          id="imageFile" 
          name="imageFile" 
          type="file" 
          accept="image/*"
          onChange={handleImageUpload}
          disabled={uploading}
        />
        {uploading && <p className="text-sm text-muted-foreground mt-1">Uploading...</p>}
        {imageUrl && (
          <div className="mt-2">
            <img src={imageUrl} alt="Preview" className="w-32 h-32 object-cover rounded" />
            <p className="text-sm text-muted-foreground mt-1">Image uploaded: {imageUrl}</p>
          </div>
        )}
        <div className="mt-2">
          <Label htmlFor="image">Or enter Image URL</Label>
          <Input 
            id="image" 
            name="image" 
            placeholder="https://example.com/image.jpg"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
        </div>
      </div>
      <Button type="submit" disabled={loading || uploading}>
        {loading ? (product ? 'Updating...' : 'Creating...') : uploading ? 'Uploading...' : (product ? 'Update Product' : 'Create Product')}
      </Button>
    </form>
  );
}

