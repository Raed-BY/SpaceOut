import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { productsAPI, categoriesAPI, cartAPI } from "@/lib/mongodb-api";
import { Search, ShoppingCart, Rocket, Users, Package, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuthMongoDB";

interface Product {
  _id: string;
  id?: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl?: string | null;
  image_url?: string | null;
  stock: number;
  categoryId?: any | { name: string; slug: string };
  category_id?: string;
  categories?: { name: string; slug: string };
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

export default function Home() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsData, categoriesData] = await Promise.all([
        productsAPI.getAll(),
        categoriesAPI.getAll(),
      ]);

      setProducts(productsData);
      setCategories(categoriesData);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load data:', error);
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId: string) => {
    if (!profile) {
      toast.error("Please sign in to add items to cart");
      navigate("/auth");
      return;
    }

    try {
      await cartAPI.add(productId, 1);
      toast.success("Added to cart!");
    } catch (error: any) {
      toast.error(error.message || "Failed to add to cart");
    }
  };

  const filteredProducts = products.filter((product) => {
    const categorySlug = product.categoryId?.slug || product.categories?.slug;
    const matchesCategory = selectedCategory === "all" || categorySlug === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navbar />

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent">
            Welcome to SpaceOut
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Your premium marketplace for fashion and style. Discover unique products from trusted sellers.
          </p>
          <Button size="lg" onClick={() => navigate("/auth")} className="bg-gradient-primary hover:shadow-glow">
            Get Started
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-card/30 backdrop-blur-sm">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="border-space-border hover:shadow-glow transition-all">
              <CardHeader>
                <Users className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Multiple User Roles</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Shop as a client, sell as a vendor, or manage as an admin. Complete role-based system.
                </p>
              </CardContent>
            </Card>

            <Card className="border-space-border hover:shadow-glow transition-all">
              <CardHeader>
                <Package className="h-12 w-12 text-secondary mb-4" />
                <CardTitle>Wide Selection</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Browse products across multiple categories including Men, Women, and Children's fashion.
                </p>
              </CardContent>
            </Card>

            <Card className="border-space-border hover:shadow-glow transition-all">
              <CardHeader>
                <TrendingUp className="h-12 w-12 text-accent mb-4" />
                <CardTitle>Seller Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Sellers get detailed analytics including sales statistics, revenue tracking, and more.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <h2 className="text-4xl font-bold mb-8 text-center">Browse Products</h2>

          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat: any) => (
                  <SelectItem key={cat._id || cat.id} value={cat.slug}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="text-center py-12">Loading products...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">No products found</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <Card key={product._id || product.id} className="border-space-border hover:shadow-card transition-all overflow-hidden">
                  <div className="aspect-square bg-muted relative overflow-hidden">
                    {(product.imageUrl || product.image_url) ? (
                      <img
                        src={product.imageUrl || product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="h-16 w-16 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <CardHeader>
                    <CardTitle className="text-lg">{product.name}</CardTitle>
                    <CardDescription className="line-clamp-2">{product.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-primary">${product.price.toFixed(2)}</span>
                      <span className="text-sm text-muted-foreground">{product.stock} in stock</span>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button
                      className="w-full bg-gradient-primary hover:shadow-glow"
                      onClick={() => handleAddToCart(product._id || product.id)}
                      disabled={product.stock === 0}
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* About Section */}
      <section className="py-16 px-4 bg-card/30 backdrop-blur-sm">
        <div className="container mx-auto text-center max-w-3xl">
          <h2 className="text-4xl font-bold mb-6">About SpaceOut</h2>
          <p className="text-lg text-muted-foreground mb-4">
            SpaceOut is a modern e-commerce platform connecting buyers and sellers in a seamless marketplace experience.
            Our platform features a comprehensive role-based system with dedicated interfaces for clients, sellers, and
            administrators.
          </p>
          <p className="text-lg text-muted-foreground">
            Whether you're shopping for the latest fashion trends or building your business as a seller, SpaceOut
            provides the tools and analytics you need to succeed.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-space-border">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Rocket className="h-5 w-5 text-primary" />
                SpaceOut
              </h3>
              <p className="text-sm text-muted-foreground">
                Your trusted marketplace for quality products and seamless shopping.
              </p>
            </div>
            <div>
              <h3 className="font-bold mb-4">Partners</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Fashion Forward Inc.</li>
                <li>Style Masters Co.</li>
                <li>Global Trends Ltd.</li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-4">Contact</h3>
              <p className="text-sm text-muted-foreground">
                Email: hello@spaceout.com
                <br />
                Support: support@spaceout.com
              </p>
            </div>
          </div>
          <div className="text-center text-sm text-muted-foreground pt-8 border-t border-space-border">
            © 2025 SpaceOut. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}



