---
description: Agregar o corregir un dato (votación, ley, escaño, presupuesto…) con su fuente
argument-hint: qué dato y, si se tiene, el enlace a la fuente
---
Dato pedido: $ARGUMENTS

1. Buscar la fuente primaria, en este orden de preferencia: documento oficial (actas del Senado, textos de ley de la OGP, CEE, Junta de Supervisión Fiscal) → prensa reconocida. Si no se encuentra una fuente verificable, **no agregar el dato** e informar qué falta.
2. Leer la fuente y extraer el dato exacto. Anotar la página o sección (`source_locator`) y cualquier inconsistencia de la fuente (por ejemplo, un total que no cuadra con la lista de nombres). Las inconsistencias se publican como nota visible.
3. Crear una rama `datos/descripcion-corta` desde `main` y aplicar el cambio:
   - mientras los datos vivan en `data/data.js`: editarlo con un script (parsear el JSON y reescribirlo), nunca a mano;
   - cuando existan las tablas en Supabase: como solicitud de cambio o migración de datos, según `docs/modelo-de-datos.md`.
4. Verificar que la página siga cargando sin errores y que el dato se vea donde corresponde.
5. Abrir la PR. En **Qué revisar**, incluir el enlace a la fuente y la cita exacta (menos de 15 palabras) o la página, para que la revisión sea rápida.
