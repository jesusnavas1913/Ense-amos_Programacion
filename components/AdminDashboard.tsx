import React, { useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { UserState } from '../types';

interface StudentData {
  id: string;
  username: string;
  xp: number;
  streak: number;
  current_module_id: number;
  current_step_index: number;
  total_minutes: number;
  last_seen_at: string;
  status: 'active' | 'idle' | 'offline';
}

interface AdminDashboardProps {
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [students, setStudents] = useState<StudentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<StudentData | null>(null);
  const [viewingDetails, setViewingDetails] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [studentDetails, setStudentDetails] = useState<{
      modules: any[];
      completed: number[];
  }>({ modules: [], completed: [] });
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [totalTokens, setTotalTokens] = useState(0);
  const [apiMetrics, setApiMetrics] = useState({
      rpm: 0, // Requests Per Minute
      tpm: 0, // Tokens Per Minute
      rpd: 0, // Requests Per Day
      lastRequestTime: null as Date | null
  });

  useEffect(() => {
      fetchTotalTokens();
      fetchApiMetrics();

      // Real-time subscription to AI Logs
      const channel = supabase
          .channel('ai_logs_monitor')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'ai_logs' }, () => {
              fetchTotalTokens();
              fetchApiMetrics();
          })
          .subscribe();

      return () => {
          supabase.removeChannel(channel);
      };
  }, []);

  const fetchApiMetrics = async () => {
      try {
          const now = new Date();
          const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
          const oneMinuteAgo = new Date(now.getTime() - 60 * 1000).toISOString();

          // Fetch logs from last 24 hours
          const { data, error } = await supabase
              .from('ai_logs')
              .select('created_at, total_tokens')
              .gte('created_at', oneDayAgo)
              .order('created_at', { ascending: false });

          if (error) throw error;

          if (data) {
              const rpd = data.length;
              
              // Filter for last minute
              const recentLogs = data.filter(log => log.created_at >= oneMinuteAgo);
              const rpm = recentLogs.length;
              const tpm = recentLogs.reduce((acc, curr) => acc + (curr.total_tokens || 0), 0);
              
              const lastRequestTime = data.length > 0 ? new Date(data[0].created_at) : null;

              setApiMetrics({ rpm, tpm, rpd, lastRequestTime });
          }
      } catch (err) {
          console.error("Error fetching API metrics:", err);
      }
  };

  const fetchTotalTokens = async () => {
      try {
          const { data, error } = await supabase.from('ai_logs').select('total_tokens');
          if (error) {
              console.warn("Could not fetch tokens (table might not exist yet):", error.message);
              return;
          }
          if (data) {
              const total = data.reduce((acc, curr) => acc + (curr.total_tokens || 0), 0);
              setTotalTokens(total);
          }
      } catch (err) {
          console.error("Error fetching tokens:", err);
      }
  };

  useEffect(() => {
      if (selectedStudent && viewingDetails) {
          fetchStudentDetails(selectedStudent.id);
      }
  }, [selectedStudent, viewingDetails]);

  const fetchStudentDetails = async (userId: string) => {
      setLoadingDetails(true);
      try {
          const [modulesRes, completedRes] = await Promise.all([
              supabase.from('module_states').select('*').eq('user_id', userId).order('module_id', { ascending: true }),
              supabase.from('completed_modules').select('module_id').eq('user_id', userId)
          ]);

          if (modulesRes.error) throw modulesRes.error;
          if (completedRes.error) throw completedRes.error;

          setStudentDetails({
              modules: modulesRes.data || [],
              completed: (completedRes.data || []).map((m: any) => m.module_id)
          });
      } catch (err) {
          console.error("Error details:", err);
      } finally {
          setLoadingDetails(false);
      }
  };

  const fetchStudents = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .neq('role', 'admin') // Exclude other admins
        .order('last_seen_at', { ascending: false });

      if (error) throw error;

      if (data) {
        // Calculate status based on last_seen_at
        const now = new Date();
        const enrichedData = data.map((s: any) => {
          const lastSeen = new Date(s.last_seen_at);
          const diffMinutes = (now.getTime() - lastSeen.getTime()) / 1000 / 60;
          
          let status: 'active' | 'idle' | 'offline' = 'offline';
          if (diffMinutes < 5) status = 'active';
          else if (diffMinutes < 30) status = 'idle';

          return { ...s, status };
        });
        setStudents(enrichedData);
      }
    } catch (err) {
      console.error("Error fetching students:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
    const interval = setInterval(fetchStudents, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const handleDeleteStudent = async (id: string, username: string) => {
      if (!window.confirm(`¿Estás SEGURO de eliminar a ${username}? Esta acción es irreversible.`)) return;

      setDeletingId(id);
      try {
          // 1. Delete completed modules
          await supabase.from('completed_modules').delete().eq('user_id', id);
          // 2. Delete module states
          await supabase.from('module_states').delete().eq('user_id', id);
          // 3. Delete AI logs (Full cleanup)
          await supabase.from('ai_logs').delete().eq('user_id', id);
          // 4. Delete user
          const { error } = await supabase.from('users').delete().eq('id', id);

          if (error) throw error;

          setStudents(prev => prev.filter(s => s.id !== id));
          if (selectedStudent?.id === id) {
              setViewingDetails(false);
              setSelectedStudent(null);
          }
      } catch (e) {
          console.error("Error deleting student:", e);
          alert("Error al eliminar estudiante. Verifica la consola.");
      } finally {
          setDeletingId(null);
      }
  };

  const filteredStudents = students.filter(s => 
      s.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    }
    const days = Math.floor(hours / 24);
    const remHours = hours % 24;
    return `${days}d ${remHours}h`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500 text-green-950';
      case 'idle': return 'bg-yellow-500 text-yellow-950';
      default: return 'bg-slate-700 text-slate-300';
    }
  };

  const getProgressWidth = (moduleId: number, stepIndex: number) => {
    // Estimación aproximada: Módulo * 20% + Paso * 2%
    const base = (moduleId || 0) * 20;
    const step = (stepIndex || 0) * 2;
    return Math.min(base + step, 100);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white p-8 overflow-y-auto">
      <header className="flex justify-between items-center mb-10 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tighter italic">
            Cortex <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">Admin</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">Panel de Control y Monitoreo Estudiantil</p>
        </div>
        <button onClick={onLogout} className="bg-white/5 hover:bg-white/10 px-4 py-2 rounded-xl border border-white/10 transition-colors text-sm font-bold uppercase">
          Cerrar Sesión
        </button>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5">
          <h3 className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">Total Estudiantes</h3>
          <p className="text-4xl font-mono text-white">{students.length}</p>
        </div>
        <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5">
          <h3 className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">Activos Ahora</h3>
          <p className="text-4xl font-mono text-green-400">{students.filter(s => s.status === 'active').length}</p>
        </div>
        <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5">
          <h3 className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">Tiempo Total</h3>
          <p className="text-4xl font-mono text-indigo-400">
            {Math.floor(students.reduce((acc, s) => acc + (s.total_minutes || 0), 0) / 60)}h
          </p>
        </div>
        <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5">
          <h3 className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">Tokens Gemini</h3>
          <p className="text-4xl font-mono text-pink-400">
            {totalTokens.toLocaleString()}
          </p>
        </div>
      </div>

      {/* API Live Monitor */}
      <div className="mb-10">
          <h2 className="text-xl font-black text-white mb-6 flex items-center gap-3">
              <span className="animate-pulse text-red-500">●</span> Monitor API en Tiempo Real
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-slate-900/80 p-6 rounded-2xl border border-white/10 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                      <span className="text-6xl grayscale opacity-20 group-hover:grayscale-0 group-hover:opacity-100 transition-all">⚡</span>
                  </div>
                  <h3 className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">RPM (Peticiones/Min)</h3>
                  <div className="flex items-end gap-2">
                      <span className={`text-3xl font-mono font-bold ${apiMetrics.rpm > 10 ? 'text-red-400' : 'text-white'}`}>
                          {apiMetrics.rpm}
                      </span>
                      <span className="text-xs text-slate-500 mb-1">/ 15 (Free Tier)</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1 mt-4 rounded-full overflow-hidden">
                      <div className={`h-full ${apiMetrics.rpm > 10 ? 'bg-red-500' : 'bg-green-500'} transition-all duration-500`} style={{ width: `${Math.min((apiMetrics.rpm / 15) * 100, 100)}%` }}></div>
                  </div>
              </div>

              <div className="bg-slate-900/80 p-6 rounded-2xl border border-white/10 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                      <span className="text-6xl grayscale opacity-20 group-hover:grayscale-0 group-hover:opacity-100 transition-all">🪙</span>
                  </div>
                  <h3 className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">TPM (Tokens/Min)</h3>
                   <div className="flex items-end gap-2">
                      <span className="text-3xl font-mono font-bold text-white">
                          {apiMetrics.tpm.toLocaleString()}
                      </span>
                      <span className="text-xs text-slate-500 mb-1">/ 1M</span>
                  </div>
                   <div className="w-full bg-slate-800 h-1 mt-4 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${Math.min((apiMetrics.tpm / 1000000) * 100, 100)}%` }}></div>
                  </div>
              </div>

              <div className="bg-slate-900/80 p-6 rounded-2xl border border-white/10 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                      <span className="text-6xl grayscale opacity-20 group-hover:grayscale-0 group-hover:opacity-100 transition-all">📅</span>
                  </div>
                  <h3 className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">RPD (Peticiones/Día)</h3>
                   <div className="flex items-end gap-2">
                      <span className="text-3xl font-mono font-bold text-white">
                          {apiMetrics.rpd}
                      </span>
                      <span className="text-xs text-slate-500 mb-1">/ 1,500</span>
                  </div>
                   <div className="w-full bg-slate-800 h-1 mt-4 rounded-full overflow-hidden">
                      <div className="h-full bg-cyan-500 transition-all duration-500" style={{ width: `${Math.min((apiMetrics.rpd / 1500) * 100, 100)}%` }}></div>
                  </div>
              </div>

              <div className="bg-slate-900/80 p-6 rounded-2xl border border-white/10 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                      <span className="text-6xl grayscale opacity-20 group-hover:grayscale-0 group-hover:opacity-100 transition-all">⏱️</span>
                  </div>
                  <h3 className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">Última Actividad</h3>
                  <p className="text-xl font-mono text-white mt-1">
                      {apiMetrics.lastRequestTime ? apiMetrics.lastRequestTime.toLocaleTimeString() : 'Inactivo'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                      {apiMetrics.lastRequestTime ? apiMetrics.lastRequestTime.toLocaleDateString() : '-'}
                  </p>
              </div>
          </div>
      </div>

      {/* Search Bar */}
      <div className="mb-8 flex gap-4">
          <div className="flex-grow bg-slate-900/80 border border-white/10 rounded-2xl px-6 py-4 flex items-center gap-3 shadow-lg focus-within:border-cyan-500/50 transition-colors">
              <span className="text-slate-500">🔍</span>
              <input 
                  type="text" 
                  placeholder="Buscar estudiante por nombre..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent border-none outline-none text-white w-full placeholder:text-slate-600 font-medium"
              />
          </div>
      </div>

      {/* Main Table */}
      <div className="bg-slate-900/80 rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/10 text-xs uppercase tracking-widest text-slate-400">
                <th className="p-6 font-black">Estudiante</th>
                <th className="p-6 font-black">Estado</th>
                <th className="p-6 font-black">Progreso Actual</th>
                <th className="p-6 font-black">Tiempo</th>
                <th className="p-6 font-black">XP / Racha</th>
                <th className="p-6 font-black text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="text-sm font-medium">
              {loading ? (
                <tr><td colSpan={6} className="p-10 text-center text-slate-500">Cargando datos...</td></tr>
              ) : filteredStudents.length === 0 ? (
                <tr><td colSpan={6} className="p-10 text-center text-slate-500">No se encontraron estudiantes.</td></tr>
              ) : filteredStudents.map((student) => (
                <tr key={student.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                  <td className="p-6 cursor-pointer" onClick={() => { setSelectedStudent(student); setViewingDetails(true); }}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-cyan-500 rounded-full flex items-center justify-center font-bold text-white shadow-lg">
                        {student.username.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-bold text-white group-hover:text-cyan-400 transition-colors">{student.username}</span>
                    </div>
                  </td>
                  <td className="p-6">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusColor(student.status)}`}>
                      {student.status === 'active' ? '● En Línea' : student.status === 'idle' ? 'Ausente' : 'Offline'}
                    </span>
                  </td>
                  <td className="p-6 w-64">
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between text-[10px] uppercase font-bold text-slate-400">
                        <span>Módulo {student.current_module_id || 0}</span>
                        <span>{getProgressWidth(student.current_module_id, student.current_step_index)}%</span>
                      </div>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400" 
                          style={{ width: `${getProgressWidth(student.current_module_id, student.current_step_index)}%` }}
                        ></div>
                      </div>
                      <span className="text-[10px] text-slate-500">Lección {student.current_step_index + 1}</span>
                    </div>
                  </td>
                  <td className="p-6 font-mono text-slate-300">
                    {formatTime(student.total_minutes || 0)}
                  </td>
                  <td className="p-6">
                    <div className="flex flex-col">
                      <span className="text-cyan-400 font-bold">{student.xp.toLocaleString()} XP</span>
                      <span className="text-[10px] text-orange-400 font-black uppercase">🔥 {student.streak} días</span>
                    </div>
                  </td>
                  <td className="p-6 text-right">
                    <div className="flex justify-end gap-2">
                        <button 
                            onClick={() => { setSelectedStudent(student); setViewingDetails(true); }}
                            className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 p-2 rounded-lg transition-colors"
                            title="Ver Detalles"
                        >
                            👁️
                        </button>
                        <button 
                            onClick={(e) => { e.stopPropagation(); handleDeleteStudent(student.id, student.username); }}
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 p-2 rounded-lg transition-colors"
                            title="Eliminar Estudiante"
                            disabled={deletingId === student.id}
                        >
                            {deletingId === student.id ? '...' : '🗑️'}
                        </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Detail Modal/Overlay */}
      {viewingDetails && selectedStudent && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-4xl h-[90vh] overflow-hidden flex flex-col shadow-2xl relative">
                  <button 
                    onClick={() => setViewingDetails(false)}
                    className="absolute top-4 right-4 bg-white/5 hover:bg-white/10 w-10 h-10 rounded-full flex items-center justify-center text-white transition-colors z-10"
                  >
                      ✕
                  </button>
                  
                  {/* Modal Header */}
                  <div className="p-8 border-b border-white/5 bg-gradient-to-r from-slate-900 to-slate-800">
                      <div className="flex items-center gap-6">
                          <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-cyan-600 rounded-2xl flex items-center justify-center text-3xl font-bold text-white shadow-xl">
                              {selectedStudent.username.charAt(0).toUpperCase()}
                          </div>
                          <div>
                              <h2 className="text-3xl font-black text-white mb-2">{selectedStudent.username}</h2>
                              <div className="flex gap-3">
                                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusColor(selectedStudent.status)}`}>
                                      {selectedStudent.status === 'active' ? '● En Línea' : selectedStudent.status === 'idle' ? 'Ausente' : 'Offline'}
                                  </span>
                                  <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                                      {selectedStudent.xp} XP
                                  </span>
                              </div>
                          </div>
                      </div>
                  </div>

                  {/* Modal Content */}
                  <div className="flex-grow overflow-y-auto p-8 custom-scrollbar">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          {/* Progress Column */}
                          <div>
                              <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Progreso General</h3>
                              <div className="bg-black/20 rounded-2xl p-6 border border-white/5 space-y-4">
                                  <div className="flex justify-between items-center">
                                      <span className="text-slate-400 text-sm">Tiempo Total</span>
                                      <span className="text-white font-mono">{formatTime(selectedStudent.total_minutes)}</span>
                                  </div>
                                  <div className="flex justify-between items-center">
                                      <span className="text-slate-400 text-sm">Módulo Actual</span>
                                      <span className="text-cyan-400 font-bold">Módulo {selectedStudent.current_module_id}</span>
                                  </div>
                                  <div className="flex justify-between items-center">
                                      <span className="text-slate-400 text-sm">Lección Actual</span>
                                      <span className="text-indigo-400 font-bold">#{selectedStudent.current_step_index + 1}</span>
                                  </div>
                                  <div className="flex justify-between items-center">
                                      <span className="text-slate-400 text-sm">Última Conexión</span>
                                      <span className="text-slate-300 text-sm">{new Date(selectedStudent.last_seen_at).toLocaleString()}</span>
                                  </div>
                              </div>
                          </div>

                          {/* Actions Column */}
                          <div>
                               <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Acciones Administrativas</h3>
                               <div className="bg-red-500/5 rounded-2xl p-6 border border-red-500/10">
                                   <p className="text-red-400/80 text-sm mb-4">Zona de peligro. Las acciones aquí no se pueden deshacer.</p>
                                   <button 
                                      onClick={() => handleDeleteStudent(selectedStudent.id, selectedStudent.username)}
                                      className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
                                   >
                                       🗑️ Eliminar Estudiante
                                   </button>
                               </div>
                          </div>
                      </div>

                      {/* Code/Module History */}
                      <div className="mt-8">
                          <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Historial de Módulos y Código</h3>
                          
                          {loadingDetails ? (
                              <div className="text-center py-10 text-slate-500 animate-pulse">Cargando detalles del estudiante...</div>
                          ) : studentDetails.modules.length === 0 ? (
                              <div className="bg-slate-900/50 rounded-2xl p-8 border border-white/5 text-center text-slate-500 italic">
                                  Este estudiante aún no ha guardado progreso en ningún módulo.
                              </div>
                          ) : (
                              <div className="space-y-6">
                                  {studentDetails.modules.map((mod) => (
                                      <div key={mod.module_id} className="bg-[#0b1121] rounded-2xl border border-white/5 overflow-hidden">
                                          <div className="p-4 bg-white/5 border-b border-white/5 flex justify-between items-center">
                                              <div className="flex items-center gap-3">
                                                  <span className="text-cyan-400 font-bold">Módulo {mod.module_id}</span>
                                                  {studentDetails.completed.includes(mod.module_id) && (
                                                      <span className="bg-green-500/20 text-green-400 text-[10px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
                                                          Completado
                                                      </span>
                                                  )}
                                              </div>
                                              <span className="text-xs text-slate-500">
                                                  Actualizado: {new Date(mod.updated_at).toLocaleString()}
                                              </span>
                                          </div>
                                          
                                          <div className="p-4">
                                                  <div className="flex justify-between items-center mb-2">
                                                      <span className="text-[10px] font-black text-cyan-400 uppercase">CÓDIGO GUARDADO</span>
                                                  </div>
                                                  <pre className="text-[10px] font-mono text-slate-300 overflow-x-auto p-2 bg-black/30 rounded-lg max-h-60 custom-scrollbar whitespace-pre-wrap">
                                                      {mod.code_content || '<vacío>'}
                                                  </pre>
                                              </div>
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default AdminDashboard;
