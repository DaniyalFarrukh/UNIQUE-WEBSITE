import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type StaffRole = "owner" | "staff";

export interface StaffSession {
  userId: string;
  email: string;
  staffId: string;
  role: StaffRole;
  fullName: string;
}

/**
 * Verifies the current Supabase Auth user via getUser() (server-validated JWT)
 * and confirms active membership in `staff_users` (never trusts user_metadata).
 */
export async function getStaffSession(): Promise<StaffSession | null> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const { data: staff, error: staffError } = await supabase
    .from("staff_users")
    .select("id, role, full_name, email, is_active")
    .eq("auth_user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (staffError || !staff) return null;

  return {
    userId: user.id,
    email: staff.email,
    staffId: staff.id,
    role: staff.role as StaffRole,
    fullName: staff.full_name,
  };
}

export async function requireStaffSession(requiredRole?: StaffRole): Promise<StaffSession> {
  const session = await getStaffSession();
  if (!session) {
    redirect("/admin/login");
  }
  if (requiredRole === "owner" && session.role !== "owner") {
    redirect("/admin");
  }
  return session;
}
