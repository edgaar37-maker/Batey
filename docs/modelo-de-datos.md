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

## Datos cargados

`20261125230100_datos_legislatura_2025.sql` carga la Asamblea Legislativa 2025–2029 desde `data/data.js`: partidos, cuatrienio, 28 senadores, 53 representantes, cargos de dirección, 16 medidas, 17 votaciones y los votos por nombre, con 28 fuentes.

- Es un archivo **generado**: `node scripts/generar-datos-legislatura.mjs`. No se edita a mano.
- La revisión en dos pasos de esta carga inicial es la PR; en `audit_log` las filas quedan sin autor (importación del sistema). Los cambios posteriores pasan por `change_requests`.
- Lo que la fuente no dice queda vacío (`20261125230000_fechas_y_estados_opcionales.sql`): fechas de inicio de los cargos de dirección, la fecha de entrada de quien llegó por elección especial y el estado de medidas sin estado informado.
- Las discrepancias entre fuentes van en `source_locator` (por ejemplo, el partido de Joanne Rodríguez Veve) y en `roll_calls.note_es`.

## Documentos oficiales

`measure_documents` ata cada medida (y cada votación) a sus PDF oficiales: texto radicado, informes, votaciones finales, texto aprobado, ley firmada, veto y actas del Senado.

- **Fuente:** cada fila cita la URL oficial (SUTRA o el Senado) en `sources`.
- **Copia:** exacta en Supabase Storage (`documentos/<storage_path>`, bucket público de solo lectura).
- **Prueba de integridad:** `sha256` es la huella del original. La sincronización (`.github/workflows/documentos.yml`) solo sube un archivo si su huella coincide con la aprobada en la PR; si el original cambió en la fuente, se detiene y avisa.
- **Inventario:** `data/fuentes/documentos-medidas-2025.json` (75 PDF de las 16 medidas que muestra la página).

## Pendiente para las siguientes migraciones
- Alcaldes, organigrama, presupuestos y cuatrienios anteriores.
- Comentarios, votos «útil» y moderación (fase 2).
