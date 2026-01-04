import { MapPin, User, ZoomIn, ZoomOut, Maximize, ChevronDown, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useMemo } from 'react';
import { cn } from '../lib/utils';
import type { Employee } from '../api/services';

interface TrajectoryMapProps {
  employees: Employee[];
  currentEmployee: Employee | null;
  onEmployeeSelect: (employee: Employee) => void;
}

const TrajectoryMap: React.FC<TrajectoryMapProps> = ({ employees, currentEmployee, onEmployeeSelect }) => {
  const [zoom, setZoom] = useState(1);
  const [filterRole, setFilterRole] = useState<string>('全部');

  const safeCurrentEmployee = useMemo(() => {
    if (!currentEmployee) return null;
    
    const color = currentEmployee.color || '#3b82f6';
    const trajectory = currentEmployee.trajectory || [
      { 
        x: currentEmployee.currentPos?.x || currentEmployee.location?.x || 50, 
        y: currentEmployee.currentPos?.y || currentEmployee.location?.y || 50, 
        time: '现在', 
        label: '当前位置' 
      }
    ];
    const currentPos = currentEmployee.currentPos || currentEmployee.location || { x: 50, y: 50 };
    
    return {
      ...currentEmployee,
      color,
      trajectory,
      currentPos,
      distance: currentEmployee.distance || '0m'
    };
  }, [currentEmployee]);

  const roles = useMemo(() => {
    return ['全部', ...Array.from(new Set(employees.map(e => e.role)))];
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const emps = filterRole === '全部' ? employees : employees.filter(e => e.role === filterRole);
    return emps.map(emp => ({
      ...emp,
      color: emp.color || '#3b82f6'
    }));
  }, [employees, filterRole]);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.2, 3));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.2, 0.5));
  const handleResetZoom = () => setZoom(1);

  if (!safeCurrentEmployee) return null;

  return (
    <div className="col-span-12 lg:col-span-6 bg-slate-900/50 backdrop-blur-xl rounded-3xl border border-slate-800 relative p-5 flex flex-col shadow-2xl hover:border-slate-700 transition-all duration-700 overflow-hidden group">
      {/* Decorative Glow */}
      <div 
        className="absolute top-0 right-0 w-64 h-64 blur-[100px] opacity-20 pointer-events-none transition-colors duration-1000"
        style={{ backgroundColor: safeCurrentEmployee.color }}
      ></div>

      <div className="flex justify-between items-center mb-4 px-2 relative z-10">
        <div className="flex flex-col">
          <h3 className="text-slate-400 text-[10px] flex items-center gap-2 font-black uppercase tracking-[0.2em]">
            <MapPin size={14} className="text-red-500 animate-bounce" /> 数字孪生 · 实时追踪
          </h3>
          <p className="text-slate-500 text-[10px] mt-0.5 font-medium italic">活跃人员定位系统</p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Role Filter Dropdown */}
          <div className="relative group/filter">
            <div className="flex items-center gap-2 bg-slate-950/50 px-3 py-1.5 rounded-xl border border-slate-800 shadow-inner text-[10px] font-bold text-slate-400 cursor-pointer hover:border-slate-600 transition-all">
              <Filter size={12} className="text-blue-400" />
              <span>{filterRole}</span>
              <ChevronDown size={12} className="group-hover/filter:rotate-180 transition-transform" />
            </div>
            <div className="absolute top-full right-0 mt-2 w-32 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl opacity-0 translate-y-2 pointer-events-none group-hover/filter:opacity-100 group-hover/filter:translate-y-0 group-hover/filter:pointer-events-auto transition-all z-50 p-1">
              {roles.map(role => (
                <div 
                  key={role}
                  onClick={() => setFilterRole(role)}
                  className={cn(
                    "px-3 py-2 text-[10px] font-bold rounded-lg cursor-pointer transition-colors",
                    filterRole === role ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  )}
                >
                  {role}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950/50 px-2.5 py-1 rounded-full border border-slate-800 shadow-inner text-[8px]">
            <div className="w-1 h-1 rounded-full bg-blue-500 animate-pulse"></div>
            <span className="text-blue-400 font-black tracking-widest uppercase">高精度定位</span>
          </div>
        </div>
      </div>
      
      <div className="flex-1 bg-slate-950 rounded-2xl relative overflow-hidden border border-slate-800/50 shadow-inner group/map mb-4">
        {/* Scale Indicator */}
        <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
          <div className="flex items-center gap-2 bg-slate-900/80 backdrop-blur-md px-2 py-1.5 rounded-xl border border-slate-700/50 shadow-xl">
            <button onClick={handleZoomIn} className="text-slate-400 hover:text-white transition-colors p-1 hover:bg-slate-800 rounded-lg"><ZoomIn size={14} /></button>
            <div className="w-[1px] h-3 bg-slate-700 mx-0.5"></div>
            <button onClick={handleZoomOut} className="text-slate-400 hover:text-white transition-colors p-1 hover:bg-slate-800 rounded-lg"><ZoomOut size={14} /></button>
            <div className="w-[1px] h-3 bg-slate-700 mx-0.5"></div>
            <button onClick={handleResetZoom} className="text-slate-400 hover:text-white transition-colors p-1 hover:bg-slate-800 rounded-lg"><Maximize size={14} /></button>
          </div>
          <div className="bg-slate-900/80 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-700/50 shadow-xl self-start min-w-[100px]">
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">比例尺</span>
                <span className="text-[10px] font-mono font-bold text-blue-400">{Math.round(zoom * 100)}%</span>
              </div>
              <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" 
                  initial={{ width: "33%" }}
                  animate={{ width: `${(zoom / 3) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-[7px] font-mono text-slate-600">
                <span>0m</span>
                <span>{Math.round(50 / zoom)}m</span>
              </div>
            </div>
          </div>
        </div>

        {/* Advanced Grid */}
        <motion.div 
          animate={{ scale: zoom }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="absolute inset-0 origin-center"
        >
          <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px]"></div>
          <div className="absolute inset-0 grid grid-cols-12 grid-rows-12 opacity-[0.03] pointer-events-none">
            {Array(144).fill(0).map((_, i) => <div key={i} className="border-[0.5px] border-slate-500"></div>)}
          </div>

          {/* Building Outlines (Simulated) */}
          <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full opacity-[0.05] pointer-events-none">
             <rect x="10" y="10" width="15" height="25" fill="currentColor" className="text-slate-400" />
             <rect x="40" y="5" width="20" height="15" fill="currentColor" className="text-slate-400" />
             <rect x="75" y="15" width="15" height="30" fill="currentColor" className="text-slate-400" />
             <rect x="15" y="60" width="25" height="20" fill="currentColor" className="text-slate-400" />
             <rect x="65" y="65" width="20" height="20" fill="currentColor" className="text-slate-400" />
             <circle cx="50" cy="50" r="10" fill="none" stroke="currentColor" strokeWidth="0.3" className="text-slate-400" />
          </svg>

          <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full p-4 overflow-visible">
            <defs>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="1.5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="transparent" />
                <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />
              </linearGradient>
            </defs>

            <AnimatePresence mode="wait">
              <g key={safeCurrentEmployee.id}>
                {/* 渲染路径 */}
                <motion.path 
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 2, ease: "easeInOut" }}
                  d={`M ${safeCurrentEmployee.trajectory.map(p => `${p.x},${p.y}`).join(' L ')}`} 
                  stroke="url(#lineGrad)"
                  strokeWidth="0.8" 
                  fill="none" 
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#glow)"
                />
                
                {/* 轨迹上的流光动画 */}
                <motion.path
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: [0, 1, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  d={`M ${safeCurrentEmployee.trajectory.map(p => `${p.x},${p.y}`).join(' L ')}`}
                  fill="none"
                  stroke="white"
                  strokeWidth="0.4"
                  strokeDasharray="2, 10"
                  filter="url(#glow)"
                />

                {/* 渲染节点 */}
                {safeCurrentEmployee.trajectory.map((p, i) => (
                  <motion.g 
                    key={`point-${i}`}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="group/node cursor-pointer"
                  >
                    <circle 
                      cx={p.x} cy={p.y} r="0.8" 
                      fill={i === safeCurrentEmployee.trajectory.length - 1 ? "#10b981" : "#3b82f6"} 
                      className="shadow-xl"
                    />
                    <circle cx={p.x} cy={p.y} r="3" fill="transparent" className="group-hover/node:fill-blue-500/10 transition-colors" />
                    <text 
                      x={p.x + 2} y={p.y + 1} 
                      fill="#475569" fontSize="1.5" 
                      className="font-mono font-bold tracking-tighter opacity-0 group-hover/node:opacity-100 transition-opacity pointer-events-none"
                    >
                      {p.time} · {p.label}
                    </text>
                  </motion.g>
                ))}

                {/* 当前位置指示器 */}
                <motion.g
                  initial={{ x: safeCurrentEmployee.trajectory[0].x, y: safeCurrentEmployee.trajectory[0].y }}
                  animate={{ x: safeCurrentEmployee.currentPos.x, y: safeCurrentEmployee.currentPos.y }}
                  transition={{ duration: 3, ease: "anticipate" }}
                >
                  <motion.circle 
                    r="3" 
                    fill={safeCurrentEmployee.color} 
                    animate={{ scale: [1, 1.5, 1], opacity: [0.8, 0.4, 0.8] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    style={{filter: `drop-shadow(0 0 8px ${safeCurrentEmployee.color})`}}
                  />
                  <circle r="6" fill={safeCurrentEmployee.color} fillOpacity="0.1" className="animate-[ping_3s_ease-in-out_infinite]" />
                  <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
                     <rect x="4" y="-8" width="18" height="6" rx="1" fill="rgba(15, 23, 42, 0.8)" className="backdrop-blur-md border border-slate-700" />
                     <text x="6" y="-4" fill="white" fontSize="2.5" className="font-black uppercase tracking-tighter">LIVE</text>
                  </motion.g>
                </motion.g>
              </g>
            </AnimatePresence>
          </svg>
        </motion.div>

        {/* Member Overlay - Refined and Visible */}
        <div className="absolute bottom-4 left-4 right-4 z-30 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 bg-slate-900/90 backdrop-blur-xl px-3 py-1.5 rounded-full border border-slate-700/50 shadow-2xl">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
              <span className="text-[10px] font-black text-white tracking-widest uppercase">实时在岗成员</span>
              <span className="text-[9px] text-slate-500 font-bold border-l border-slate-700 pl-2 ml-1">{filteredEmployees.length} 人</span>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-3">
            <div className="bg-slate-900/90 backdrop-blur-xl p-2 rounded-[1.2rem] border border-slate-700/50 shadow-2xl flex gap-2 overflow-x-auto no-scrollbar max-w-full lg:max-w-[300px]">
              {filteredEmployees.map(emp => (
                <button
                  key={emp.id}
                  onClick={() => onEmployeeSelect(emp)}
                  className={cn(
                    "p-2 rounded-xl transition-all flex flex-col items-center gap-1 min-w-[4.5rem] relative group/btn",
                    safeCurrentEmployee.id === emp.id 
                      ? 'bg-blue-600/20 border border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.2)] scale-105' 
                      : 'hover:bg-slate-800/60 opacity-60 hover:opacity-100'
                  )}
                >
                  <div 
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-black text-white border-2 transition-all duration-500 shadow-lg"
                    style={{ 
                      backgroundColor: emp.color, 
                      borderColor: safeCurrentEmployee.id === emp.id ? '#3b82f6' : 'transparent',
                      boxShadow: safeCurrentEmployee.id === emp.id ? `0 0 12px ${emp.color}60` : 'none'
                    }}
                  >
                    {/* {emp.avatar} */}
                  </div>
                  <span className={cn(
                    "text-[9px] font-black tracking-tight whitespace-nowrap",
                    safeCurrentEmployee.id === emp.id ? "text-blue-400" : "text-slate-400"
                  )}>{emp.name}</span>
                </button>
              ))}
            </div>

            <div className="flex-1 bg-slate-900/90 backdrop-blur-xl p-4 rounded-[1.2rem] border border-slate-700/50 shadow-2xl flex items-center justify-between group/info overflow-hidden">
              <div className="flex items-center gap-4">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-2xl transition-all duration-700 relative overflow-hidden group-hover/info:scale-110"
                  style={{background: `linear-gradient(135deg, ${safeCurrentEmployee.color}, #0f172a)`}}
                >
                  <User size={24} className="relative z-10" />
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover/info:opacity-100 transition-opacity"></div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black tracking-tight text-white">{safeCurrentEmployee.name}</span>
                    <span className="text-[8px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-wider" style={{backgroundColor: `${safeCurrentEmployee.color}20`, color: safeCurrentEmployee.color, border: `1px solid ${safeCurrentEmployee.color}40`}}>
                      {safeCurrentEmployee.status}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5 font-bold flex items-center gap-1.5">
                     {safeCurrentEmployee.role} 
                     <span className="w-1 h-1 rounded-full bg-slate-800"></span>
                     ID: {safeCurrentEmployee.id}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[8px] text-slate-600 uppercase font-black tracking-[0.2em] mb-0.5">累计覆盖</div>
                <div className="text-2xl font-black font-mono tracking-tighter" style={{color: safeCurrentEmployee.color}}>
                  {safeCurrentEmployee.distance}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrajectoryMap;
