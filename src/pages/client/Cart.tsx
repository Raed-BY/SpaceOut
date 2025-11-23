import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuthMongoDB";
import { cartAPI, ordersAPI } from "@/lib/mongodb-api";
import { Trash2, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CartItem {
  _id: string;
  id?: string;
  quantity: number;
  productId: {
    _id: string;
    name: string;
    price: number;
    imageUrl: string | null;
    image_url?: string | null;
    stock: number;
    sellerId: string;
  };
}

export default function Cart() {
  const { profile, loading } = useAuth();
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [processingOrder, setProcessingOrder] = useState(false);

  useEffect(() => {
    if (!loading && !profile) {
      navigate("/auth");
      return;
    }

    if (profile) {
      loadCart();
    }
  }, [profile, loading, navigate]);

  const loadCart = async () => {
    if (!profile) return;

    try {
      const data = await cartAPI.get();
      setCartItems(data as CartItem[]);
    } catch (error) {
      console.error('Failed to load cart:', error);
    }
  };

  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;

    try {
      await cartAPI.update(itemId, newQuantity);
      loadCart();
    } catch (error: any) {
      toast.error(error.message || "Failed to update quantity");
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      await cartAPI.remove(itemId);
      toast.success("Item removed from cart");
      loadCart();
    } catch (error: any) {
      toast.error(error.message || "Failed to remove item");
    }
  };

  const handleCheckout = async () => {
    if (!paymentMethod || !shippingAddress) {
      toast.error("Please fill in all fields");
      return;
    }

    setProcessingOrder(true);

    try {
      const order = await ordersAPI.createFromCart({
        paymentMethod,
        shippingAddress,
      });

      toast.success("Order placed successfully!");
      setShowCheckout(false);
      navigate("/client/dashboard");
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to place order");
    } finally {
      setProcessingOrder(false);
    }
  };

  const total = cartItems.reduce((sum, item) => {
    const product = item.productId;
    return sum + (product?.price || 0) * item.quantity;
  }, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-hero">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-80px)]">
          <div className="text-center">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">Shopping Cart</h1>

        {cartItems.length === 0 ? (
          <Card className="border-space-border">
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground mb-4">Your cart is empty</p>
              <Button onClick={() => navigate("/")} className="bg-gradient-primary hover:shadow-glow">
                Continue Shopping
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <Card key={item.id} className="border-space-border">
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      <div className="w-24 h-24 bg-muted rounded-lg flex-shrink-0 overflow-hidden">
                        {(item.productId?.imageUrl || item.productId?.image_url) ? (
                          <img
                            src={item.productId.imageUrl || item.productId.image_url}
                            alt={item.productId.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-muted-foreground text-xs">No image</span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">{item.productId?.name}</h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          ${item.productId?.price} each
                        </p>
                        <div className="flex items-center gap-2">
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() => updateQuantity(item._id || item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-12 text-center">{item.quantity}</span>
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() => updateQuantity(item._id || item.id, item.quantity + 1)}
                            disabled={item.quantity >= (item.productId?.stock || 0)}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex flex-col items-end justify-between">
                        <p className="font-bold text-lg">
                          ${((item.productId?.price || 0) * item.quantity).toFixed(2)}
                        </p>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => removeItem(item._id || item.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="lg:col-span-1">
              <Card className="border-space-border sticky top-24">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Shipping</span>
                    <span>Free</span>
                  </div>
                  <div className="border-t border-space-border pt-4">
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span>${total.toFixed(2)}</span>
                    </div>
                  </div>
                  <Button
                    className="w-full bg-gradient-primary hover:shadow-glow"
                    onClick={() => setShowCheckout(true)}
                  >
                    Proceed to Checkout
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>

      <Dialog open={showCheckout} onOpenChange={setShowCheckout}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Checkout</DialogTitle>
            <DialogDescription>Complete your order details</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="payment">Payment Method</Label>
              <Input
                id="payment"
                placeholder="e.g., Credit Card, PayPal"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Shipping Address</Label>
              <Input
                id="address"
                placeholder="Enter your full address"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
              />
            </div>
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm font-medium mb-2">Order Total</p>
              <p className="text-2xl font-bold"></p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCheckout(false)} disabled={processingOrder}>
              Cancel
            </Button>
            <Button
              onClick={handleCheckout}
              disabled={processingOrder}
              className="bg-gradient-primary hover:shadow-glow"
            >
              {processingOrder ? "Processing..." : "Place Order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}


