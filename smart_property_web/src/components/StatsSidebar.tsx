import { ShieldCheck, TrendingUp, Activity, PieChart as PieIcon } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';

interface StatsSidebarProps {
  emotionData: any[];
  stats: any;
  onSentimentClick?: (sentiment: string | null) => void;
  activeSentiment?: string | null;
}

const StatsSidebar: React.FC<StatsSidebarProps> = ({ 
  emotionData, 
  stats,
  onSentimentClick,
  activeSentiment 
}) => {
  return (
    <div className="col-span-12 lg:col-span-3 flex flex-col gap-4">
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-slate-900/50 backdrop-blur-xl p-5 rounded-3xl border border-slate-800 relative overflow-hidden group hover:border-blue-500/30 transition-all duration-500 shadow-2xl"
      >
        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-20 group-hover:scale-110 transition-all duration-700">
          <ShieldCheck size={100} className="text-blue-500" />
        </div>
        <div className="relative z-10">
          <h3 className="text-slate-400 text-[10px] mb-3 flex items-center gap-2 font-black uppercase tracking-[0.2em]">
            <TrendingUp size={14} className="text-emerald-400" /> 服务健康指数
          </h3>
          <div className="flex items-baseline gap-2">
            <span className="text-6xl font-black text-white tracking-tighter group-hover:text-blue-400 transition-colors duration-500">
              {stats?.health_score || '00.0'}
            </span>
            <span className="text-slate-500 text-lg font-bold">/100</span>
          </div>
          <div className="mt-3 inline-flex items-center gap-1.5 px-2 py-1 bg-emerald-500/10 rounded-lg text-[10px] text-emerald-400 font-bold border border-emerald-500/20">
            <Activity size={12} /> 较昨日 {stats?.health_trend || '+0.0%'}
          </div>
          <div className="mt-6 space-y-2">
            <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              <span>优化等级</span>
              <span className="text-blue-400">极佳</span>
            </div>
            <div className="h-2.5 bg-slate-800/50 rounded-full overflow-hidden p-0.5 border border-slate-700/30">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${stats?.health_score || 0}%` }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-blue-600 via-blue-400 to-emerald-400 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.5)]"
              ></motion.div>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-slate-900/50 backdrop-blur-xl p-5 rounded-3xl border border-slate-800 flex-1 flex flex-col hover:border-purple-500/30 transition-all duration-500 shadow-2xl min-h-0"
      >
        <h3 className="text-slate-400 text-[10px] mb-2 font-black uppercase tracking-[0.2em] flex items-center gap-2">
          <PieIcon size={14} className="text-purple-400" /> 情感分析
        </h3>
        <div className="h-56 relative shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={emotionData}
                innerRadius={75}
                outerRadius={95}
                paddingAngle={8}
                dataKey="value"
                animationBegin={500}
                animationDuration={1500}
                stroke="none"
              >
                {emotionData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color} 
                    onClick={() => onSentimentClick?.(activeSentiment === entry.name ? null : entry.name)}
                    className={cn(
                      "hover:opacity-80 transition-all cursor-pointer outline-none filter drop-shadow-[0_0_8px_rgba(0,0,0,0.5)]",
                      !activeSentiment || activeSentiment === entry.name ? "opacity-100" : "opacity-30"
                    )}
                    style={{ 
                      filter: `drop-shadow(0 0 12px ${entry.color}${!activeSentiment || activeSentiment === entry.name ? '80' : '20'})`,
                      transform: activeSentiment === entry.name ? 'scale(1.05)' : 'scale(1)',
                      transition: 'all 0.3s ease'
                    }}
                  />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                  border: '1px solid rgba(51, 65, 85, 0.5)', 
                  borderRadius: '16px', 
                  backdropFilter: 'blur(12px)', 
                  boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                  color: '#fff'
                }}
                itemStyle={{fontSize: '11px', fontWeight: 'bold', color: '#fff'}}
                formatter={(value?: number) => [`${value ?? 0}%`, '占比']}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-3xl font-black text-white">
              {activeSentiment 
                ? emotionData.find(d => d.name === activeSentiment)?.value 
                : (emotionData.find(d => d.name === '积极')?.value || '0')}
              %
            </span>
            <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">
              {activeSentiment ? `${activeSentiment}占比` : '积极情绪'}
            </span>
          </div>
        </div>
        <div className="space-y-3 mt-4 overflow-y-auto custom-scrollbar flex-1 min-h-0">
          {emotionData.map((item, idx) => (
            <motion.div 
              key={item.name} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: activeSentiment && activeSentiment !== item.name ? 0.3 : 1, y: 0 }}
              transition={{ delay: 0.5 + (idx * 0.1) }}
              className={cn(
                "flex justify-between items-center group cursor-pointer transition-all duration-300",
                activeSentiment === item.name ? "translate-x-2" : ""
              )}
              onClick={() => onSentimentClick?.(activeSentiment === item.name ? null : item.name)}
            >
              <span className="flex items-center gap-3 text-[11px] font-bold text-slate-400 group-hover:text-slate-200 transition-colors">
                <span 
                  className={cn(
                    "w-2.5 h-2.5 rounded-full shadow-[0_0_10px_currentcolor] transition-transform duration-500",
                    activeSentiment === item.name ? "scale-150" : ""
                  )} 
                  style={{backgroundColor: item.color, color: item.color}}
                ></span>
                {item.name}响应
              </span>
              <div className="flex items-center gap-3">
                <div className="w-24 h-1.5 bg-slate-800/50 rounded-full overflow-hidden border border-slate-700/30">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${item.value}%` }}
                    transition={{ duration: 1, delay: 0.8 + (idx * 0.1) }}
                    className="h-full rounded-full" 
                    style={{ backgroundColor: item.color, boxShadow: `0 0 10px ${item.color}40` }}
                  ></motion.div>
                </div>
                <span className="font-mono font-black text-xs text-slate-200 w-8 text-right">{item.value}%</span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default StatsSidebar;
