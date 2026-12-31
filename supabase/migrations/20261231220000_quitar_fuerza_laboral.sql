-- Borinquen · Se quita la «Cronología desde 1947» (pedido del dueño, 31 dic. 2026).
-- La serie «Fuerza laboral» solo se mostraba ahí. Sale de la base antes que su fuente (migración siguiente).
delete from public.economic_values where series_id = 'lf';
delete from public.economic_series where id = 'lf';
