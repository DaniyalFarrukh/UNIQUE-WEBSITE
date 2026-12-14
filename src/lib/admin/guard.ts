import { NextResponse } from "next/server";
import { getStaffSession, type StaffRole, type StaffSession } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function requireAdminApi(
  requiredRole?: StaffRole
): Promise<
  | { ok: true; session: StaffSession; admin: ReturnType<typeof createAdminSupabaseClient> }
  | { ok: false; response: NextResponse }
> {
  const session = await getStaffSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  if (requiredRole === "owner" && session.role !== "owner") {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Owner role required for this action" },
        { status: 403 }
      ),
    };
  }
  return {
    ok: true,
    session,
    admin: createAdminSupabaseClient(),
  };
}
