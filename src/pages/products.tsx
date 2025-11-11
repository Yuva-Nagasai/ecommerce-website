import { useState, useEffect } from "react";
import { Header } from "@/components/header";
import { AnnouncementBar } from "@/components/announcement-bar";
import { Footer } from "@/components/footer";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Star, Download, Heart, ShoppingCart, SlidersHorizontal } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@shared/schema";

function AddToCartButton({ productId, stockCount }: { productId: string; stockCount: number }) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [adding, setAdding] = useState(false);

  const handleAddToCart = async () => {
    if (stockCount <= 0) {
      toast({
        title: "Coming Soon",
        description: "This product is currently unavailable.",
      });
      return;
    }

    if (!isAuthenticated) {
      toast({ 
        title: "Login Required", 
        description: "Please login to add items to cart",
        variant: "destructive"
      });
      window.location.href = '/auth';
      return;
    }

    setAdding(true);
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ productId, quantity: 1 })
      });

      if (res.ok) {
        toast({ 
          title: "Success", 
          description: "Product added to cart!" 
        });
        window.dispatchEvent(new Event('cartUpdated'));
      } else {
        const data = await res.json();
        throw new Error(data.message || 'Failed to add to cart');
      }
    } catch (error: any) {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to add to cart",
        variant: "destructive"
      });
    } finally {
      setAdding(false);
    }
  };

  return (
    <Button 
      size="sm" 
      className="gap-1"
      onClick={handleAddToCart}
      disabled={adding || stockCount <= 0}
    >
      <ShoppingCart className="h-4 w-4" />
      {stockCount <= 0 ? 'Coming Soon' : adding ? 'Adding...' : 'Add'}
    </Button>
  );
}

