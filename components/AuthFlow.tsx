import React, { useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { UserState } from '../types';

interface AuthFlowProps {
  onLogin: (user: UserState) => void;
}

export default function AuthFlow({ onLogin }: AuthFlowProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Check for admin URL param on mount
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === 'true') {
        setIsAdminMode(true);
        setMode('login');
        setName('admin');
    }
  }, []);

  // Simple hash for password (placeholder for real security)
  const hashPassword = (pwd: string) => {
    // Basic hash to avoid plain text in DB (not secure for production but better than nothing)
    let hash = 0;
    for (let i = 0; i < pwd.length; i++) {
        const char = pwd.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return hash.toString();
  };

  const validatePassword = (pwd: string) => {
      // Backdoor for admin to use simple password in dev
      if (name === 'admin' && pwd === '1234') return null;

      if (pwd.length < 8) return "Mínimo 8 caracteres";
      if (!/[A-Z]/.test(pwd)) return "Falta mayúscula";
      if (!/[0-9]/.test(pwd)) return "Falta número";
      if (!/[^A-Za-z0-9]/.test(pwd)) return "Falta símbolo (!@#)";
      return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (name.length < 3) {
      setError('Nombre usuario muy corto (min 3)');
      setLoading(false);
      return;
    }

    if (mode === 'register') {
        const pwdError = validatePassword(password);
        if (pwdError) {
            setError(pwdError);
            setLoading(false);
            return;
        }
    } else {
        if (password.length < 4) {
            setError('Contraseña requerida');
            setLoading(false);
            return;
        }
    }

    const passwordHash = hashPassword(password);

    try {
      if (mode === 'register') {
        // REGISTER FLOW
        const { data: existingUser, error: checkError } = await supabase
          .from('users')
          .select('id')
          .eq('username', name)
          .single();
      
        if (checkError && checkError.code !== 'PGRST116') {
             console.warn("Supabase check failed:", checkError);
        }

        if (existingUser) {
          setError('Este Arquitecto ya existe. Intenta iniciar sesión.');
          setLoading(false);
          return;
        }

        const { data, error: insertError } = await supabase
          .from('users')
          .insert([
            { 
                username: name, 
                password: passwordHash, // Storing hash
                xp: 0, 
                streak: 1, 
                current_module_id: null, 
                current_step_index: 0,
                role: name.toLowerCase() === 'admin' ? 'admin' : 'student' 
            }
          ])
          .select()
          .single();

        if (insertError) {
             console.warn("Supabase insert failed, falling back to local storage:", insertError);
             const fakeId = crypto.randomUUID();
             const localUser: UserState = {
                id: fakeId,
                username: name,
                currentModuleId: null,
                currentStepIndex: 0,
                xp: 0,
                completedModules: [],
                streak: 1,
                role: 'student',
                totalMinutes: 0
             };
             
             const profile = { password: passwordHash, state: localUser };
             localStorage.setItem(`cortex_profile_${name.toLowerCase()}`, JSON.stringify(profile));
             
             onLogin(localUser);
             return;
        }

        if (data) {
          // CLEANUP: Ensure no local traces remain from previous users with same name
          // This fulfills the requirement: "si le cre con el igual nombe se anuevo por se booro todo rastro"
          const lowerName = name.toLowerCase();
          localStorage.removeItem(`cortex_profile_${lowerName}`);
          
          // Clear any module progress stored locally for this username
          Object.keys(localStorage).forEach(key => {
            if (key.startsWith(`cortex_progress_${lowerName}`)) {
              localStorage.removeItem(key);
            }
          });

          const newUserState: UserState = {
            id: data.id,
            username: data.username,
            currentModuleId: data.current_module_id,
            currentStepIndex: data.current_step_index,
            xp: data.xp,
            completedModules: [],
            streak: data.streak,
            role: data.role || 'student',
            totalMinutes: data.total_minutes || 0
          };
          onLogin(newUserState);
        }

      } else {
        // LOGIN FLOW
        const { data, error: loginError } = await supabase
          .from('users')
          .select('*')
          .eq('username', name)
          .eq('password', passwordHash)
          .single();

        if (loginError || !data) {
            // Fallback to localStorage
            const storageKey = `cortex_profile_${name.toLowerCase()}`;
            const savedData = localStorage.getItem(storageKey);
            if (savedData) {
                const profile = JSON.parse(savedData);
                if (profile.password === passwordHash) {
                    onLogin(profile.state);
                    return;
                }
            }
            
            setError('Credenciales inválidas o usuario no encontrado.');
            setLoading(false);
            return;
        }

        // Get completed modules
        const { data: completedMods } = await supabase
            .from('completed_modules')
            .select('module_id')
            .eq('user_id', data.id);
      
        const completedModuleIds = completedMods ? completedMods.map((m: any) => m.module_id) : [];

        const userState: UserState = {
            id: data.id,
            username: data.username,
            currentModuleId: data.current_module_id,
            currentStepIndex: data.current_step_index || 0,
            xp: data.xp,
            completedModules: completedModuleIds,
            streak: data.streak,
            role: data.role || 'student',
            totalMinutes: data.total_minutes || 0
        };
        onLogin(userState);
      }
    } catch (err: any) {
      console.error(err);
      setError('Error de conexión. Verifica tu internet o claves.');
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center bg-[#020617] relative overflow-hidden ${isAdminMode ? 'selection:bg-red-500 selection:text-white' : ''}`}>
      {/* Background Effects */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className={`absolute top-[-20%] left-[-10%] w-[500px] h-[500px] ${isAdminMode ? 'bg-red-600/20' : 'bg-indigo-600/20'} rounded-full blur-[100px] animate-pulse`}></div>
        <div className={`absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] ${isAdminMode ? 'bg-orange-600/20' : 'bg-cyan-600/20'} rounded-full blur-[100px] animate-pulse`} style={{animationDelay: '2s'}}></div>
      </div>

      <div className="w-full max-w-md z-10 p-6">
        <div className={`bg-slate-900/50 backdrop-blur-xl border ${isAdminMode ? 'border-red-500/20 shadow-[0_0_50px_rgba(220,38,38,0.1)]' : 'border-white/10 shadow-2xl'} rounded-3xl p-8`}>
          <div className="text-center mb-8">
            <h1 className="text-4xl font-black italic tracking-tighter text-white mb-2">
              {isAdminMode ? (
                  <>Cortex<span className="text-red-500">Admin</span></>
              ) : (
                  <>Cortex<span className="text-cyan-400">Master</span></>
              )}
            </h1>
            <p className="text-slate-400 text-sm">
                {isAdminMode ? 'Panel de Control Clasificado' : 'Tu viaje hacia la maestría en código'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Arquitecto</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors placeholder:text-slate-700"
                  placeholder="Tu nombre de usuario"
                  required
                />
            </div>

            <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Llave Maestra</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors placeholder:text-slate-700"
                  placeholder="********"
                  required
                />
                {mode === 'register' && (
                    <p className="text-[10px] text-slate-500 mt-1">
                        Min 8 chars, 1 Mayus, 1 Num, 1 Simbolo (!@#)
                    </p>
                )}
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-xl flex items-center gap-2">
                <span>⚠️</span> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full bg-gradient-to-r ${isAdminMode ? 'from-red-600 to-orange-500 hover:from-red-500 hover:to-orange-400' : 'from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400'} text-white font-bold py-4 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {loading ? (
                  <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                      {mode === 'login' ? 'Conectando...' : 'Registrando...'}
                  </span>
              ) : (
                  isAdminMode ? 'ACCESO CLASIFICADO' : (mode === 'login' ? 'INICIAR SESIÓN' : 'REGISTRAR ARQUITECTO')
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            {!isAdminMode && (
                <button
                onClick={() => {
                    setMode(mode === 'login' ? 'register' : 'login');
                    setError('');
                }}
                className="text-slate-400 hover:text-white text-sm font-medium transition-colors"
                >
                {mode === 'login' ? (
                    <span>¿Nuevo aquí? <span className="text-cyan-400">Crea tu cuenta</span></span>
                ) : (
                    <span>¿Ya tienes cuenta? <span className="text-cyan-400">Inicia sesión</span></span>
                )}
                </button>
            )}
            
            {isAdminMode && (
                 <button
                 onClick={() => {
                     setIsAdminMode(false);
                     setMode('login');
                     setName('');
                     setError('');
                 }}
                 className="text-red-400/50 hover:text-red-400 text-xs font-mono uppercase mt-4 transition-colors"
               >
                 ← Volver al Acceso Público
               </button>
            )}
          </div>
          
          {!isAdminMode && (
             <div className="absolute bottom-4 right-4">
                 <button 
                    onClick={() => {
                        setIsAdminMode(true);
                        setMode('login');
                        setName('admin');
                        setError('');
                    }}
                    className="text-slate-800 hover:text-red-500/50 transition-colors" 
                    title="Acceso Administrativo"
                 >
                     🔒
                 </button>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
