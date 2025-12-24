import { createClient } from '@supabase/supabase-js';

// NOTA: Configura estas variables en tu archivo .env (local) o en el panel de Vercel (producción)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.warn('⚠️ Advertencia: Credenciales de Supabase no encontradas. Asegúrate de configurar las variables de entorno VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en Vercel.');
}

export const supabase = createClient(supabaseUrl, supabaseKey);

export const checkSupabaseConnection = async () => {
    try {
        const { data, error } = await supabase.from('users').select('id').limit(1).single();
        if (error && error.code !== 'PGRST116') throw error; // PGRST116 is no rows, which is fine
        return true;
    } catch (e) {
        console.error("Supabase connection check failed:", e);
        return false;
    }
};
