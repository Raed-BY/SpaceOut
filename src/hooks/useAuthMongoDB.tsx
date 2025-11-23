import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { getCurrentUser, UserProfile, signOut as mongodbSignOut } from "@/lib/mongodb-auth";

interface AuthContextType {
  user: { id: string; email: string } | null;
  session: { token: string } | null;
  profile: UserProfile | null;
  // MongoDB profile has different field names
  profileMongo?: {
    firstName?: string | null;
    lastName?: string | null;
    avatarUrl?: string | null;
  } | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  profile: null,
  loading: true,
  refreshProfile: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [session, setSession] = useState<{ token: string } | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = async () => {
    // Race the profile fetch against a timeout to avoid hanging the app
    const timeout = (ms: number) => new Promise<null>((res) => setTimeout(() => res(null), ms));
    const userProfile = await Promise.race([getCurrentUser(), timeout(5000)]);
    if (userProfile) {
      setProfile(userProfile);
      setUser({ id: userProfile.id, email: userProfile.email });
      setSession({ token: localStorage.getItem('mongodb_token') || '' });
      return userProfile;
    } else {
      setProfile(null);
      setUser(null);
      setSession(null);
      return null;
    }
  };

  useEffect(() => {
    // Check for existing session on mount
    const checkAuth = async () => {
      try {
        const timeout = (ms: number) => new Promise<null>((res) => setTimeout(() => res(null), ms));
        const userProfile = await Promise.race([getCurrentUser(), timeout(5000)]);
        if (userProfile) {
          setProfile(userProfile);
          setUser({ id: userProfile.id, email: userProfile.email });
          setSession({ token: localStorage.getItem('mongodb_token') || '' });
        }
      } catch (err) {
        console.error('[useAuthMongoDB] checkAuth error', err);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();

    // Poll for auth changes (simple approach - can be improved with WebSocket)
    const interval = setInterval(() => {
      const token = localStorage.getItem('mongodb_token');
      if (!token && (user || session)) {
        // Token was removed, clear auth
        setUser(null);
        setSession(null);
        setProfile(null);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <AuthContext.Provider value={{ user, session, profile, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

