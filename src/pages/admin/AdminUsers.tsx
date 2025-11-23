import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuthMongoDB";
import LoadingScreen from '@/components/LoadingScreen';
import { usersAPI } from "@/lib/mongodb-api";
import { Search, Ban, CheckCircle, Users } from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminUsers() {
  const { profile, loading } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!loading && (!profile || !profile.roles.includes("admin"))) {
      navigate("/");
      return;
    }
    if (profile) loadUsers();
  }, [profile, loading, navigate]);

  const loadUsers = async () => {
    try {
      const data = await usersAPI.getAll();
      setUsers(data);
    } catch (error) {
      console.error('Failed to load users:', error);
      toast.error('Failed to load users');
    }
  };

  const toggleBlock = async (userId: string, currentlyBlocked: boolean) => {
    try {
      await usersAPI.toggleBlock(userId);
      toast.success(currentlyBlocked ? "User unblocked" : "User blocked");
      loadUsers();
    } catch (error: any) {
      toast.error(error.message || "Failed to update user");
    }
  };

  const updateRole = async (userId: string, newRole: string) => {
    try {
      await usersAPI.updateRole(userId, newRole);
      toast.success("Role updated");
      loadUsers();
    } catch (error: any) {
      toast.error(error.message || "Failed to update role");
    }
  };

  const filteredUsers = users.filter((u: any) => 
    (u.firstName || u.first_name)?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (u.lastName || u.last_name)?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return <div className="min-h-screen bg-gradient-hero"><Navbar /><LoadingScreen message="Checking authentication..." /></div>;

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <Tabs value="users" className="mb-8">
          <TabsList>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="products" onClick={() => navigate("/admin/products")}>Products</TabsTrigger>
          </TabsList>
        </Tabs>

        <h1 className="text-4xl font-bold mb-8 flex items-center gap-2"><Users className="h-8 w-8" />User Management</h1>

        <Card className="border-space-border">
          <CardHeader>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search by name or email..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredUsers.map((user: any) => {
                const userRole = user.roles?.[0] || "client";
                return (
                  <div key={user._id || user.id} className="flex items-center justify-between p-4 border border-space-border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{(user.firstName || user.first_name) || ''} {(user.lastName || user.last_name) || ''}</p>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <Select value={userRole} onValueChange={(value) => updateRole(user._id || user.id, value)}>
                        <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="client">Client</SelectItem>
                          <SelectItem value="seller">Seller</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button size="icon" variant={user.isBlocked || user.is_blocked ? "default" : "outline"} onClick={() => toggleBlock(user._id || user.id, user.isBlocked || user.is_blocked)}>
                        {user.isBlocked || user.is_blocked ? <CheckCircle className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


