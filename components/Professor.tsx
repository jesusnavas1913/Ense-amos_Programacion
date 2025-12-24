import React, { useEffect, useState } from 'react';

interface ProfessorProps {
  message: string;
  mood: 'neutral' | 'happy' | 'thinking' | 'waiting' | 'explaining' | 'warning';
  isSpeaking: boolean;
  onStopSpeaking: () => void;
  extraInfo?: { history?: string; tip?: string };
}

const Professor: React.FC<ProfessorProps> = ({ message, mood, isSpeaking, onStopSpeaking, extraInfo }) => {
  const [displayedMessage, setDisplayedMessage] = useState<string[]>([]);
  
  const processText = (text: string) => {
    return text.split(' ').map(word => {
        if (word.match(/<[^>]+>/) || word.includes('`')) 
            return `<span class="text-indigo-400 font-mono font-bold bg-indigo-500/10 px-1 rounded-md border border-indigo-500/20">${word.replace(/`/g, '')}</span>`;
        if (['Google', 'SEO', 'Viewport', 'UTF-8', 'Arquitecto', 'Estructura', 'HTML', 'Cortex'].some(k => word.includes(k))) 
            return `<span class="text-cyan-400 font-extrabold border-b-2 border-cyan-500/20">${word}</span>`;
        return word;
    }).join(' ');
  };

  useEffect(() => {
    setDisplayedMessage([]);
    const words = message.split(" ");
    let i = 0;
    
    const interval = setInterval(() => {
      if (i < words.length) {
        setDisplayedMessage(prev => [...prev, words[i]]);
        i++;
      } else {
        clearInterval(interval);
      }
    }, 25); 

    return () => clearInterval(interval);
  }, [message]);

  return (
    <div className="flex flex-col gap-5 w-full max-w-2xl mx-auto font-sans">
      {/* Avatar Section */}
      <div className="flex items-center gap-5 bg-slate-900/40 p-5 rounded-3xl border border-white/5 backdrop-blur-2xl shadow-2xl relative overflow-hidden group">
         <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
         
         <div className="relative w-20 h-20 flex-shrink-0 flex items-center justify-center">
            {/* Energy Rings */}
            <div className={`absolute w-16 h-16 rounded-full blur-xl transition-all duration-1000
                ${mood === 'happy' ? 'bg-cyan-500 opacity-60 scale-125' : ''}
                ${mood === 'thinking' ? 'bg-purple-500 opacity-60 animate-pulse' : ''}
                ${mood === 'neutral' || mood === 'explaining' ? 'bg-indigo-600 opacity-40' : ''}
                ${mood === 'waiting' ? 'bg-slate-600 opacity-20' : ''}
                ${mood === 'warning' ? 'bg-red-500 opacity-60 animate-pulse' : ''}
            `}></div>
            
            <div className="absolute inset-0 border-2 border-dashed border-indigo-500/20 rounded-full animate-[spin_10s_linear_infinite]"></div>
            <div className="absolute inset-2 border border-cyan-500/30 rounded-full animate-[spin_15s_linear_infinite_reverse]"></div>
            
            <div className="relative z-10 w-12 h-12 bg-slate-950 rounded-full flex items-center justify-center border border-white/10 shadow-inner">
                <span className="text-3xl filter drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">
                    {mood === 'happy' ? '⚡' : mood === 'thinking' ? '🧠' : mood === 'explaining' ? '👁️' : mood === 'warning' ? '⚠️' : '🔘'}
                </span>
            </div>
         </div>

         <div className="flex-grow">
             <div className="flex justify-between items-center mb-1">
                <h3 className="text-white font-black text-xl tracking-tighter uppercase italic flex items-center gap-2">
                    Cortex <span className="text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-lg text-xs not-italic">v3.0.1</span>
                </h3>
                {isSpeaking && (
                    <div className="flex gap-1 items-end h-5">
                        {[...Array(5)].map((_,i) => (
                            <div key={i} className="w-1.5 bg-cyan-400 animate-music-bar rounded-full shadow-[0_0_8px_cyan]" style={{animationDelay: `${i*0.1}s`}}></div>
                        ))}
                    </div>
                )}
             </div>
             <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.25em]">
                {mood === 'thinking' ? 'Escaneando código fuente...' : 'Sincronización de Conocimiento'}
             </p>
         </div>
      </div>

      {/* Message Balloon */}
      <div className={`
        bg-slate-900/60 p-7 rounded-[2.5rem] border border-white/10 shadow-2xl relative backdrop-blur-md min-h-[120px] transition-all
        ${mood === 'happy' ? 'border-cyan-500/30 ring-1 ring-cyan-500/10' : ''}
      `}>
         <div className="absolute -top-2 left-12 w-5 h-5 bg-slate-900/60 border-t border-l border-white/10 transform rotate-45"></div>

         <div className="text-slate-100 text-lg md:text-xl leading-relaxed font-semibold tracking-tight"
            dangerouslySetInnerHTML={{
                __html: processText(displayedMessage.join(" ")) + 
                (displayedMessage.length < message.split(" ").length ? '<span class="animate-pulse inline-block w-2 h-6 bg-cyan-500 ml-2 rounded-sm"></span>' : '')
            }} 
         />
      </div>

      {/* Extra Cards */}
      {(extraInfo?.tip) && !isSpeaking && mood !== 'thinking' && (
          <div className="animate-slide-up">
              <div className="bg-gradient-to-br from-cyan-500/10 to-indigo-500/5 border border-cyan-500/20 p-5 rounded-3xl flex gap-4 items-center group transition-all hover:border-cyan-500/40">
                  <div className="w-12 h-12 bg-slate-950 rounded-2xl flex items-center justify-center text-2xl shadow-xl group-hover:scale-110 transition-transform">💎</div>
                   <div>
                      <span className="text-[10px] text-cyan-400 font-black uppercase tracking-[0.2em] block mb-1">Nota del Mentor</span>
                      <p className="text-sm text-cyan-100/90 font-bold leading-snug">{extraInfo.tip}</p>
                  </div>
              </div>
          </div>
      )}

      <style>{`
        @keyframes music-bar {
            0%, 100% { height: 30%; opacity: 0.5; }
            50% { height: 100%; opacity: 1; }
        }
        .animate-music-bar { animation: music-bar 0.5s ease-in-out infinite; }
        .animate-slide-up { animation: slideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes slideUp { 
          from { opacity: 0; transform: translateY(30px); } 
          to { opacity: 1; transform: translateY(0); } 
        }
      `}</style>
    </div>
  );
};

export default Professor;