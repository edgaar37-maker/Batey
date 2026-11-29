-- Una cita de ley va dentro de un comentario, nunca sola: el comentario que cita un pasaje
-- necesita texto propio de al menos 20 caracteres. NOT VALID: aplica a lo nuevo y no revisa
-- comentarios ya publicados.
alter table public.comments
  add constraint comments_quote_needs_text
  check (quote_path is null or char_length(btrim(body)) >= 20) not valid;
