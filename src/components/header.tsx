import { useState, useEffect } from "react";
import { ShoppingCart, Menu, LogOut, Package, Mail, Search, User, X, Tag, Shield, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SearchDropdown } from "./search-dropdown";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Header() {
  const { user, isAuthenticated } = useAuth();
  const [cartCount, setCartCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const loadCartCount = () => {
    if (isAuthenticated && user?.role === 'user') {
      fetch('/api/cart', { credentials: 'include' })
        .then(res => {
          if (res.ok) {
            return res.json();
          }
          return [];
        })
        .then(data => {
          if (Array.isArray(data)) {
            setCartCount(data.length);
          }
        })
        .catch(() => {});
    } else {
      setCartCount(0);
    }
  };

  useEffect(() => {
    loadCartCount();
  }, [isAuthenticated, user]);

  useEffect(() => {
    const handleCartUpdate = () => {
      loadCartCount();
    };
    window.addEventListener('cartUpdated', handleCartUpdate);
    return () => window.removeEventListener('cartUpdated', handleCartUpdate);
  }, [isAuthenticated, user]);

  const handleLogout = async () => {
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
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 overflow-x-hidden">
      <div className="container mx-auto px-3 sm:px-4 max-w-full">
        <div className="flex h-14 sm:h-16 items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-4 md:gap-8 min-w-0">
            <a href="/" className="flex items-center gap-2 flex-shrink-0" data-testid="link-home">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-gradient-to-br from-indigo-600 to-purple-600">
                <span className="text-lg font-bold text-white">N</span>
              </div>
              <span className="hidden font-display text-lg sm:text-xl font-bold md:inline bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Nano Flows
              </span>
            </a>

            <nav className="hidden items-center gap-4 md:gap-6 lg:flex">
              <a href="/products" className="text-sm font-medium hover-elevate active-elevate-2 rounded-md px-3 py-2 flex items-center gap-1" data-testid="link-products">
                <Package className="h-4 w-4" />
                Products
              </a>
              <a href="/deals" className="text-sm font-medium hover-elevate active-elevate-2 rounded-md px-3 py-2" data-testid="link-deals">
                Deals
              </a>
              <a href="/contact" className="text-sm font-medium hover-elevate active-elevate-2 rounded-md px-3 py-2 flex items-center gap-1" data-testid="link-contact">
                <Mail className="h-4 w-4" />
                Contact
              </a>
            </nav>
          </div>

          <div className="hidden flex-1 max-w-md lg:flex">
            <SearchDropdown />
          </div>

          {/* Mobile Search Bar */}
          <div className="flex-1 max-w-sm mx-2 lg:hidden">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search products..."
                className="pl-10 pr-4 py-2 text-sm w-full"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    const query = (e.target as HTMLInputElement).value;
                    if (query.trim()) {
                      window.location.href = `/products?search=${encodeURIComponent(query.trim())}`;
                    }
                  }
                }}
              />
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">

            <ThemeToggle />

            {isAuthenticated && user?.role === 'user' && (
              <Button 
                variant="ghost" 
                size="icon" 
                className="relative" 
                data-testid="button-cart"
                onClick={() => window.location.href = '/dashboard?tab=cart'}
              >
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <Badge className="absolute -right-1 -top-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                    {cartCount}
                  </Badge>
                )}
              </Button>
            )}

            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" data-testid="button-user-menu">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user?.avatar || undefined} />
                      <AvatarFallback>
                        {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem className="font-medium">
                    {user?.name || user?.email}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  {user?.role === 'admin' && (
                    <DropdownMenuItem onClick={() => window.location.href = '/admin'} data-testid="menu-admin">
                      Admin Dashboard
                    </DropdownMenuItem>
                  )}
                  {user?.role === 'user' && (
                    <>
                      <DropdownMenuItem onClick={() => window.location.href = '/dashboard'} data-testid="menu-profile">
                        <User className="mr-2 h-4 w-4" />
                        My Profile
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => window.location.href = '/dashboard?tab=orders'} data-testid="menu-orders">
                        <Package className="mr-2 h-4 w-4" />
                        Orders
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => window.location.href = '/dashboard?tab=cart'} data-testid="menu-cart">
                        <ShoppingCart className="mr-2 h-4 w-4" />
                        Cart ({cartCount})
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} data-testid="menu-logout">
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button onClick={() => window.location.href = '/auth'} data-testid="button-login">
                Login
              </Button>
            )}

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden" data-testid="button-menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="top" className="w-full h-auto max-h-[85vh] bg-white/95 backdrop-blur-md border-b shadow-lg dark:bg-gray-900/95 dark:border-gray-700">
                <SheetHeader>
                  <SheetTitle className="text-lg font-semibold">Menu</SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col gap-1 mt-4">
                  <a 
                    href="/products" 
                    className="text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg px-4 py-3 flex items-center gap-3 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Package className="h-5 w-5 text-primary flex-shrink-0" />
                    <span className="truncate">Products</span>
                  </a>
                  <a 
                    href="/deals" 
                    className="text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg px-4 py-3 flex items-center gap-3 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Tag className="h-5 w-5 text-primary flex-shrink-0" />
                    <span className="truncate">Deals</span>
                  </a>
                  <a 
                    href="/contact" 
                    className="text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg px-4 py-3 flex items-center gap-3 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Mail className="h-5 w-5 text-primary flex-shrink-0" />
                    <span className="truncate">Contact</span>
                  </a>
                  {isAuthenticated && user?.role === 'admin' && (
                    <a 
                      href="/admin" 
                      className="text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg px-4 py-3 flex items-center gap-3 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Shield className="h-5 w-5 text-primary flex-shrink-0" />
                      <span className="truncate">Admin Dashboard</span>
                    </a>
                  )}
                  {isAuthenticated && user?.role === 'user' && (
                    <>
                      <a 
                        href="/dashboard" 
                        className="text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg px-4 py-3 flex items-center gap-3 transition-colors"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <User className="h-5 w-5 text-primary flex-shrink-0" />
                        <span className="truncate">My Profile</span>
                      </a>
                      <a 
                        href="/dashboard?tab=orders" 
                        className="text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg px-4 py-3 flex items-center gap-3 transition-colors"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <Package className="h-5 w-5 text-primary flex-shrink-0" />
                        <span className="truncate">Orders</span>
                      </a>
                      <a 
                        href="/dashboard?tab=cart" 
                        className="text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg px-4 py-3 flex items-center gap-3 transition-colors"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <ShoppingCart className="h-5 w-5 text-primary flex-shrink-0" />
                        <span className="truncate">Cart ({cartCount})</span>
                      </a>
                    </>
                  )}
                  {!isAuthenticated && (
                    <a 
                      href="/auth" 
                      className="text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg px-4 py-3 flex items-center gap-3 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <LogIn className="h-5 w-5 text-primary flex-shrink-0" />
                      <span className="truncate">Login</span>
                    </a>
                  )}
                  {isAuthenticated && (
                    <button 
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg px-3 py-3 flex items-center gap-3 transition-colors text-left w-full"
                    >
                      <LogOut className="h-5 w-5 text-primary" />
                      <span>Logout</span>
                    </button>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
