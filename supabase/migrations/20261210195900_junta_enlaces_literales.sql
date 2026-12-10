-- Borinquen · Junta de Supervisión Fiscal: el enlace de cada archivo va tal como lo publica la Junta.
-- Dos de sus enlaces no empiezan con https:// («xhttps://drive.google.com/…», una errata de la Junta,
-- y «http://drive.google.com/…»); la copia se bajó igual (Google Drive por su id) y se guarda el enlace literal.
alter table public.oversight_files drop constraint oversight_files_original_url_check;
alter table public.oversight_files add constraint oversight_files_original_url_check check (original_url ~ '^[a-z]*https?://');
