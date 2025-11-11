import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Palette, Code, Puzzle, Wand2, FileCode, Smartphone } from "lucide-react";
import { Card } from "@/components/ui/card";

const iconMap: Record<string, any> = {
  'ui-kits': Palette,
  'templates': Code,
  'plugins': Puzzle,
  'ai-tools': Wand2,
  'code-scripts': FileCode,
  'mobile-apps': Smartphone,
};

const colorMap: Record<string, string> = {
  'ui-kits': 'text-orange-500',
  'templates': 'text-green-500',
  'plugins': 'text-purple-500',
  'ai-tools': 'text-primary',
  'code-scripts': 'text-yellow-500',
  'mobile-apps': 'text-pink-500',
};

export function CategoryGrid() {
  const [, setLocation] = useLocation();
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => {
        setCategories(data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-center py-8">Loading categories...</div>;
  }

  return (
    <section className="py-16 md:py-20">
      <div className="container mx-auto px-4">
        <div className="mb-12 text-center">
          <h2 className="mb-4 font-display text-3xl font-bold md:text-4xl">
            Browse by Category
          </h2>
          <p className="text-lg text-muted-foreground">
            Find exactly what you need from our curated collections
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
          {categories.length > 0 ? categories.map((category, index) => {
            const Icon = iconMap[category.slug] || Palette;
            const color = colorMap[category.slug] || 'text-primary';
            return (
              <Card
                key={category.id}
                onClick={() => setLocation(`/categories/${category.slug}`)}
                className="flex flex-col items-center gap-4 p-6 text-center hover-elevate active-elevate-2 transition-shadow cursor-pointer"
                data-testid={`card-category-${index}`}
              >
                <div className="rounded-full bg-muted p-4">
                  <Icon className={`h-8 w-8 ${color}`} />
                </div>
                <div>
                  <h3 className="font-semibold" data-testid={`text-category-name-${index}`}>
                    {category.name}
                  </h3>
                  <p className="text-sm text-muted-foreground" data-testid={`text-category-count-${index}`}>
                    {category.productCount || 0} products
                  </p>
                </div>
              </Card>
            );
          }) : (
            <div className="col-span-full text-center text-muted-foreground">No categories available</div>
          )}
        </div>
      </div>
    </section>
  );
}
