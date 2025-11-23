const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export type UserRole = "admin" | "seller" | "client";

export interface UserProfile {
  id: string;
  _id?: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  avatarUrl?: string | null;
  avatar_url?: string | null;
  isBlocked?: boolean;
  is_blocked?: boolean;
  roles: UserRole[];
}

interface AuthResponse {
  user: UserProfile;
  token: string;
}

// Store token in localStorage
const getToken = () => localStorage.getItem('mongodb_token');
const setToken = (token: string) => localStorage.setItem('mongodb_token', token);
const removeToken = () => localStorage.removeItem('mongodb_token');

export async function signUp(
  email: string,
  password: string,
  firstName: string,
  lastName: string,
  role: UserRole = "client"
): Promise<{ data: AuthResponse | null; error: any }> {
  try {
    const response = await fetch(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, firstName, lastName, role }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({ error: 'Signup failed' }));
      return { data: null, error: { message: data.error || 'Signup failed' } };
    }

    const data = await response.json();
    setToken(data.token);
    return { data, error: null };
  } catch (error: any) {
    const errorMessage = error.message || 'Network error';
    if (errorMessage.includes('fetch') || errorMessage.includes('Failed to fetch')) {
      return { 
        data: null, 
        error: { 
          message: 'Cannot connect to server. Make sure the API server is running: npm run server' 
        } 
      };
    }
    return { data: null, error: { message: errorMessage } };
  }
}

export async function signIn(
  email: string,
  password: string
): Promise<{ data: AuthResponse | null; error: any }> {
  try {
    const response = await fetch(`${API_URL}/auth/signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({ error: 'Sign in failed' }));
      return { data: null, error: { message: data.error || 'Sign in failed' } };
    }

    const data = await response.json();
    setToken(data.token);
    return { data, error: null };
  } catch (error: any) {
    const errorMessage = error.message || 'Network error';
    if (errorMessage.includes('fetch') || errorMessage.includes('Failed to fetch')) {
      return { 
        data: null, 
        error: { 
          message: 'Cannot connect to server. Make sure the API server is running: npm run server' 
        } 
      };
    }
    return { data: null, error: { message: errorMessage } };
  }
}

export async function signOut(): Promise<{ error: any }> {
  removeToken();
  return { error: null };
}

export async function getCurrentUser(): Promise<UserProfile | null> {
  try {
    const token = getToken();
    if (!token) return null;
    // Diagnostic logging
    try {
      console.debug('[mongodb-auth] Calling', `${API_URL}/auth/me`);
    } catch (e) {}

    const response = await fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      console.warn('[mongodb-auth] /auth/me returned', response.status);
      removeToken();
      return null;
    }

    const user = await response.json();
    console.debug('[mongodb-auth] /auth/me user', user);
    return user;
  } catch (error) {
    console.error('[mongodb-auth] getCurrentUser error', error);
    removeToken();
    return null;
  }
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  // For now, just get current user
  // Can be extended to fetch other users if needed
  return getCurrentUser();
}

export async function checkUserRole(userId: string, role: UserRole): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.roles.includes(role) || false;
}

// Export token getter for API calls
export { getToken };

