import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export interface AuditEntry {
  actorUserId: string;
  action: string;
  entityType: string;
  entityId: string;
  diff?: Record<string, unknown>;
}

export async function recordAdminAudit(entry: AuditEntry): Promise<void> {
  const admin = createAdminSupabaseClient();
  const { error } = await admin.from("admin_audit_logs").insert({
    actor_user_id: entry.actorUserId,
    action: entry.action,
    entity_type: entry.entityType,
    entity_id: entry.entityId,
    diff: entry.diff ?? {},
  });
  if (error) {
    console.error("Failed to record admin audit log:", error.message);
  }
}
