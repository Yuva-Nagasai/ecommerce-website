import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { ArrowRight, Star, Download, Heart, ShoppingCart } from "lucide-react";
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
      className="gap-2"
      onClick={handleAddToCart}
      disabled={adding || stockCount <= 0}
    >
      <ShoppingCart className="h-4 w-4" />
      {stockCount <= 0 ? 'Coming Soon' : adding ? 'Adding...' : 'Add'}
    </Button>
  );
}

export function HomeProductsSection() {
  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products/featured"],
  });

  if (isLoading) {
    return (
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            Featured Products
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg">Loading...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-gray-50 dark:bg-gray-900 overflow-hidden">
      <div className="container mx-auto px-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-14 text-center md:text-left">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
              Featured Products
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-base md:text-lg mt-2">
              Explore hand-picked premium products from top creators
            </p>
          </div>

          <a href="/products" className="mt-6 md:mt-0">
            <Button variant="outline" className="group hidden md:flex">
              View All Products
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </a>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-4">
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            >
              <Card className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm hover:shadow-xl transition-all duration-300 h-full">
                {/* Image */}
                <div className="relative w-full aspect-square overflow-hidden bg-gray-50 dark:bg-gray-800 rounded-t-2xl">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-400 text-xs">
                      No Image
                    </div>
                  )}

                  {product.isFeatured && (
                    <Badge className="absolute left-2 top-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-sm text-[10px] px-2 py-0.5">
                      Featured
                    </Badge>
                  )}
                  {product.stockCount <= 0 && (
                    <Badge className="absolute left-2 bottom-2 bg-gray-900 text-white text-[10px] px-2 py-0.5">
                      Coming Soon
                    </Badge>
                  )}

                  <Button
                    size="icon"
                    variant="secondary"
                    className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 bg-gray-800/90 backdrop-blur-sm transition-opacity duration-300 h-8 w-8"
                  >
                    <Heart className="h-3 w-3" />
                  </Button>
                </div>

                {/* Product Details */}
                <CardContent className="p-3 flex-1 flex flex-col justify-between">
                  <Badge
                    variant="secondary"
                    className="mb-2 w-fit text-[10px] font-medium px-2 py-0.5"
                  >
                    {product.category}
                  </Badge>

                  <h3 className="font-semibold mb-1 line-clamp-2 text-sm text-gray-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                    {product.title}
                  </h3>

                  <p className="text-[10px] text-gray-600 dark:text-gray-400 mb-2">
                    by {product.author}
                  </p>

                  <div className="flex items-center gap-1 text-[10px] text-gray-700 dark:text-gray-300 flex-wrap">
                    <div className="flex items-center gap-0.5">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">
                        {Number(product.rating).toFixed(1)}
                      </span>
                    </div>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-500">
                      {product.reviewCount > 0 ? `${product.reviewCount}` : "0"}
                    </span>
                    <span className="text-gray-400">•</span>
                    <div className="flex items-center gap-0.5">
                      <Download className="h-3 w-3 text-gray-500" />
                      <span className="text-gray-400">
                        {product.downloads}
                      </span>
                    </div>
                  </div>
                </CardContent>

                {/* Footer */}
                <CardFooter className="p-3 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between">
                  <div className="text-sm font-semibold text-gray-900 dark:text-white">
                    ${Number(product.price).toFixed(2)}
                  </div>
                  <AddToCartButton productId={product.id} stockCount={product.stockCount ?? 0} />
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Mobile “View All” */}
        <div className="mt-10 text-center md:hidden">
          <a href="/products">
            <Button variant="outline" className="group">
              View All Products
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </a>
        </div>
      </div>
    </section>
  );
}
