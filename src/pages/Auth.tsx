import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// Using MongoDB auth - change this import to switch between Supabase and MongoDB
import { signIn, signUp } from "@/lib/mongodb-auth";
import { toast } from "sonner";
import { Rocket, Home, AlertCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuthMongoDB";
import { z } from "zod";

const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const signUpSchema = signInSchema.extend({
  firstName: z.string().min(1, "First name is required").max(50),
  lastName: z.string().min(1, "Last name is required").max(50),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export default function Auth() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("signin");

  const [signInForm, setSignInForm] = useState({ email: "", password: "" });
  const [signUpForm, setSignUpForm] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: "",
  });

  const { profile, refreshProfile } = useAuth();

  const getDashboardPath = (p: any) => {
    if (!p) return '/';
    if (p.roles?.includes('admin')) return '/admin/users';
    if (p.roles?.includes('seller')) return '/seller/dashboard';
    return '/client/dashboard';
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      signInSchema.parse(signInForm);

      const { error } = await signIn(signInForm.email, signInForm.password);

      if (error) {
        if (error.message.includes("Invalid login credentials") || error.message.includes("Invalid login")) {
          // Check if this is a test account email
          const isTestAccount = 
            signInForm.email === "client@spaceout.com" || 
            signInForm.email === "admin@spaceout.com" || 
            signInForm.email === "seller@spaceout.com";
          
          if (isTestAccount) {
            toast.error("Test account doesn't exist yet. Run 'npm run seed:accounts' or create it manually.");
          } else {
            toast.error("Invalid email or password");
          }
        } else {
          toast.error(error.message);
        }
      } else {
        toast.success("Signed in successfully!");
        // Refresh profile from MongoDB and redirect based on returned role
        try {
          const refreshed = await refreshProfile();
          const target = getDashboardPath(refreshed);
          navigate(target);
        } catch (err) {
          // fallback to home
          navigate('/');
        }
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        toast.error(err.errors[0].message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTestAccount = async (email: string, password: string, firstName: string, lastName: string) => {
    setLoading(true);
    try {
      const { data, error } = await signUp(email, password, firstName, lastName, "client");
      if (error) {
        if (error.message.includes("already exists") || error.message.includes("already registered")) {
          toast.info("Account already exists. Try signing in.");
          setActiveTab("signin");
          setSignInForm({ email, password });
        } else {
          toast.error(`Failed to create account: ${error.message}`);
        }
      } else if (data) {
        toast.success("Test account created! Signing you in...");
        // Auto sign in after creation
        setTimeout(() => {
          window.location.href = "/";
        }, 1000);
      }
    } catch (err: any) {
      toast.error(`Failed to create test account: ${err?.message || "Unknown error"}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      signUpSchema.parse(signUpForm);

      const { error } = await signUp(
        signUpForm.email,
        signUpForm.password,
        signUpForm.firstName,
        signUpForm.lastName
      );

      if (error) {
        if (error.message.includes("already registered")) {
          toast.error("This email is already registered");
        } else {
          toast.error(error.message);
        }
      } else {
        toast.success("Account created successfully!");
        navigate("/");
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        toast.error(err.errors[0].message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-hero p-4">
      <div className="w-full max-w-md">
        <div className="flex justify-between items-center mb-8">
          <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <Home className="h-5 w-5" />
            <span className="text-sm">Back to Home</span>
          </Link>
          <div className="flex items-center gap-2">
            <div className="p-3 rounded-lg bg-gradient-primary shadow-glow">
              <Rocket className="h-8 w-8 text-primary-foreground" />
            </div>
            <span className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              SpaceOut
            </span>
          </div>
          <div className="w-24"></div> {/* Spacer for centering */}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>

          <TabsContent value="signin">
            <Card>
              <CardHeader>
                <CardTitle>Welcome Back</CardTitle>
                <CardDescription>Sign in to your SpaceOut account</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signin-email">Email</Label>
                    <Input
                      id="signin-email"
                      type="email"
                      placeholder="your@email.com"
                      value={signInForm.email}
                      onChange={(e) => setSignInForm({ ...signInForm, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signin-password">Password</Label>
                    <Input
                      id="signin-password"
                      type="password"
                      placeholder="��������"
                      value={signInForm.password}
                      onChange={(e) => setSignInForm({ ...signInForm, password: e.target.value })}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full bg-gradient-primary hover:shadow-glow" disabled={loading}>
                    {loading ? "Signing in..." : "Sign In"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="signup">
            <Card>
              <CardHeader>
                <CardTitle>Create Account</CardTitle>
                <CardDescription>Join SpaceOut today</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="signup-firstname">First Name</Label>
                      <Input
                        id="signup-firstname"
                        type="text"
                        placeholder="John"
                        value={signUpForm.firstName}
                        onChange={(e) => setSignUpForm({ ...signUpForm, firstName: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-lastname">Last Name</Label>
                      <Input
                        id="signup-lastname"
                        type="text"
                        placeholder="Doe"
                        value={signUpForm.lastName}
                        onChange={(e) => setSignUpForm({ ...signUpForm, lastName: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="your@email.com"
                      value={signUpForm.email}
                      onChange={(e) => setSignUpForm({ ...signUpForm, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <Input
                      id="signup-password"
                      type="password"
                      placeholder="��������"
                      value={signUpForm.password}
                      onChange={(e) => setSignUpForm({ ...signUpForm, password: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-confirm">Confirm Password</Label>
                    <Input
                      id="signup-confirm"
                      type="password"
                      placeholder="��������"
                      value={signUpForm.confirmPassword}
                      onChange={(e) => setSignUpForm({ ...signUpForm, confirmPassword: e.target.value })}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full bg-gradient-primary hover:shadow-glow" disabled={loading}>
                    {loading ? "Creating account..." : "Sign Up"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card className="mt-4 bg-muted/50">
          <CardHeader>
            <CardTitle className="text-sm">Test Accounts</CardTitle>
            <CardDescription className="text-xs">Click to auto-fill credentials</CardDescription>
          </CardHeader>
          <CardContent className="text-xs space-y-3">
            <div className="flex items-start gap-2 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded-md mb-2">
              <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div className="text-yellow-700 dark:text-yellow-400 text-[11px]">
                <strong>Note:</strong> For admin/seller accounts, run <code className="bg-muted px-1 rounded text-[10px]">npm run seed:accounts</code>. Client account can be created below.
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full text-left justify-start h-auto py-2"
              onClick={() => {
                setActiveTab("signin");
                setSignInForm({ email: "admin@spaceout.com", password: "admin123" });
              }}
            >
              <div className="flex flex-col items-start">
                <strong>Admin:</strong>
                <span className="text-muted-foreground">admin@spaceout.com / admin123</span>
              </div>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full text-left justify-start h-auto py-2"
              onClick={() => {
                setActiveTab("signin");
                setSignInForm({ email: "seller@spaceout.com", password: "seller123" });
              }}
            >
              <div className="flex flex-col items-start">
                <strong>Seller:</strong>
                <span className="text-muted-foreground">seller@spaceout.com / seller123</span>
              </div>
            </Button>
            <div className="space-y-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full text-left justify-start h-auto py-2"
                onClick={() => {
                  setActiveTab("signin");
                  setSignInForm({ email: "client@spaceout.com", password: "client123" });
                }}
              >
                <div className="flex flex-col items-start">
                  <strong>Client:</strong>
                  <span className="text-muted-foreground">client@spaceout.com / client123</span>
                </div>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full text-xs"
                onClick={() => handleCreateTestAccount("client@spaceout.com", "client123", "Client", "User")}
                disabled={loading}
              >
                {loading ? "Creating..." : "Create Client Account"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


