import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuthMongoDB";
import LoadingScreen from '@/components/LoadingScreen';
import { productsAPI, categoriesAPI, ordersAPI } from "@/lib/mongodb-api";
import { Package, DollarSign, TrendingUp, Plus, Search, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

export default function SellerDashboard() {
  const { profile, loading } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalProducts: 0, totalRevenue: 0, itemsSold: 0 });
  const [showDialog, setShowDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [formData, setFormData] = useState({ name: "", description: "", price: "", category_id: "", stock: "", image_url: "" });
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({ ...prev, image_url: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (!loading && (!profile || !profile.roles.includes("seller"))) {
      navigate("/");
      return;
    }
    if (profile) {
      loadData();
    }
  }, [profile, loading, navigate]);

  const loadData = async () => {
    if (!profile) return;

    try {
      const [productsData, categoriesData, ordersData] = await Promise.all([
        productsAPI.getMyProducts(),
        categoriesAPI.getAll(),
        ordersAPI.getSellerOrders(),
      ]);

      setProducts(productsData);
      setCategories(categoriesData);
      
      // Calculate stats from orders
      let revenue = 0;
      let itemsSold = 0;
      ordersData.forEach((order: any) => {
        order.items.forEach((item: any) => {
          if (item.sellerId === profile.id || item.sellerId._id === profile.id) {
            revenue += item.priceAtPurchase * item.quantity;
            itemsSold += item.quantity;
          }
        });
      });
      
      setStats({ 
        totalProducts: productsData.length, 
        totalRevenue: revenue, 
        itemsSold 
      });
    } catch (error) {
      console.error('Failed to load data:', error);
      toast.error('Failed to load data');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const data = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        categoryId: formData.category_id,
        imageUrl: formData.image_url || null,
      };

      if (editingProduct) {
        await productsAPI.update(editingProduct._id || editingProduct.id, data);
        toast.success("Product updated");
      } else {
        await productsAPI.create(data);
        toast.success("Product added");
      }
      
      setShowDialog(false);
      setEditingProduct(null);
      setFormData({ name: "", description: "", price: "", category_id: "", stock: "", image_url: "" });
      loadData();
    } catch (error: any) {
      toast.error(error.message || "Failed to save product");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    
    try {
      await productsAPI.delete(id);
      toast.success("Product deleted");
      loadData();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete product");
    }
  };

  const openDialog = (product?: any) => {
    if (product) {
      setEditingProduct(product);
      setFormData({ 
        name: product.name, 
        description: product.description || "", 
        price: product.price.toString(), 
        category_id: product.categoryId?._id || product.categoryId || product.category_id, 
        stock: product.stock.toString(), 
        image_url: product.imageUrl || product.image_url || "" 
      });
    }
    setShowDialog(true);
  };

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

  if (loading) return <div className="min-h-screen bg-gradient-hero"><Navbar /><LoadingScreen message="Loading seller dashboard..." /></div>;

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">Seller Dashboard</h1>
          <Button onClick={() => openDialog()} className="bg-gradient-primary hover:shadow-glow"><Plus className="h-4 w-4 mr-2" />Add Product</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-space-border hover:shadow-glow transition-all">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">{stats.totalProducts}</div></CardContent>
          </Card>
          <Card className="border-space-border hover:shadow-glow transition-all">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">${stats.totalRevenue.toFixed(2)}</div></CardContent>
          </Card>
          <Card className="border-space-border hover:shadow-glow transition-all">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">Items Sold</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">{stats.itemsSold}</div></CardContent>
          </Card>
        </div>

        <Card className="border-space-border">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search products..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredProducts.map((product: any) => (
                <div key={product._id || product.id} className="flex items-center justify-between p-4 border border-space-border rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-muted-foreground">{product.categories?.name} �  � Stock: {product.stock}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="icon" variant="ghost" onClick={() => openDialog(product)}><Edit className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => handleDelete(product._id || product.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={showDialog} onOpenChange={(open) => { setShowDialog(open); if (!open) { setEditingProduct(null); setFormData({ name: "", description: "", price: "", category_id: "", stock: "", image_url: "" }); } }}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingProduct ? "Edit Product" : "Add Product"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2"><Label>Name</Label><Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required /></div>
            <div className="space-y-2"><Label>Description</Label><Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Price</Label><Input type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} required /></div>
              <div className="space-y-2"><Label>Stock</Label><Input type="number" value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: e.target.value })} required /></div>
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={formData.category_id} onValueChange={(value) => setFormData({ ...formData, category_id: value })}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>{categories.map((cat) => (<SelectItem key={cat._id || cat.id} value={cat._id || cat.id}>{cat.name}</SelectItem>))}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Image</Label>
              <div
                className={`w-full rounded-md border border-dashed p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
                  formData.image_url ? 'bg-transparent' : 'bg-muted/20 hover:bg-muted/30'
                }`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setDragActive(true); }}
                onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setDragActive(false); }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDragActive(false);
                  const file = e.dataTransfer.files?.[0];
                  if (!file) return;
                  handleFile(file);
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => {
                    const file = (e.target as HTMLInputElement).files?.[0];
                    if (!file) return;
                    handleFile(file);
                  }}
                  className="hidden"
                />

                {!formData.image_url ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="text-muted-foreground">Tap to select or drag & drop an image</div>
                    <div className="text-xs text-muted-foreground">You can also take a photo (mobile)</div>
                    <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} className="mt-2">
                      Choose File
                    </Button>
                  </div>
                ) : (
                  <div className="w-full">
                    <div className="flex items-center gap-4">
                      <div className="w-24 h-24 bg-muted rounded-md overflow-hidden flex-shrink-0">
                        <img src={formData.image_url} alt="preview" className="w-full h-full object-contain" loading="lazy" />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium line-clamp-1">Selected image</div>
                        <div className="text-sm text-muted-foreground line-clamp-2">Preview of the chosen image</div>
                        <div className="mt-2 flex gap-2">
                          <Button type="button" onClick={() => fileInputRef.current?.click()} className="px-3">Replace</Button>
                          <Button type="button" variant="outline" onClick={() => { setFormData({ ...formData, image_url: '' }); }} className="px-3">Remove</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              <Button type="submit" className="bg-gradient-primary">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

