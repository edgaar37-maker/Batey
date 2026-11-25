# Modelo de datos · Fase 1

Migración: `supabase/migrations/20261125200000_modelo_base.sql`
Pruebas: `npm install` y luego `npm run test:db` (Postgres local, sin tocar Supabase).

## Reglas que impone la base de datos

| Regla | Cómo se cumple |
|---|---|
| Todo dato tiene fuente | Cada tabla de datos tiene `source_id NOT NULL`; al aprobar una solicitud se le asigna la fuente citada. |
| Nadie escribe directo en los datos | Las tablas de datos no aceptan `insert/update/delete` de usuarios; solo la función `review_change_request` escribe. |
| Dos personas por cambio | Un editor propone (`change_requests`); un verificador distinto aprueba. La base de datos rechaza la autoaprobación. |
| Historial que no se borra | `audit_log` registra cada cambio (antes y después, autor y solicitud). Tiene bloqueos contra edición, borrado y vaciado. |
| Transparencia | Datos, fuentes, equipo (`staff_roles`), historial y solicitudes ya revisadas son de lectura pública. Las pendientes solo las ve el equipo. |
| Eliminar cuenta (Apple 5.1.1(v)) | `delete_my_account()` borra la cuenta; las solicitudes y el historial se conservan sin el vínculo a la persona. |

## Tablas

**Equipo y cuentas**
- `profiles`: nombre visible de cada cuenta (nada más).
- `staff_roles`: admin, editor, verifier, moderator, facilitator. Solo un admin asigna o retira roles.

**Fuentes**
- `sources`: catálogo único (oficial, prensa, cálculo, otra), con enlace, copia archivada y fecha de consulta. No se editan: una corrección crea una fuente nueva.

**Datos**
- `parties`, `terms`: partidos y cuatrienios.
- `people`: personas en cargos públicos (sin fotos ni datos personales).
- `memberships`, `leadership_roles`: escaños (Senado, Cámara, alcaldías) y cargos de dirección.
- `measures`, `measure_authors`: medidas legislativas y sus autores.
- `roll_calls`, `roll_call_votes`: votaciones y el voto de cada legislador, con notas sobre inconsistencias de la fuente.
- `org_entities`, `org_heads`, `org_budgets`: organigrama, jefes y presupuestos.

Cada fila de datos lleva además `source_locator` (página, sección o línea dentro de la fuente).

**Proceso**
- `change_requests`: propuestas de alta, cambio o baja, con motivo y fuente.
- `audit_log`: historial público e inmutable.

## Flujo de un cambio

1. La editora registra la fuente en `sources` (si no existe).
2. Propone el cambio en `change_requests` con el motivo y la fuente.
3. Un verificador distinto abre la fuente y llama `review_change_request(id, true|false, nota)`.
4. Si se aprueba, el dato se escribe con su fuente y el historial registra el cambio vinculado a la solicitud.

## Primer admin

El primer admin se crea una sola vez desde el editor SQL de Supabase, después de registrarse en la app:

```sql
insert into public.staff_roles (user_id, role)
select id, 'admin' from auth.users where email = 'CORREO_DEL_ADMIN';
```

A partir de ahí, los roles se asignan con `grant_role` desde una cuenta admin.

## Pendiente para las siguientes migraciones
- Importar los datos actuales de `data/data.js` como solicitudes aprobadas, con sus fuentes.
- Comentarios, votos «útil» y moderación (fase 2).
