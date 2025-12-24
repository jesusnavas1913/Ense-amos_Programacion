import { createClient } from '@supabase/supabase-js';

// NOTA: Configura estas variables en tu archivo .env (local) o en el panel de Vercel (producción)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Diagnóstico de inicialización
console.log(`[Supabase] Inicializando cliente... URL definida: ${!!supabaseUrl}, Key definida: ${!!supabaseKey}`);

if (!supabaseUrl || !supabaseKey) {
  console.warn('⚠️ Advertencia: Credenciales de Supabase no encontradas. Asegúrate de configurar las variables de entorno VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en Vercel.');
}

// Opciones adicionales para mejorar compatibilidad y evitar errores 406
export const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        persistSession: true,
        autoRefreshToken: true,
    },
    global: {
        headers: {
            'x-application-name': 'codemaster-ai'
        }
    }
});

export const checkSupabaseConnection = async () => {
    try {
        console.log("[Supabase] Verificando conexión...");
        const { data, error } = await supabase.from('users').select('count', { count: 'exact', head: true });
        
        if (error) {
            console.error("[Supabase] Error de conexión:", error);
            // Si es 406, suele ser headers o formato. Si es 401/403, es auth.
            return false;
        }
        
        console.log("[Supabase] Conexión exitosa.");
        return true;
    } catch (e) {
        console.error("[Supabase] Excepción al conectar:", e);
        return false;
    }
};
