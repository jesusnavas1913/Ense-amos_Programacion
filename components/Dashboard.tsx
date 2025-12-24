import React from 'react';
import { ModuleData, ModuleStatus } from '../types';

interface DashboardProps {
  modules: ModuleData[];
  onSelectModule: (id: number) => void;
  userXp: number;
}

const Dashboard: React.FC<DashboardProps> = ({ modules, onSelectModule, userXp }) => {
  return (
    <div className="flex flex-col px-6 py-10 md:px-16 md:py-16 max-w-7xl mx-auto w-full pb-32 relative">
      <header className="mb-14 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 border-b border-white/5 pb-12">
        <div>
          <h1 className="text-5xl md:text-6xl font-black text-white tracking-tighter uppercase italic leading-none">
            Cortex <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Academy</span>
          </h1>
          <p className="text-slate-500 mt-4 text-lg font-medium max-w-xl leading-relaxed">
            Domina la arquitectura web moderna. Sincroniza cada módulo para convertirte en un desarrollador de élite.
          </p>
        </div>
        
        <div className="bg-slate-900/60 
        blur-3xl px-10 py-6 rounded-[2.5rem] border border-white/10 shadow-2xl flex items-center gap-6 transition-all hover:scale-105 hover:border-cyan-500/30 group">
          <div className="w-14 h-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-3xl group-hover:rotate-12 transition-transform">⚡</div>
          <div>
            <span className="block text-[11px] text-cyan-500 uppercase font-black tracking-[0.3em] mb-1">Nivel de Energía</span>
            <span className="text-3xl font-black text-white tabular-nums tracking-tighter">
              {userXp.toLocaleString()} <span className="text-indigo-400 text-base ml-1">XP</span>
            </span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {modules.map((mod) => {
          const isLocked = mod.status === ModuleStatus.LOCKED;
          const isCompleted = mod.status === ModuleStatus.COMPLETED;
          const isActive = mod.status === ModuleStatus.ACTIVE;

          return (
            <button
              key={mod.id}
              onClick={() => !isLocked && onSelectModule(mod.id)}
              disabled={isLocked}
              className={`
                relative group text-left p-10 rounded-[3rem] border-2 transition-all duration-700 h-[22rem] flex flex-col overflow-hidden
                ${isLocked 
                  ? 'bg-slate-900/10 border-white/5 opacity-50 cursor-not-allowed grayscale' 
                  : 'bg-slate-900/40 border-indigo-500/10 hover:border-indigo-500/50 hover:shadow-[0_40px_80px_rgba(0,0,0,0.4)] hover:-translate-y-3'
                }
                ${isCompleted ? 'border-cyan-500/30 bg-cyan-500/[0.03]' : ''}
                ${isActive && !isCompleted ? 'ring-2 ring-indigo-500/20' : ''}
              `}
            >
              {/* Card Decoration */}
              <div className={`absolute -top-10 -left-10 w-40 h-40 rounded-full blur-[80px] opacity-10 transition-all duration-700 group-hover:scale-150 ${isCompleted ? 'bg-cyan-400' : 'bg-indigo-400'}`}></div>

              <div className="flex justify-between items-start relative z-10 mb-6">
                 <div className="w-16 h-16 bg-slate-950 rounded-2xl flex items-center justify-center text-4xl shadow-2xl group-hover:scale-110 group-hover:rotate-12 transition-all duration-500">
                    {mod.theory.visualIcon}
                 </div>
                 <div className="flex items-center gap-2">
                    {isLocked && <span className="bg-slate-800/80 text-white/40 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/5">Bloqueado</span>}
                    {isCompleted && <span className="bg-cyan-500 text-dark px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-[0_0_15px_rgba(34,211,238,0.3)]">✓ Sincronizado</span>}
                    {isActive && !isCompleted && <span className="bg-indigo-500 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest animate-pulse">Acceso Libre</span>}
                 </div>
              </div>
              
              <h3 className={`text-2xl font-black mb-4 relative z-10 tracking-tight leading-none ${isCompleted ? 'text-cyan-400' : 'text-white'}`}>
                {mod.title}
              </h3>
              
              <p className="text-slate-400 text-sm font-semibold leading-relaxed relative z-10 flex-grow pr-4">
                {mod.description}
              </p>

              <div className="mt-8 pt-8 border-t border-white/5 flex justify-between items-center w-full relative z-10">
                <div className="flex flex-col">
                    <span className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em] mb-1">Bonus ADN</span>
                    <span className="text-base font-mono text-indigo-400 font-extrabold">
                      +{mod.xpReward} XP
                    </span>
                </div>
                {!isLocked && (
                  <div className={`flex items-center gap-2 text-sm font-black uppercase tracking-tighter group-hover:gap-4 transition-all ${isCompleted ? 'text-cyan-400' : 'text-indigo-400'}`}>
                    <span>{isCompleted ? 'Repasar' : 'Ingresar'}</span>
                    <span className="text-lg">→</span>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Dashboard;