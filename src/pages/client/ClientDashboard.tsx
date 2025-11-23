import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuthMongoDB";
import { ordersAPI } from "@/lib/mongodb-api";
import { Package, ShoppingBag, User as UserIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Order {
  _id: string;
  id?: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  created_at?: string;
  items: { quantity: number; productId: any }[];
}

export default function ClientDashboard() {
  const { profile, loading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState({ totalOrders: 0, totalSpent: 0, itemsOrdered: 0 });

  useEffect(() => {
    if (!loading && !profile) {
      navigate("/auth");
      return;
    }

    if (profile) {
      loadOrders();
    }
  }, [profile, loading, navigate]);

  const loadOrders = async () => {
    if (!profile) return;

    try {
      const data = await ordersAPI.getMyOrders();
      setOrders(data as Order[]);
      
      const totalSpent = data.reduce((sum: number, order: Order) => sum + Number(order.totalAmount), 0);
      const itemsOrdered = data.reduce(
        (sum: number, order: Order) => sum + order.items.reduce((s: number, item: any) => s + item.quantity, 0),
        0
      );

      setStats({
        totalOrders: data.length,
        totalSpent,
        itemsOrdered,
      });
    } catch (error) {
      console.error('Failed to load orders:', error);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-yellow-500",
      processing: "bg-blue-500",
      shipped: "bg-purple-500",
      delivered: "bg-green-500",
      cancelled: "bg-red-500",
    };
    return colors[status] || "bg-gray-500";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-hero">
        <Navbar />
        <LoadingScreen message="Loading your dashboard..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">My Dashboard</h1>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-space-border hover:shadow-glow transition-all">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
              <ShoppingBag className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalOrders}</div>
            </CardContent>
          </Card>

          <Card className="border-space-border hover:shadow-glow transition-all">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.totalSpent.toFixed(2)}</div>
            </CardContent>
          </Card>

          <Card className="border-space-border hover:shadow-glow transition-all">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">Items Ordered</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.itemsOrdered}</div>
            </CardContent>
          </Card>
        </div>

        {/* Profile Card */}
        <Card className="border-space-border mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserIcon className="h-5 w-5" />
              Profile Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">
                  {(profile as any)?.firstName || (profile as any)?.first_name || ''} {(profile as any)?.lastName || (profile as any)?.last_name || ''}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{profile?.email}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Orders */}
        <Card className="border-space-border">
          <CardHeader>
            <CardTitle>My Orders</CardTitle>
            <CardDescription>View and track your order history</CardDescription>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No orders yet</p>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order._id || order.id}
                    className="flex items-center justify-between p-4 border border-space-border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1">
                      <p className="font-medium">Order #{order._id.slice(-8)}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-medium">${order.totalAmount.toFixed(2)}</p>
                        <p className="text-sm text-muted-foreground">
                          {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
                        </p>
                      </div>
                      <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

