-- =====================================================================
-- Borinquen · Documentos de una medida en Word
-- Muchos informes de comisión y entirillados solo se publican en Word
-- (SUTRA): measure_documents acepta .doc y .docx además de PDF.
-- =====================================================================

alter table public.measure_documents drop constraint measure_documents_storage_path_check;
alter table public.measure_documents add constraint measure_documents_storage_path_check
  check (storage_path ~ '^[a-z]+/[a-z0-9/._-]+\.(pdf|docx?)$');
comment on table public.measure_documents is
  'Documentos oficiales (PDF o Word) de cada medida. Copia en R2: <storage_path>; original en sources.url; sha256 del original.';
