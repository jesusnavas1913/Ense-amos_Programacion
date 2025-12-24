import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://qdmrddnasopxxqhrwnua.supabase.co';
const supabaseKey = 'sb_publishable_8Okv33I5VKnqZjiXsGyQZw_Wj8NqdX_';
const supabase = createClient(supabaseUrl, supabaseKey);

async function createAdmin() {
  console.log("Creando usuario admin...");
  
  // Hash de '1234' calculado con el mismo algoritmo del frontend
  const passwordHash = "1509442"; 

  const { data, error } = await supabase
    .from('users')
    .upsert([
      { 
        username: 'admin', 
        password: passwordHash, 
        role: 'admin',
        xp: 99999,
        streak: 999,
        current_module_id: null,
        current_step_index: 0
      }
    ], { onConflict: 'username' })
    .select();

  if (error) {
    console.error("Error creando admin:", error);
  } else {
    console.log("✅ Usuario Admin creado/actualizado con éxito!");
    console.log("Usuario: admin");
    console.log("Contraseña: 1234");
  }
}

createAdmin();
