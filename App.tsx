import React, { useState, useEffect, useRef } from 'react';
import { ModuleData, ModuleStatus, UserState, GeminiFeedback, LessonStep } from './types';
import { INITIAL_MODULES } from './data/curriculum';
import { validateCodeWithGemini } from './services/geminiService';
import { supabase } from './services/supabaseClient';
import Dashboard from './components/Dashboard';
import Professor from './components/Professor';
import IntroFlow from './components/IntroFlow';
import AuthFlow from './components/AuthFlow';
import Previewer from './components/Previewer';
import AdminDashboard from './components/AdminDashboard';

// --- COMPONENTS ---
const Header = ({ onBack, onLogout, title, xp, progress }: { onBack: () => void, onLogout: () => void, title?: string, xp?: number, progress?: number }) => (
  <div className="bg-dark/95 backdrop-blur-xl border-b border-white/5 px-4 h-16 flex items-center justify-between fixed top-0 w-full z-50 shadow-2xl">
    <div className="flex items-center gap-3">
        <button onClick={onBack} className="bg-white/5 hover:bg-white/10 text-gray-300 w-9 h-9 rounded-xl flex items-center justify-center border border-white/5 transition-all active:scale-95 group">
          <span className="text-sm">←</span>
        </button>
        <div className="flex flex-col">
            <span className="font-black text-white text-xs md:text-base tracking-tight leading-none italic uppercase">Cortex<span className="text-cyan-400">Master</span></span>
            {title && <span className="text-[9px] text-cyan-500/70 font-mono mt-1 uppercase tracking-widest truncate max-w-[100px] md:max-w-[150px]">{title}</span>}
        </div>
    </div>
    
    {progress !== undefined && (
      <div className="hidden lg:flex flex-col items-center w-1/4">
          <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-full transition-all duration-700" style={{ width: `${progress}%` }}></div>
          </div>
          <span className="text-[8px] text-gray-500 font-black uppercase mt-1 tracking-tighter">Sincronización: {Math.round(progress)}%</span>
      </div>
    )}

    <div className="flex items-center gap-2 md:gap-3">
        {xp !== undefined && (
            <div className="flex items-center gap-1.5 md:gap-2 bg-cyan-500/10 px-3 md:px-4 py-1.5 md:py-2 rounded-xl border border-cyan-500/20 shadow-[0_0_15px_rgba(34,211,238,0.1)]">
                <span className="text-cyan-400 text-xs animate-pulse">⚡</span>
                <span className="text-[10px] md:text-xs font-mono font-black text-cyan-100 uppercase">{xp} XP</span>
            </div>
        )}
        <button onClick={onLogout} title="Cerrar Sincronización" className="bg-red-500/10 hover:bg-red-500/20 text-red-400 w-9 h-9 rounded-xl flex items-center justify-center border border-red-500/20 transition-all active:scale-95">
           <span className="text-sm">🚪</span>
        </button>
    </div>
  </div>
);

const HierarchyMap = ({ steps, currentIdx }: { steps: LessonStep[], currentIdx: number }) => (
  <div className="bg-slate-900/40 p-4 rounded-2xl border border-white/5 mt-4">
    <h5 className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-3">Mapa de Jerarquía</h5>
    <div className="space-y-1">
      {steps.map((s, idx) => (
        <div key={s.id} className={`flex items-center gap-2 text-[10px] transition-all duration-500 ${idx <= currentIdx ? 'opacity-100 translate-x-1' : 'opacity-20 translate-x-0'}`}>
          <div className={`w-1.5 h-1.5 rounded-full ${idx < currentIdx ? 'bg-cyan-500 shadow-[0_0_5px_cyan]' : idx === currentIdx ? 'bg-indigo-500 animate-pulse' : 'bg-slate-700'}`}></div>
          <span className={`font-mono ${idx === currentIdx ? 'text-indigo-400 font-bold' : 'text-slate-400'}`}>{s.tag}</span>
        </div>
      ))}
    </div>
  </div>
);

