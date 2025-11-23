import { supabase } from "@/integrations_supabase/client";
import type { User, Session } from "@supabase/supabase-js";

export type UserRole = "admin" | "seller" | "client";

export interface UserProfile {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  is_blocked: boolean;
  roles: UserRole[];
}

export async function signUp(email: string, password: string, firstName: string, lastName: string, role: UserRole = "client") {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/`,
      data: {
        first_name: firstName,
        last_name: lastName,
      },
    },
  });

  if (error) return { data: null, error };

  // Note: The trigger automatically assigns 'client' role to new users
  // For roles other than 'client', they must be assigned by an admin
  // This is a security feature to prevent privilege escalation
  if (data.user && role !== "client") {
    const { error: roleError } = await supabase.from("user_roles").insert({ 
      user_id: data.user.id, 
      role 
    });
    
    // If role assignment fails (due to RLS), user will still have 'client' role from trigger
    if (roleError) {
      console.warn("Could not assign custom role during signup. User will have 'client' role. Contact admin to change role.");
    }
  }

  return { data, error: null };
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  return { data, error };
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  return { error };
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const [profileResult, rolesResult] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).single(),
    supabase.from("user_roles").select("role").eq("user_id", userId),
  ]);

  if (profileResult.error || !profileResult.data) return null;

  const roles = (rolesResult.data || []).map((r) => r.role as UserRole);

  return {
    ...profileResult.data,
    roles,
  };
}

export async function checkUserRole(userId: string, role: UserRole): Promise<boolean> {
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", role)
    .single();

  return !!data;
}


