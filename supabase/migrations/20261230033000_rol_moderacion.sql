-- Rol de moderación para la cuenta del dueño del proyecto (aprobado por el dueño, 29 dic. 2026).
-- Solo «moderator»: ver «Por revisar» y aprobar u ocultar en El Batey. Donde esa cuenta no existe, no hace nada.
insert into public.staff_roles (user_id, role)
select id, 'moderator' from public.profiles where id = 'ef3a79f2-aa27-49f8-b649-2941d0c44030'
on conflict do nothing;