export default function App() {
  const [userState, setUserState] = useState<UserState | null>(null);
  const [hasSeenIntro, setHasSeenIntro] = useState(false);
  const [modules, setModules] = useState<ModuleData[]>(INITIAL_MODULES);

  const [learningStep, setLearningStep] = useState<'intro' | 'practice' | 'verifying' | 'success'>('intro');
  const [currentCode, setCurrentCode] = useState('');
  const [viewMode, setViewMode] = useState<'editor' | 'preview' | 'class'>('editor');
  const [profMessage, setProfMessage] = useState('');
  const [profMood, setProfMood] = useState<'neutral' | 'happy' | 'thinking' | 'waiting' | 'explaining' | 'warning'>('neutral');
  const [feedback, setFeedback] = useState<GeminiFeedback | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [lastActiveModuleId, setLastActiveModuleId] = useState<number | null>(null);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [failureCount, setFailureCount] = useState(0); // Nuevo: Contador de intentos fallidos localmente
  const synth = useRef<SpeechSynthesis | null>(null);

  // Stop voice immediately
  const stopVoice = () => {
    if (synth.current) {
        synth.current.cancel();
        setIsSpeaking(false);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') synth.current = window.speechSynthesis;
    
    // Auto-login disabled temporarily to allow testing of Login/Register screens
    /*
    const activeSession = localStorage.getItem('cortex_active_session');
    if (activeSession) {
        const username = activeSession;
        const profile = localStorage.getItem(`cortex_profile_${username.toLowerCase()}`);
        if (profile) {
            const savedState = JSON.parse(profile).state;
            handleLogin(savedState);
            const savedCode = localStorage.getItem(`cortex_code_${username.toLowerCase()}`);
            if (savedCode) setCurrentCode(savedCode);
        }
    }
    */

    return () => stopVoice();
  }, []);

  // Sync with Supabase & LocalStorage
  useEffect(() => {
    if (userState && userState.username) {
        const username = userState.username.toLowerCase();
        
        // 1. LocalStorage Backup
        const profileStr = localStorage.getItem(`cortex_profile_${username}`);
        if (profileStr) {
            const profile = JSON.parse(profileStr);
            profile.state = userState;
            localStorage.setItem(`cortex_profile_${username}`, JSON.stringify(profile));
        }
        localStorage.setItem(`cortex_code_${username}`, currentCode);
        
        // 2. Supabase Sync (Debounced ideally, but simplistic here)
        if (userState.id) {
            const syncSupabase = async () => {
                const updates: any = {
                    xp: userState.xp,
                    streak: userState.streak,
                    last_seen_at: new Date().toISOString() // Update Last Seen
                };

                // Only update module position if we are inside a module (not null)
                // This prevents wiping progress when going back to dashboard
                if (userState.currentModuleId !== null) {
                    updates.current_module_id = userState.currentModuleId;
                    updates.current_step_index = userState.currentStepIndex;
                }

                const { error } = await supabase.from('users').update(updates).eq('id', userState.id);
                
                if (error) console.error("Error syncing to Supabase:", error);
            };
            syncSupabase();
        }

        setModules(prev => prev.map(m => ({ ...m, status: userState.completedModules.includes(m.id) ? ModuleStatus.COMPLETED : ModuleStatus.ACTIVE })));
    }
  }, [userState, currentCode]);
  
  // Time Tracking Effect
  useEffect(() => {
    if (!userState?.id || userState.role === 'admin') return;

    const timer = setInterval(async () => {
        try {
            // Increment total_minutes in DB every minute
            const { data, error } = await supabase.from('users').select('total_minutes').eq('id', userState.id).single();
            
            if (!error && data) {
                const newMinutes = (data.total_minutes || 0) + 1;
                await supabase.from('users').update({ total_minutes: newMinutes, last_seen_at: new Date().toISOString() }).eq('id', userState.id);
            }
        } catch (e) {
            console.error("Error tracking time:", e);
        }
    }, 60000); // Every 60 seconds

    return () => clearInterval(timer);
  }, [userState?.id]);

  const speakDynamic = (text: string) => {
    if (!synth.current) return;
    synth.current.cancel();
    setIsSpeaking(true);
    
    // Clean text for speech
    const cleanText = text.replace(/<[^>]+>/g, "").replace(/`/g, "");
    
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const voices = synth.current.getVoices();
    
    // Better voice selection logic
    const bestVoice = voices.find(v => 
        (v.name.includes('Google') && v.lang.includes('es')) || 
        (v.name.includes('Microsoft') && v.lang.includes('es')) ||
        v.lang.includes('es')
    );
    
    if (bestVoice) utterance.voice = bestVoice;
    utterance.rate = 1.0; // Normal speed
    utterance.pitch = 1.0; 

    utterance.onend = () => setIsSpeaking(false);
    synth.current.speak(utterance);
  };

  const handleLogin = (state: UserState) => {
    setUserState(state);
    localStorage.setItem('cortex_active_session', state.username!);
    
    // Restore last active module tracking
    if (state.currentModuleId) {
        setLastActiveModuleId(state.currentModuleId);
    }
  };

  const handleLogout = () => {
    stopVoice();
    localStorage.removeItem('cortex_active_session');
    setUserState(null);
    setHasSeenIntro(false);
    setLearningStep('intro');
  };

  const handleBackToDashboard = () => {
    stopVoice();
    if (userState?.currentModuleId) {
        setLastActiveModuleId(userState.currentModuleId);
    }
    // Save state is handled by useEffect
    setUserState(prev => ({...prev!, currentModuleId: null}));
  };

  const activeModule = userState?.currentModuleId ? modules.find(m => m.id === userState.currentModuleId) : null;
  const currentStep = activeModule?.steps[userState?.currentStepIndex || 0];

  const startModule = async (moduleId: number) => {
    const mod = modules.find(m => m.id === moduleId);
    if (!mod || !userState) return;
    
    // 1. Try to load saved progress for this specific module
    let targetStep = 0;
    let targetCode = ""; 

    // LocalStorage Check (Fastest)
    const storageKey = `cortex_progress_${userState.username}_mod_${moduleId}`;
    const localData = localStorage.getItem(storageKey);

    if (localData) {
        try {
            const parsed = JSON.parse(localData);
            targetStep = parsed.stepIndex || 0;
            targetCode = parsed.code || "";
        } catch (e) { console.error("Error parsing local save", e); }
    } else if (userState.id) {
        // Supabase Check (Async)
        const { data } = await supabase
            .from('module_states')
            .select('current_step_index, code_content')
            .eq('user_id', userState.id)
            .eq('module_id', moduleId)
            .single();
        
        if (data) {
            targetStep = data.current_step_index || 0;
            targetCode = data.code_content || "";
        }
    }

    // INTELLIGENT INHERITANCE: 
    // If code is empty (or user just started this module), try to inherit from PREVIOUS module.
    // This fixes the issue where visiting a module creates an empty save that blocks inheritance.
    const isCodeEmpty = !targetCode || targetCode.trim().length < 10;
    
    if (isCodeEmpty && moduleId > 1) {
        console.log("Code appears empty for Module", moduleId, "- Forcing inheritance from Module", moduleId - 1);
        const prevModuleId = moduleId - 1;
        
        // Try LocalStorage for Previous Module
        const prevKey = `cortex_progress_${userState.username}_mod_${prevModuleId}`;
        const prevData = localStorage.getItem(prevKey);
        
        if (prevData) {
            try {
                const prevParsed = JSON.parse(prevData);
                // Only inherit if previous module has meaningful code
                if (prevParsed.code && prevParsed.code.length > 10) {
                    targetCode = prevParsed.code;
                }
            } catch (e) { console.error("Error inheritance local", e); }
        } 
        
        // If still no local inheritance, try Supabase
        if ((!targetCode || targetCode.length < 10) && userState.id) {
             const { data: prevRemote } = await supabase
                .from('module_states')
                .select('code_content')
                .eq('user_id', userState.id)
                .eq('module_id', prevModuleId)
                .single();
            if (prevRemote && prevRemote.code_content && prevRemote.code_content.length > 10) {
                targetCode = prevRemote.code_content;
            }
        }
    }

    // If still no code (Module 1 or no history), maybe use a template? For now empty is fine.
    
    setCurrentCode(targetCode); // Set code FIRST to avoid saving old code to new module
    setUserState(prev => ({ ...prev!, currentModuleId: moduleId, currentStepIndex: targetStep }));
    
    if (targetStep > 0) {
        // Resume directly to the specific lesson
        setLearningStep('practice');
        setViewMode('editor');
        setProfMood('neutral');
        const step = mod.steps[targetStep];
        if (step) setProfMessage(step.instruction);
    } else {
        // Start from the beginning (Intro)
        setLearningStep('intro');
        setViewMode('class');
        setProfMood('explaining');
        setProfMessage(mod.theory.text);
        speakDynamic(mod.theory.text);
    }
    
    // Reset Failure Count when changing modules
    setFailureCount(0);
  };
  
  // Persist Progress (Debounced)
  useEffect(() => {
    if (!userState?.username || userState.currentModuleId === null) return;
    
    setSaveStatus('saving');

    const moduleId = userState.currentModuleId;
    const stepIndex = userState.currentStepIndex;
    const codeToSave = currentCode;

    // 1. Save to LocalStorage immediately
    const storageKey = `cortex_progress_${userState.username}_mod_${moduleId}`;
    localStorage.setItem(storageKey, JSON.stringify({
        stepIndex,
        code: codeToSave,
        timestamp: Date.now()
    }));

    // 2. Save to Supabase (Debounced)
    const timer = setTimeout(async () => {
        if (userState.id) {
             const { error } = await supabase.from('module_states').upsert({
                 user_id: userState.id,
                 module_id: moduleId,
                 current_step_index: stepIndex,
                 code_content: codeToSave
             }, { onConflict: 'user_id, module_id' });
             
             if (error) console.error("Error saving module state:", error);
        }
        setSaveStatus('saved');
    }, 1500);

    return () => clearTimeout(timer);
  }, [currentCode, userState?.currentStepIndex, userState?.currentModuleId]);
  
  // ... rest of the code ...


  const startPractice = () => {
    if (!activeModule) return;
    const step = activeModule.steps[0];
    setLearningStep('practice');
    setViewMode('editor');
    setProfMood('explaining');
    const introMsg = `Iniciamos construcción real. ${step.title}: ${step.explanation}`;
    setProfMessage(introMsg);
    speakDynamic(introMsg);
  };

  const handleCheckCode = async () => {
    if (!activeModule || !userState) return;
    setLearningStep('verifying');
    setProfMood('thinking');

    const step = activeModule.steps[userState.currentStepIndex];
    
    // 1. LOCAL VALIDATION (Primera pasada - ahorra tokens de IA)
    if (step.validationPatterns && step.validationPatterns.length > 0) {
        const missingPatterns = step.validationPatterns.filter(pattern => 
            !currentCode.toLowerCase().includes(pattern.toLowerCase())
        );

        if (missingPatterns.length > 0) {
            // FALLO LOCAL DETECTADO
            const newFailureCount = failureCount + 1;
            setFailureCount(newFailureCount);

            // Si el usuario ha fallado 5 veces o más, LLAMAMOS A GEMINI para que explique
            if (newFailureCount >= 5) {
                console.log("Usuario atascado (5 fallos). Activando Gemini para rescate...");
                // No retornamos aquí, dejamos que fluya hacia el bloque de Gemini (try/catch abajo)
                // Pero antes, reseteamos el contador para que la próxima vez vuelva a intentar localmente primero
                setFailureCount(0); 
            } else {
                // FALLO LOCAL NORMAL (Menos de 5 intentos): Ahorramos tokens
                setFeedback({
                    correct: false,
                    message: `Te falta incluir algo importante: "${missingPatterns[0]}". Revisa el ejemplo.`,
                    tips: [`Intento ${newFailureCount}/5 antes de llamar a la IA`, "Verifica la sintaxis exacta", "Asegúrate de cerrar las etiquetas"]
                });
                setProfMood('warning');
                setLearningStep('practice');
                speakDynamic(`Atención: Te falta el elemento ${missingPatterns[0]}. Intento ${newFailureCount} de 5.`);
                return; // DETENER AQUÍ (No llamar a Gemini)
            }
        } else {
            // ÉXITO LOCAL: Código correcto
            setFailureCount(0); // Resetear contador de fallos
            
            // Si pasa los patrones, asumimos éxito local (para ahorrar)
            setFeedback({
                correct: true,
                message: "¡Excelente! Estructura detectada correctamente. Has seguido el plano a la perfección.",
                tips: ["Código limpio y funcional", "Validación local exitosa"]
            });
            
            speakDynamic("¡Código validado! Estructura perfecta. Continuemos.");
            setProfMood('happy');
            
            // Guardar progreso y XP
            if (userState.id) {
                const newXp = userState.xp + (step.xpReward || 10);
                setUserState(prev => ({ ...prev!, xp: newXp }));
                
                supabase.from('users').update({ xp: newXp }).eq('id', userState.id).then(({ error }) => {
                    if (error) console.error("Error updating XP:", error);
                });
            }

            setLearningStep('success');
            return; // Salir - no necesitamos Gemini
        }
    }

    // 2. AI VALIDATION (Gemini) - Solo si no hay patrones definidos (raro) O si falló 5 veces localmente
    try {
        const feedback = await validateCodeWithGemini(
          step.instruction,
          currentCode,
          {
            moduleTitle: activeModule.title,
            theoryText: activeModule.theory.text
          }
        );

        // Save AI Token Usage Log
        if (feedback.tokenUsage) {
            // Log locally just in case
            console.log("Gemini Token Usage:", feedback.tokenUsage);

            // Save to Supabase if connected
            if (userState.id) {
                supabase.from('ai_logs').insert({
                    user_id: userState.id,
                    username: userState.username,
                    module_id: activeModule.id,
                    prompt_tokens: feedback.tokenUsage.prompt,
                    response_tokens: feedback.tokenUsage.response,
                    total_tokens: feedback.tokenUsage.total,
                    created_at: new Date().toISOString()
                }).then(({ error }) => {
                    if (error) console.error("Error logging AI usage:", error);
                });
            }
        }

        setFeedback(feedback);
        
        if (feedback.correct) {
          // GEMINI CORRIGIÓ: El usuario aprendió y ahora el código está bien
          setProfMood('happy');
          setLearningStep('success');
          
          // Actualizar XP
          const newXp = userState.xp + step.xpReward;
          setUserState(prev => ({ ...prev!, xp: newXp }));
          
          if (userState.id) {
              supabase.from('users').update({ xp: newXp }).eq('id', userState.id).then();
          }
          
          speakDynamic("¡Excelente trabajo! Estructura sólida.");
          
          // 3. GUARDAR EL CÓDIGO CORREGIDO para próximas validaciones
          const moduleId = userState.currentModuleId!;
          const storageKey = `cortex_progress_${userState.username}_mod_${moduleId}`;
          localStorage.setItem(storageKey, JSON.stringify({
              stepIndex: userState.currentStepIndex,
              code: currentCode, // Guardar el código corregido
              timestamp: Date.now()
          }));
          
          if (userState.id) {
              supabase.from('module_states').upsert({
                  user_id: userState.id,
                  module_id: moduleId,
                  current_step_index: userState.currentStepIndex,
                  code_content: currentCode // Guardar en Supabase también
              }, { onConflict: 'user_id, module_id' }).then();
          }
          
        } else {
          // AÚN TIENE ERRORES: Seguir en modo práctica
          setProfMood('warning');
          setLearningStep('practice');
          speakDynamic(feedback.message);
        }
    } catch (error) {
        console.error("Error calling Gemini:", error);
        setFeedback({
            correct: false,
            message: "Hubo un error de conexión con la IA. Inténtalo de nuevo.",
            tips: ["Verifica tu internet", "Espera unos segundos"]
        });
        setLearningStep('practice');
        setProfMood('neutral');
    }
  };

  if (!userState) return <AuthFlow onLogin={handleLogin} />;

  if (userState.role === 'admin' || userState.username?.toLowerCase() === 'admin') {
      return <AdminDashboard onLogout={handleLogout} />;
  }

  // INTRO LOGIC: Only show IntroFlow if it's a NEW user (0 completed modules) AND they haven't seen it yet
  const isNewUser = userState.completedModules.length === 0 && userState.currentModuleId === null;
  if (isNewUser && !hasSeenIntro) return <IntroFlow onComplete={() => setHasSeenIntro(true)} />;

  if (!userState.currentModuleId || !activeModule) {
    return (
        <div className="min-h-screen bg-dark overflow-y-auto custom-scrollbar">
             <Header onBack={() => {}} onLogout={handleLogout} xp={userState.xp} />
             <div className="pt-20 pb-20">
                <Dashboard modules={modules} onSelectModule={startModule} userXp={userState.xp} />
             </div>
        </div>
    );
  }

  const progress = (userState.currentStepIndex / activeModule.steps.length) * 100;

  return (
    <div className="flex flex-col h-screen w-full bg-[#020617] text-white overflow-hidden fixed inset-0">
      <Header 
        onBack={handleBackToDashboard} 
        onLogout={handleLogout}
        title={currentStep?.title || activeModule.title} 
        xp={userState.xp}
        progress={progress}
      />
      
      <main className="flex-grow pt-16 flex flex-col md:flex-row h-full overflow-hidden relative">
        {/* SIDEBAR */}
        <div className={`
          md:flex w-full md:w-[440px] bg-slate-900/60 border-r border-white/5 flex-col p-6 overflow-y-auto custom-scrollbar shadow-2xl z-20 backdrop-blur-xl transition-all duration-300
          ${viewMode === 'class' ? 'flex h-full' : 'hidden'}
        `}>
             <Professor 
                message={learningStep === 'intro' ? activeModule.theory.text : profMessage} 
                mood={profMood} 
                isSpeaking={isSpeaking} 
                onStopSpeaking={() => setIsSpeaking(false)} 
                extraInfo={learningStep === 'intro' ? { tip: activeModule.theory.proTip } : undefined}
             />
             
             {learningStep !== 'intro' && currentStep && (
               <div className="mt-6 flex flex-col gap-6 animate-slide-up">
                  <HierarchyMap steps={activeModule.steps} currentIdx={userState.currentStepIndex} />
                  <div className="bg-editor border border-indigo-500/20 rounded-2xl overflow-hidden shadow-inner">
                      <div className="bg-indigo-500/10 px-4 py-2 border-b border-indigo-500/10 flex justify-between items-center">
                          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Ejemplo</span>
                      </div>
                      <pre className="p-4 text-xs font-mono text-cyan-200/80 overflow-x-auto bg-[#0b1121]">{currentStep.exampleSnippet}</pre>
                  </div>
                  <div className="bg-cyan-500/10 border border-cyan-500/20 p-5 rounded-2xl">
                      <h4 className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.2em] mb-2">Instrucción</h4>
                      <p className="text-white text-sm font-bold leading-relaxed">{currentStep.instruction}</p>
                  </div>
                  <button 
                    onClick={() => setViewMode('editor')}
                    className="md:hidden bg-indigo-600 text-white font-black py-4 rounded-xl uppercase text-xs tracking-widest mt-4"
                  >
                    Volver al Editor →
                  </button>
               </div>
             )}

             {learningStep === 'intro' && (
               <button onClick={startPractice} className="mt-8 bg-indigo-600 text-white font-black p-5 rounded-2xl hover:bg-indigo-500 transition-all shadow-xl uppercase tracking-tighter hover:scale-105 active:scale-95 group">
                 Iniciar Construcción <span className="group-hover:translate-x-1 inline-block transition-transform">🚀</span>
               </button>
             )}
        </div>
        
        {/* EDITOR AREA */}
        <div className={`flex-grow flex flex-col h-full bg-[#080d1a] ${viewMode === 'class' ? 'hidden md:flex' : 'flex'}`}>
           <div className="bg-[#0f172a] px-3 md:px-5 py-3 border-b border-white/5 flex justify-between items-center shadow-md">
                <div className="flex bg-slate-950 p-1 rounded-xl border border-white/5 shrink-0">
                    <button 
                      onClick={() => setViewMode('class')}
                      className={`md:hidden px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${viewMode === 'class' ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}
                    >Clase</button>
                    <button 
                      onClick={() => setViewMode('editor')}
                      className={`px-3 py-1.5 rounded-lg text-[9px] md:text-[10px] font-black uppercase transition-all ${viewMode === 'editor' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                    >Editor</button>
                    <button 
                      onClick={() => setViewMode('preview')}
                      className={`px-3 py-1.5 rounded-lg text-[9px] md:text-[10px] font-black uppercase transition-all ${viewMode === 'preview' ? 'bg-cyan-500 text-dark' : 'text-slate-500 hover:text-slate-300'}`}
                    >Vista Previa (Real)</button>
                </div>
                <div className="flex items-center gap-3">
                    <div className="text-[10px] text-slate-500 font-mono hidden sm:block">index.html</div>
                    <div className={`text-[10px] font-mono flex items-center gap-1.5 transition-colors ${saveStatus === 'saved' ? 'text-green-500/50' : 'text-yellow-500/80'}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${saveStatus === 'saved' ? 'bg-green-500/50' : 'bg-yellow-500 animate-pulse'}`}></div>
                        {saveStatus === 'saved' ? 'Guardado' : 'Guardando...'}
                    </div>
                </div>
            </div>

            <div className="relative flex-grow overflow-hidden">
                {viewMode === 'editor' ? (
                  <>
                    <div className="absolute left-0 top-0 bottom-0 w-10 md:w-12 bg-slate-900/30 border-r border-white/5 flex flex-col items-center pt-6 text-slate-700 font-mono text-[10px] md:text-[11px]">
                        {[...Array(50)].map((_, i) => <div key={i} className="h-6 leading-6">{i + 1}</div>)}
                    </div>
                    <textarea
                        value={currentCode}
                        onChange={(e) => setCurrentCode(e.target.value)}
                        className="w-full h-full bg-transparent text-indigo-50 font-mono text-xs md:text-sm p-4 md:p-6 pl-12 md:pl-16 resize-none focus:outline-none leading-relaxed"
                        spellCheck={false}
                        autoFocus
                        placeholder="Escribe aquí tu arquitectura real..."
                    />
                  </>
                ) : (
                  <Previewer code={currentCode} />
                )}
                
                {feedback && (
                  <div className={`absolute bottom-6 left-12 md:left-16 right-4 md:right-6 p-4 md:p-6 rounded-2xl md:rounded-3xl backdrop-blur-2xl shadow-2xl animate-shake border z-50 ${feedback.correct ? 'bg-cyan-950/90 border-cyan-500/50' : 'bg-red-950/90 border-red-500/50'}`}>
                     <button onClick={() => setFeedback(null)} className="absolute top-3 right-3 text-white/40 hover:text-white">✕</button>
                     <div className="flex items-start gap-3 md:gap-4">
                        <span className="text-2xl md:text-3xl">{feedback.correct ? '✅' : '🏗️'}</span>
                        <div className="flex-grow">
                            <p className="text-xs md:text-sm font-black mb-2">{feedback.message}</p>
                            <div className="space-y-1">
                                {feedback.tips.map((t, idx) => (
                                    <p key={idx} className="text-[10px] md:text-[11px] font-medium flex items-center gap-2">
                                        <span className={`w-1 h-1 rounded-full ${feedback.correct ? 'bg-cyan-500' : 'bg-red-500'}`}></span> {t}
                                    </p>
                                ))}
                            </div>
                        </div>
                     </div>
                  </div>
                )}
            </div>

            <div className="p-4 md:p-8 bg-slate-900/80 border-t border-white/5 flex gap-4">
                {learningStep === 'success' ? (
                   <button onClick={() => {
                     const nextIdx = userState.currentStepIndex + 1;
                     if (nextIdx < activeModule.steps.length) {
                       setUserState(prev => ({ ...prev!, currentStepIndex: nextIdx }));
                       setLearningStep('practice');
                       setFeedback(null);
                       setViewMode('class');
                     } else {
                       const completedId = activeModule.id;
                       if (userState.id) {
                           supabase.from('completed_modules').insert({ user_id: userState.id, module_id: completedId }).then(({ error }) => {
                               if (error && error.code !== '23505') console.error("Error saving module completion:", error);
                           });
                       }
                       setUserState(prev => ({
                         ...prev!,
                         currentModuleId: null,
                         completedModules: prev!.completedModules.includes(completedId) ? prev!.completedModules : [...prev!.completedModules, completedId]
                       }));
                     }
                   }} className="flex-grow bg-cyan-500 text-dark font-black py-4 md:py-5 rounded-xl md:rounded-2xl shadow-2xl transition-all uppercase tracking-widest text-sm md:text-lg hover:bg-cyan-400">
                      Arquitectura Sincronizada →
                   </button>
                ) : (
                   <button 
                    onClick={handleCheckCode} 
                    disabled={learningStep === 'verifying' || currentCode.trim() === ''}
                    className="flex-grow bg-indigo-600 hover:bg-indigo-500 disabled:opacity-20 text-white font-black py-4 md:py-5 rounded-xl md:rounded-2xl shadow-xl transition-all uppercase tracking-widest text-sm md:text-lg flex items-center justify-center gap-2 md:gap-3 active:scale-[0.98]"
                   >
                      {learningStep === 'verifying' ? 'Analizando...' : 'Validar Estructura Real ⚡'}
                   </button>
                )}
            </div>
        </div>
      </main>
    </div>
  );
}