export default function ProductsPage() {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState([0, 200]);
  const [sortBy, setSortBy] = useState("featured");
  const [showFilters, setShowFilters] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);

  // Fetch categories from API
  useEffect(() => {
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setCategories(data.map((cat: any) => cat.name));
        }
      })
      .catch(err => {
        console.error('Error fetching categories:', err);
        // Fallback to default categories if API fails
        setCategories(["UI Kits", "Templates", "Plugins", "AI Tools", "Code Scripts", "Mobile Apps"]);
      });
  }, []);

  const { data: allProducts = [], isLoading } = useQuery<Product[]>({
    queryKey: ['/api/products'],
    queryFn: async () => {
      const res = await fetch('/api/products', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch products');
      return res.json();
    },
  });

  const filteredProducts = allProducts.filter(product => {
    const matchCategory = selectedCategories.length === 0 || selectedCategories.includes(product.category);
    const price = Number(product.price);
    const matchPrice = price >= priceRange[0] && price <= priceRange[1];
    return matchCategory && matchPrice;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return Number(a.price) - Number(b.price);
      case "price-high":
        return Number(b.price) - Number(a.price);
      case "popular":
        return b.downloads - a.downloads;
      case "rating":
        return Number(b.rating) - Number(a.rating);
      default:
        return 0;
    }
  });

  const toggleCategory = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 overflow-x-hidden">
      <AnnouncementBar />
      <Header />
      
      <main className="py-4 sm:py-8">
        <div className="container mx-auto px-2 sm:px-4 max-w-full">
          <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold mb-1 sm:mb-2">All Products</h1>
              <p className="text-sm sm:text-base text-muted-foreground">
                {sortedProducts.length} products found
              </p>
            </div>
            
            <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto">
              <Button
                variant="outline"
                size="sm"
                className="lg:hidden"
                onClick={() => setShowFilters(!showFilters)}
              >
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                Filters
              </Button>
              
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full sm:w-[200px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="featured">Featured</SelectItem>
                  <SelectItem value="popular">Most Popular</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid lg:grid-cols-[280px_1fr] gap-4 sm:gap-6">
            <aside className={`${showFilters ? 'block' : 'hidden'} lg:block`}>
              <Card className="sticky top-4 overflow-hidden">
                <CardContent className="p-6">
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-semibold mb-4 flex items-center gap-2">
                        <SlidersHorizontal className="h-4 w-4" />
                        Filters
                      </h3>
                      {selectedCategories.length > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedCategories([])}
                          className="mb-3 w-full"
                        >
                          Clear all filters
                        </Button>
                      )}
                    </div>

                    <div>
                      <h4 className="font-medium mb-3">Category</h4>
                      <div className="space-y-3">
                        {categories.map(category => (
                          <div key={category} className="flex items-center space-x-2">
                            <Checkbox
                              id={category}
                              checked={selectedCategories.includes(category)}
                              onCheckedChange={() => toggleCategory(category)}
                            />
                            <label
                              htmlFor={category}
                              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                            >
                              {category}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-3">Price Range</h4>
                      <div className="space-y-4">
                        <Slider
                          value={priceRange}
                          onValueChange={setPriceRange}
                          max={200}
                          step={10}
                          className="w-full"
                        />
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>${priceRange[0]}</span>
                          <span>${priceRange[1]}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </aside>

            <div className="w-full min-w-0 overflow-hidden">
              {isLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4">
                  {[...Array(8)].map((_, i) => (
                    <div key={i} className="aspect-square rounded-lg bg-muted animate-pulse" />
                  ))}
                </div>
              ) : sortedProducts.length === 0 ? (
                <Card className="p-12 text-center">
                  <p className="text-lg text-muted-foreground">No products found matching your filters</p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => {
                      setSelectedCategories([]);
                      setPriceRange([0, 200]);
                    }}
                  >
                    Clear Filters
                  </Button>
                </Card>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-4">
                  {sortedProducts.map((product) => (
                    <Card key={product.id} className="group overflow-hidden hover:shadow-lg transition-all border hover:border-primary flex flex-col rounded-lg">
                      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900">
                        {product.image && (
                          <img
                            src={product.image}
                            alt={product.title}
                            className="w-full h-full object-cover"
                          />
                        )}
                        {product.isFeatured && (
                          <Badge className="absolute left-1.5 top-1.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-[10px] px-1.5 py-0">
                            Featured
                          </Badge>
                        )}
                        {product.stockCount <= 0 && (
                          <Badge className="absolute left-1.5 bottom-1.5 bg-gray-900 text-white text-[10px] px-1.5 py-0">
                            Out of Stock
                          </Badge>
                        )}
                      </div>

                      <CardContent className="p-2 sm:p-4 flex-1">
                        <Badge variant="secondary" className="mb-1 text-[10px] px-1.5 py-0">
                          {product.category}
                        </Badge>
                        <h3 className="font-semibold text-xs sm:text-sm mb-1 line-clamp-2 leading-tight">
                          {product.title}
                        </h3>
                        <p className="text-[10px] text-muted-foreground mb-2 leading-tight">
                          by {product.author}
                        </p>

                        <div className="flex items-center gap-1 text-[10px] flex-wrap mt-auto">
                          <div className="flex items-center gap-0.5">
                            <Star className="h-2.5 w-2.5 fill-yellow-500 text-yellow-500" />
                            <span className="font-medium">{Number(product.rating).toFixed(1)}</span>
                          </div>
                          <span className="text-muted-foreground">•</span>
                          <div className="flex items-center gap-0.5">
                            <Download className="h-2.5 w-2.5 text-muted-foreground" />
                            <span className="text-muted-foreground">{product.downloads}</span>
                          </div>
                        </div>
                      </CardContent>

                      <CardFooter className="p-2 pt-0 border-t">
                        <div className="flex items-center justify-between w-full gap-1">
                          <div className="text-sm sm:text-base font-bold">
                            ${Number(product.price).toFixed(2)}
                          </div>
                          <AddToCartButton productId={product.id} stockCount={product.stockCount ?? 0} />
                        </div>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
