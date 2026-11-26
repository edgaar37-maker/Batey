-- =====================================================================
-- Batey · Fase 1 · Cerrar funciones internas a la API pública
--
-- Avisos del Database Linter de Supabase (0011, 0028, 0029):
-- - audit_row, handle_new_user y audit_log_is_append_only son funciones
--   de disparadores: solo las usa la base de datos, nadie debe llamarlas
--   por /rest/v1/rpc. Los disparadores siguen funcionando sin este permiso.
-- - audit_log_is_append_only fija su search_path, como las demás.
--
-- Se mantienen a propósito:
-- - has_role: la usan las políticas de lectura de change_requests, que
--   también evalúa el público (anon); solo responde por la sesión propia.
-- - grant_role, revoke_role, review_change_request, delete_my_account:
--   las llaman usuarios con sesión y cada una verifica el rol por dentro.
-- =====================================================================

revoke execute on function public.audit_row()                from public, anon, authenticated;
revoke execute on function public.handle_new_user()          from public, anon, authenticated;
revoke execute on function public.audit_log_is_append_only() from public, anon, authenticated;

alter function public.audit_log_is_append_only() set search_path = '';
