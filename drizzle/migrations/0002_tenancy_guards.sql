-- A member or invitation may only use a system role or a custom role of the same organization.
CREATE FUNCTION enforce_role_organization_scope() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  role_org uuid;
BEGIN
  SELECT organization_id INTO role_org FROM roles WHERE id = NEW.role_id;
  IF role_org IS NOT NULL AND role_org <> NEW.organization_id THEN
    RAISE EXCEPTION 'role % does not belong to organization %', NEW.role_id, NEW.organization_id
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER organization_members_role_scope
  BEFORE INSERT OR UPDATE OF role_id, organization_id ON organization_members
  FOR EACH ROW EXECUTE FUNCTION enforce_role_organization_scope();
--> statement-breakpoint
CREATE TRIGGER invitations_role_scope
  BEFORE INSERT OR UPDATE OF role_id, organization_id ON invitations
  FOR EACH ROW EXECUTE FUNCTION enforce_role_organization_scope();
--> statement-breakpoint
-- Audit logs are append-only. Only foreign-key actions may change rows: organization deletion
-- (ON DELETE CASCADE) and user deletion (actor_user_id ON DELETE SET NULL).
CREATE FUNCTION prevent_audit_log_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' AND pg_trigger_depth() > 1 THEN
    RETURN OLD;
  END IF;
  IF TG_OP = 'UPDATE' AND pg_trigger_depth() > 1 THEN
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'audit_logs is append-only' USING ERRCODE = 'insufficient_privilege';
END;
$$;
--> statement-breakpoint
CREATE TRIGGER audit_logs_append_only
  BEFORE UPDATE OR DELETE ON audit_logs
  FOR EACH ROW EXECUTE FUNCTION prevent_audit_log_mutation();
--> statement-breakpoint
CREATE TRIGGER audit_logs_no_truncate
  BEFORE TRUNCATE ON audit_logs
  FOR EACH STATEMENT EXECUTE FUNCTION prevent_audit_log_mutation();
