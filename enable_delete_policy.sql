-- Permitir borrar registros de IA (necesario para cuando el admin elimina un usuario)
create policy "Enable delete for all"
on public.ai_logs for delete
using (true);
