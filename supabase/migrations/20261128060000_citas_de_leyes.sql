-- =====================================================================
-- Borinquen · El Batey · Citas de leyes en los comentarios
--
-- Un comentario puede llevar una cita: un pasaje corto de un PDF oficial
-- (measure_documents). La cita guarda dónde está el pasaje (página y
-- recuadro) para que la página muestre la imagen recortada del PDF oficial
-- y abra la ley en ese punto. quote_text es el texto leído por OCR: es
-- aproximado y solo acompaña a la imagen (búsqueda y accesibilidad).
--
-- Límites contra inundar las conversaciones con leyes completas:
-- - una cita por comentario;
-- - hasta 300 caracteres de texto;
-- - el recuadro cabe en la página y no pasa de un 30 % de su alto.
-- Las medidas del recuadro van en diezmilésimas de la página (0–10000).
-- =====================================================================

alter table public.comments
  add column quote_path text references public.measure_documents (storage_path),
  add column quote_page smallint check (quote_page between 1 and 2000),
  add column quote_box  int[] check (
    cardinality(quote_box) = 4
    and quote_box[1] >= 0 and quote_box[2] >= 0
    and quote_box[3] > 0 and quote_box[4] > 0
    and quote_box[1] + quote_box[3] <= 10000
    and quote_box[2] + quote_box[4] <= 10000
    and quote_box[4] <= 3000),
  add column quote_text text check (char_length(btrim(quote_text)) between 1 and 300),
  add constraint comments_quote_complete check (
    num_nonnulls(quote_path, quote_page, quote_box, quote_text) in (0, 4));
create index on public.comments (quote_path) where quote_path is not null;
comment on column public.comments.quote_path is
  'Cita: ruta del PDF oficial (measure_documents.storage_path). Con quote_page, quote_box (x, y, ancho, alto en diezmilésimas de la página) y quote_text (OCR, aproximado, hasta 300 caracteres).';

grant insert (quote_path, quote_page, quote_box, quote_text) on public.comments to authenticated;

-- Borrar el comentario propio también quita la cita
create or replace function public.delete_my_comment(p_id bigint)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  update public.comments set status = 'deleted', body = '[eliminado]', source_url = null, source_tier = 0,
         quote_path = null, quote_page = null, quote_box = null, quote_text = null
   where id = p_id and author_id = auth.uid() and status <> 'deleted';
  if not found then raise exception 'Comentario % no existe o no es tuyo', p_id; end if;
end;
$$;
