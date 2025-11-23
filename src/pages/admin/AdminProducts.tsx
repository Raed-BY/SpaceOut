import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuthMongoDB";
import LoadingScreen from '@/components/LoadingScreen';
import { productsAPI } from "@/lib/mongodb-api";
import { Search, Trash2, Package } from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminProducts() {
  const { profile, loading } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!loading && (!profile || !profile.roles.includes("admin"))) {
      navigate("/");
      return;
    }
    if (profile) loadProducts();
  }, [profile, loading, navigate]);

  const loadProducts = async () => {
    try {
      const data = await productsAPI.getAll();
      setProducts(data);
    } catch (error) {
      console.error('Failed to load products:', error);
      toast.error('Failed to load products');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    try {
      await productsAPI.delete(id);
      toast.success("Product deleted");
      loadProducts();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete product");
    }
  };

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

  if (loading) return <div className="min-h-screen bg-gradient-hero"><Navbar /><LoadingScreen message="Checking authentication..." /></div>;

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <Tabs value="products" className="mb-8">
          <TabsList>
            <TabsTrigger value="users" onClick={() => navigate("/admin/users")}>Users</TabsTrigger>
            <TabsTrigger value="products">Products</TabsTrigger>
          </TabsList>
        </Tabs>

        <h1 className="text-4xl font-bold mb-8 flex items-center gap-2"><Package className="h-8 w-8" />Product Management</h1>

        <Card className="border-space-border">
          <CardHeader>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search products..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredProducts.map((product: any) => (
                <div key={product._id || product.id} className="flex items-center justify-between p-4 border border-space-border rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-muted-foreground">
                       � {product.categories?.name} � Seller: {product.profiles?.first_name} {product.profiles?.last_name}
                    </p>
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => handleDelete(product._id || product.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


