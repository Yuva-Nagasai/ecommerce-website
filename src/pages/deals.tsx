import { useState, useEffect, type ElementType } from "react";
import { Header } from "@/components/header";
import { AnnouncementBar } from "@/components/announcement-bar";
import { Footer } from "@/components/footer";
import { Tag, Calendar, TrendingDown, Sparkles, Gift, X, Copy, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";

interface Deal {
  id: string;
  title: string;
  description: string;
  discountPercent: number;
  code: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

const iconMap: Record<string, ElementType> = {
  default: TrendingDown,
  sale: TrendingDown,
  bundle: Gift,
  welcome: Sparkles,
};

const gradientMap: Record<number, string> = {
  50: "from-orange-500 to-red-600",
  25: "from-amber-500 to-orange-600",
  10: "from-red-500 to-orange-600",
};

const borderColorMap: Record<number, string> = {
  50: "border-orange-500",
  25: "border-amber-500",
  10: "border-red-500",
};

export default function DealsPage() {
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDeals = async () => {
      try {
        const res = await fetch('/api/deals', { credentials: 'include' });
        if (!res.ok) {
          const errorText = await res.text();
          console.error('Failed to fetch deals:', res.status, errorText);
          throw new Error('Failed to fetch deals');
        }
        const data = await res.json();
        console.log('Deals data received:', data);
        console.log('Number of deals:', Array.isArray(data) ? data.length : 0);
        
        // API already filters active deals within date range
        // Just ensure we have an array and set it
        if (Array.isArray(data)) {
          // Optional: Add a safety check but don't filter again since API does it
          const validDeals = data.filter((deal: Deal) => {
            // Basic validation
            if (!deal || !deal.id || !deal.title) return false;
            // Check if dates are valid (but don't filter by date since API does it)
            if (deal.startDate && deal.endDate) {
              const startDate = new Date(deal.startDate);
              const endDate = new Date(deal.endDate);
              if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
                console.warn('Deal has invalid dates:', deal);
                return false;
              }
            }
            return true;
          });
          console.log('Valid deals after basic validation:', validDeals.length);
          setDeals(validDeals);
        } else {
          console.warn('Deals data is not an array:', data);
          setDeals([]);
        }
      } catch (err) {
        console.error('Error fetching deals:', err);
        setDeals([]);
      } finally {
        setLoading(false);
      }
    };
    loadDeals();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const getIcon = (deal: Deal): ElementType => {
    if (deal.title.toLowerCase().includes('bundle')) return Gift;
    if (deal.title.toLowerCase().includes('welcome') || deal.title.toLowerCase().includes('first')) return Sparkles;
    return TrendingDown;
  };

  const getGradient = (discount: number): string => {
    if (discount >= 40) return gradientMap[50] || "from-orange-500 to-red-600";
    if (discount >= 20) return gradientMap[25] || "from-amber-500 to-orange-600";
    return gradientMap[10] || "from-red-500 to-orange-600";
  };

  const getBorderColor = (discount: number): string => {
    if (discount >= 40) return borderColorMap[50] || "border-orange-500";
    if (discount >= 20) return borderColorMap[25] || "border-amber-500";
    return borderColorMap[10] || "border-red-500";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900">
        <AnnouncementBar />
        <Header />
        <main className="py-16">
          <div className="container mx-auto px-4 text-center">
            <p>Loading deals...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (deals.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900">
        <AnnouncementBar />
        <Header />
        <main className="py-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
              Special Deals
            </h1>
            <p className="text-xl text-muted-foreground">No active deals at the moment. Check back soon!</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const copyCode = async (code: string) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      } else if (typeof window !== "undefined") {
        const textarea = document.createElement("textarea");
        textarea.value = code;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      } else {
        throw new Error("Clipboard API not available");
      }
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch (error) {
      console.error("Failed to copy code:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900">
      <AnnouncementBar />
      <Header />
      <main className="py-8 sm:py-16">
        <div className="container mx-auto px-2 sm:px-4 max-w-full overflow-x-hidden">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-red-600 text-white mb-6 shadow-xl">
              <Tag className="h-10 w-10" />
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
              Special Deals
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
              Don't miss out on our exclusive deals and limited-time offers
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8 max-w-6xl mx-auto mb-8 sm:mb-12">
            {deals.map((deal, index) => {
              const Icon = getIcon(deal);
              const gradient = getGradient(deal.discountPercent);
              const borderColor = getBorderColor(deal.discountPercent);
              
              return (
                <motion.div
                  key={deal.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Card className={`border-2 ${borderColor} hover:shadow-2xl transition-all duration-300 cursor-pointer group overflow-hidden relative`}
                    onClick={() => setSelectedDeal(deal)}
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/10 to-red-600/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
                    
                    <CardHeader className="relative">
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient} shadow-lg`}>
                          <Icon className="h-7 w-7 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-xl group-hover:text-orange-600 transition-colors">{deal.title}</CardTitle>
                            <Badge className={`bg-gradient-to-r ${gradient} text-white border-0 text-lg px-3 py-1`}>
                              {deal.discountPercent}%
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-2 font-medium">Special Offer</p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="relative">
                      <p className="text-muted-foreground mb-6">
                        {deal.description}
                      </p>
                      {deal.code && (
                        <div className="mb-4 p-3 bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800 rounded-lg">
                          <p className="text-xs text-muted-foreground mb-1">Use code:</p>
                          <p className="font-mono font-bold text-orange-600 text-lg">{deal.code}</p>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-orange-600 font-medium">
                          <Calendar className="h-4 w-4" />
                          Valid until {formatDate(deal.endDate)}
                        </div>
                        <Button size="sm" className="bg-gradient-to-r from-orange-500 to-red-600 hover:opacity-90">
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-center p-8 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20 rounded-2xl max-w-4xl mx-auto border border-orange-200 dark:border-orange-800"
          >
            <Tag className="h-8 w-8 text-orange-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Check back regularly for new deals!</h3>
            <p className="text-muted-foreground">
              We add new seasonal offers and exclusive promotions throughout the year
            </p>
          </motion.div>
        </div>
      </main>
      <Footer />

      <Dialog open={!!selectedDeal} onOpenChange={() => setSelectedDeal(null)}>
        <AnimatePresence>
          {selectedDeal && (() => {
            const gradient = getGradient(selectedDeal.discountPercent);
            return (
              <DialogContent className="w-[90vw] sm:max-w-[450px] p-0 overflow-hidden border-2 border-orange-500 [&>button]:hidden max-h-[80vh] overflow-y-auto">
                <div className={`bg-gradient-to-br ${gradient} p-5 text-white relative overflow-hidden`}>
                  <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
                  <button 
                    onClick={() => setSelectedDeal(null)}
                    className="absolute top-2.5 right-2.5 z-10 p-1.5 hover:bg-white/20 rounded-full transition-colors"
                    aria-label="Close dialog"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <div className="relative">
                    <Badge className="bg-white/20 text-white border-0 mb-2 text-xs">
                      Save {selectedDeal.discountPercent}%
                    </Badge>
                    <DialogHeader>
                      <DialogTitle className="text-xl sm:text-2xl font-bold text-white mb-1">
                        {selectedDeal.title}
                      </DialogTitle>
                    </DialogHeader>
                    <p className="text-white/90 text-xs sm:text-sm">
                      Special Offer
                    </p>
                  </div>
                </div>
                
                <div className="p-4 sm:p-5">
                  <p className="text-sm text-muted-foreground mb-3">
                    {selectedDeal.description}
                  </p>

                  {selectedDeal.code && (
                    <div className="mb-3">
                      <label className="text-xs font-medium mb-1.5 block">Discount Code</label>
                      <div className="flex gap-2">
                        <div className="flex-1 p-2.5 bg-orange-50 dark:bg-orange-950/30 border-2 border-orange-200 dark:border-orange-800 rounded-lg">
                          <p className="font-mono font-bold text-orange-600 text-base sm:text-lg text-center">
                            {selectedDeal.code}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => copyCode(selectedDeal.code!)}
                          className="bg-gradient-to-r from-orange-500 to-red-600 hover:opacity-90"
                        >
                          {copiedCode ? (
                            <>
                              <Check className="h-3.5 w-3.5 mr-1.5" />
                              <span className="text-xs">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 mr-1.5" />
                              <span className="text-xs">Copy</span>
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2.5 p-2.5 bg-gray-50 dark:bg-gray-900 rounded-lg mb-3">
                    <Calendar className="h-4 w-4 text-orange-600" />
                    <div>
                      <p className="text-xs text-muted-foreground">Validity</p>
                      <p className="font-semibold text-xs sm:text-sm">Until {formatDate(selectedDeal.endDate)}</p>
                    </div>
                  </div>

                  <Button 
                    size="sm" 
                    className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:opacity-90 text-sm"
                    onClick={() => {
                      setSelectedDeal(null);
                      window.location.href = '/products';
                    }}
                  >
                    Start Shopping
                  </Button>
                </div>
              </DialogContent>
            );
          })()}
        </AnimatePresence>
      </Dialog>
    </div>
  );
}
