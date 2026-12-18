CREATE SCHEMA IF NOT EXISTS private;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

CREATE OR REPLACE FUNCTION private.role_held(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$ SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role); $$;
REVOKE ALL ON FUNCTION private.role_held(uuid, public.app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.role_held(uuid, public.app_role) TO authenticated, service_role;

-- Runs as the caller: a signed-in learner calling it directly (or through a row policy) only learns about their own account,
-- while protected server routines and the service key can still check any account.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $$
  SELECT CASE
    WHEN current_user IN ('authenticated', 'anon') AND _user_id IS DISTINCT FROM (SELECT auth.uid()) THEN false
    ELSE private.role_held(_user_id, _role)
  END;
$$;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- Lilas purchase requests are created only by the server, which derives the Lilas count from the paid amount.
DROP POLICY IF EXISTS "Student creates own pending Lilas purchase" ON public.lilas_purchase_requests;
REVOKE INSERT ON public.lilas_purchase_requests FROM authenticated, anon;
GRANT ALL ON public.lilas_purchase_requests TO service_role;