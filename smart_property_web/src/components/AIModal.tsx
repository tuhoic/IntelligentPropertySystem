import { X, FileText, Megaphone, MessageSquare, Wrench, Scale, HeartPulse, Bot, ShieldCheck, CheckCircle2, AlertTriangle, Play, Pause, ListChecks, Target, UserCheck, ShieldAlert, Quote, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { useState, useRef, useEffect } from 'react';
import SOPComplianceModule from './SOPComplianceModule';
import type { WorkOrder } from '../api/services';

interface AIModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  modalType: 'report' | 'speech' | 'task' | 'prediction' | 'notice' | 'legal' | 'detail' | 'compliance' | null;
  aiResult: string;
  workOrder?: WorkOrder | null;
}

const AIModal: React.FC<AIModalProps> = ({ isOpen, onClose, isLoading, modalType, aiResult, workOrder }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setIsPlaying(false);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const audioUrl = workOrder?.audio?.startsWith('http') 
    ? workOrder.audio 
    : `http://localhost:5000${workOrder?.audio}`;

  const isPaperStyle = modalType === 'report' || modalType === 'notice';
  const isDetailView = modalType === 'detail';

  const renderSpeechView = () => {
    let parsedJson: any = null;
    try {
      if (aiResult) {
        // 清洗可能存在的 markdown 标记
        const cleanContent = aiResult.replace(/```json/g, '').replace(/```/g, '').trim();
        if (cleanContent.startsWith('{') || cleanContent.startsWith('[')) {
          parsedJson = JSON.parse(cleanContent);
        }
      }
    } catch (e) {
      console.error("Failed to parse aiResult as JSON", e);
    }

    return (
      <div className="p-8 space-y-8">
        {/* Audio Player */}
        <div className="bg-slate-900/80 p-6 rounded-3xl border border-slate-700/50 flex items-center gap-6 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          
          <audio 
            ref={audioRef} 
            src={audioUrl} 
            onEnded={() => setIsPlaying(false)}
            className="hidden" 
          />
          
          <button 
            onClick={togglePlay}
            className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:bg-blue-500 transition-all z-10"
          >
            {isPlaying ? <Pause size={32} /> : <Play size={32} className="ml-1" />}
          </button>

          <div className="flex-1 space-y-2 z-10">
            <div className="flex justify-between text-[10px] font-mono text-slate-400 uppercase tracking-widest">
              <span>{workOrder?.audio?.split('/').pop() || 'audio_stream_record.mp3'}</span>
              <span className="text-blue-400 font-bold">{isPlaying ? '正在播放' : '待播放'}</span>
            </div>
            <div className="h-12 flex items-center gap-1">
              {[...Array(40)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ 
                    height: isPlaying ? [10, Math.random() * 40 + 10, 10] : 10 
                  }}
                  transition={{ 
                    repeat: Infinity, 
                    duration: 0.5 + Math.random(),
                    ease: "easeInOut"
                  }}
                  className={cn(
                    "w-1 rounded-full transition-colors duration-500",
                    isPlaying ? "bg-blue-500" : "bg-slate-700"
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Dialogue Text */}
          <div className="space-y-4">
            <h3 className="text-blue-400 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
              <Quote size={14} /> 语音识别文本 (ASR)
            </h3>
            <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 h-[400px] overflow-y-auto custom-scrollbar">
              {workOrder?.full_dialogue ? (
                <div className="space-y-4">
                    {(() => {
                      let dialogue = workOrder.full_dialogue;
                      // 移除开场白（如 "这段对话的内容是：" 等）
                      dialogue = dialogue.replace(/^.*?(业主：|物业人员：|物业：|管家：|客服：)/s, '$1');
                      
                      // 如果没有换行符，尝试通过正则表达式切分角色
                      let lines = dialogue.split('\n').filter(l => l.trim());
                      if (lines.length <= 1) {
                        const regex = /(业主：|物业人员：|物业：|管家：|客服：)(.*?)(?=(业主：|物业人员：|物业：|管家：|客服：)|$)/g;
                        const matches = Array.from(dialogue.matchAll(regex));
                        if (matches.length > 0) {
                          lines = matches.map(m => `${m[1]}${m[2].trim()}`);
                        }
                      }

                      return lines.map((line, i) => {
                        const isStaff = line.startsWith('物业人员：') || line.includes('管家：') || line.includes('客服：') || line.includes('物业：');
                        const isOwner = line.startsWith('业主：');
                        
                        // 移除前缀进行展示
                        const cleanContent = line.replace(/^(物业人员：|管家：|客服：|物业：|业主：)/, '').trim();
                        if (!cleanContent) return null;

                        return (
                          <div key={i} className={cn("flex flex-col", isStaff ? "items-start" : "items-end")}>
                            <span className="text-[9px] font-bold text-slate-500 mb-1">{isStaff ? '物业人员' : (isOwner ? '业主' : '系统')}</span>
                            <div className={cn(
                              "max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed",
                              isStaff 
                                ? "bg-blue-500/10 border border-blue-500/20 text-blue-100 rounded-tl-none" 
                                : "bg-slate-800 border border-slate-700 text-slate-200 rounded-tr-none"
                            )}>
                              {cleanContent}
                            </div>
                          </div>
                        );
                      });
                    })()}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-3">
                  <MessageSquare size={32} strokeWidth={1} />
                  <p className="text-xs font-medium">暂无对话文本数据</p>
                </div>
              )}
            </div>
          </div>

          {/* AI Analysis */}
          <div className="space-y-4">
            <h3 className="text-emerald-400 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
              <Bot size={14} /> AI 深度语义分析 (Qwen-Plus)
            </h3>
            <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 h-[400px] overflow-y-auto custom-scrollbar">
              {parsedJson ? (
                <div className="space-y-6">
                  {/* Roles Analysis */}
                  <div className="grid grid-cols-1 gap-4">
                    <div className="bg-blue-500/5 p-4 rounded-xl border border-blue-500/10">
                      <div className="text-[10px] font-bold text-blue-400 uppercase tracking-wider mb-2">业主核心诉求</div>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        {parsedJson.roles?.owner_demand || "未识别到明确诉求"}
                      </p>
                    </div>
                    <div className="bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/10">
                      <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider mb-2">物业人员回应</div>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        {parsedJson.roles?.property_response || "未识别到明确回应"}
                      </p>
                    </div>
                  </div>

                  {/* Service Audit */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                      <span className="text-amber-400 flex items-center gap-2">
                        <ShieldAlert size={12} /> 服务质量审计
                      </span>
                      <span className={cn(
                        "px-2 py-0.5 rounded",
                        (parsedJson.service_audit?.score || 0) >= 80 ? "bg-emerald-500/20 text-emerald-400" : 
                        (parsedJson.service_audit?.score || 0) >= 60 ? "bg-amber-500/20 text-amber-400" : "bg-red-500/20 text-red-400"
                      )}>
                        得分: {parsedJson.service_audit?.score || 0}
                      </span>
                    </div>
                    <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <div className="text-[9px] text-emerald-400 font-bold uppercase">表现亮点</div>
                          <ul className="text-[11px] text-slate-300 space-y-1">
                            {parsedJson.service_audit?.pros?.map((pro: string, i: number) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="text-emerald-500 mt-0.5">•</span> {pro}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="space-y-2">
                          <div className="text-[9px] text-red-400 font-bold uppercase">改进空间</div>
                          <ul className="text-[11px] text-slate-300 space-y-1">
                            {parsedJson.service_audit?.cons?.map((con: string, i: number) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="text-red-500 mt-0.5">•</span> {con}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <div className="pt-2 border-t border-slate-700/50">
                        <div className="text-[9px] text-blue-400 font-bold uppercase mb-1">改进建议</div>
                        <p className="text-xs text-slate-400 italic">
                          {parsedJson.service_audit?.suggestion}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Sentiment & Keywords */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1 bg-slate-800/30 p-3 rounded-lg border border-slate-700/30">
                      <div className="text-[9px] text-slate-500 font-bold uppercase mb-1">情感分布</div>
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          parsedJson.sentiment === '积极' ? 'bg-emerald-500' : 
                          parsedJson.sentiment === '消极' ? 'bg-rose-500' : 'bg-amber-500'
                        )} />
                        <span className="text-xs font-bold text-slate-200">{parsedJson.sentiment}</span>
                      </div>
                    </div>
                    <div className="flex-1 bg-slate-800/30 p-3 rounded-lg border border-slate-700/30">
                      <div className="text-[9px] text-slate-500 font-bold uppercase mb-1">关键词</div>
                      <div className="flex flex-wrap gap-1">
                        {parsedJson.keywords?.slice(0, 3).map((k: string, i: number) => (
                          <span key={i} className="text-[10px] text-blue-400 font-medium">#{k}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : aiResult ? (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-red-400 text-[10px] font-bold uppercase tracking-wider">
                      <AlertTriangle size={12} /> 改进建议
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed italic bg-red-500/5 p-4 rounded-xl border border-red-500/10">
                      {aiResult.includes('---') 
                        ? aiResult.split('---')[0]?.replace(/###.*\n?/, '').trim() 
                        : (aiResult.includes('### 改进建议') ? aiResult.split('### 改进建议')[1]?.split('###')[0]?.trim() : aiResult.trim())}
                    </p>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                      <CheckCircle2 size={12} /> 金牌话术推荐
                    </div>
                    <p className="text-sm text-slate-200 leading-relaxed bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/10">
                      {aiResult.includes('---') 
                        ? aiResult.split('---')[1]?.replace(/###.*\n?/, '').trim() 
                        : (aiResult.includes('### 金牌话术推荐') ? aiResult.split('### 金牌话术推荐')[1]?.trim() : '正在生成推荐话术...')}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-3">
                  <Activity size={32} className="animate-pulse" strokeWidth={1} />
                  <p className="text-xs font-medium italic">AI 正在深度分析对话内容...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderTaskView = () => (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <ListChecks className="text-blue-400" size={24} />
          <h3 className="text-white text-lg font-black tracking-tight">AI 智能任务拆解报告</h3>
        </div>
        <div className="px-4 py-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full text-[10px] font-bold">
          任务状态: 待派发
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-4 space-y-6">
          <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800">
             <h4 className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-4">🧰 工具包清单</h4>
             <ul className="space-y-3">
               {aiResult.match(/\* \[ \] (.*)/g)?.map((tool, i) => (
                 <li key={i} className="flex items-center gap-3 text-xs text-slate-300">
                   <div className="w-4 h-4 rounded border border-slate-700 flex items-center justify-center"></div>
                   {tool.replace('* [ ] ', '')}
                 </li>
               ))}
             </ul>
          </div>
          <div className="bg-red-500/10 p-6 rounded-3xl border border-red-500/20">
             <h4 className="text-red-400 text-[10px] font-black uppercase tracking-widest mb-4 flex items-center gap-2">
               <AlertTriangle size={14} /> 安全警示
             </h4>
             <div className="text-xs text-red-300/80 leading-relaxed space-y-2">
               {aiResult.includes('#### 3. ⚠️ 红色安全警示') 
                 ? aiResult.split('#### 3. ⚠️ 红色安全警示')[1]?.split('\n').filter(l => l.trim().startsWith('*')).map((item, i) => (
                   <div key={i} className="flex gap-2">
                     <span>•</span>
                     <span>{item.replace('* ', '')}</span>
                   </div>
                 ))
                 : <div className="italic text-red-400/50">正在分析安全风险...</div>}
             </div>
          </div>
        </div>

        <div className="col-span-8 bg-slate-900/30 p-8 rounded-3xl border border-slate-800 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl rounded-full"></div>
          <h4 className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-6">🛠️ 标准作业程序 (SOP)</h4>
          <div className="space-y-6 relative">
            {Array.from(aiResult.matchAll(/\d\.\s\*\*(.*?)\*\*：(.*?)(?=\n|$)/g)).map((match, i) => (
              <div key={i} className="flex gap-6 group">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-black text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                    {i + 1}
                  </div>
                  {i < (aiResult.match(/\d\.\s\*\*/g)?.length || 0) - 1 && <div className="w-0.5 h-full bg-slate-800 my-1"></div>}
                </div>
                <div className="pb-6">
                  <div className="text-sm font-bold text-white mb-2">{match[1]}</div>
                  <div className="text-xs text-slate-400 leading-relaxed">
                    {match[2] || '依据智慧物业 SOP 标准执行，确保每一步骤留痕存档。'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderPredictionView = () => {
    const predictedScore = parseInt(aiResult.match(/\[(\d+)\]/)?.[1] || '35');
    
    return (
      <div className="p-8 space-y-8">
        <div className="flex items-center gap-3 mb-4">
          <Target className="text-purple-400" size={24} />
          <h3 className="text-white text-lg font-black tracking-tight">业主画像与满意度预测</h3>
        </div>

        <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-800 grid grid-cols-2 gap-12">
          <div className="space-y-8">
            <div>
              <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-4">满意度评分预测</div>
              <div className="flex items-end gap-3">
                <span className="text-6xl font-black text-white tracking-tighter">{predictedScore}</span>
                <span className="text-xl font-bold text-red-500 mb-2">/ 100</span>
              </div>
              <div className="h-3 bg-slate-800 rounded-full mt-4 overflow-hidden p-0.5">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${predictedScore}%` }}
                  className={cn(
                    "h-full rounded-full shadow-[0_0_10px_rgba(239,68,68,0.5)]",
                    predictedScore >= 80 ? "bg-emerald-500" : predictedScore >= 60 ? "bg-amber-500" : "bg-gradient-to-r from-red-500 to-orange-500"
                  )}
                />
              </div>
            </div>

           <div className="space-y-4">
             <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest">关键风险标签</div>
             <div className="flex flex-wrap gap-2">
               {['极度不满', '流失风险高', '潜在投诉者', '社交媒体负面影响'].map(tag => (
                 <span key={tag} className="px-3 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-[10px] font-bold">
                   {tag}
                 </span>
               ))}
             </div>
           </div>
        </div>

        <div className="bg-slate-950/50 p-6 rounded-2xl border border-slate-800 space-y-4">
           <h4 className="text-slate-500 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
             <UserCheck size={14} /> 业主内心独白模拟 (AI 推演)
           </h4>
           <div className="text-sm text-slate-300 leading-relaxed font-serif italic relative">
             <span className="text-4xl text-slate-700 absolute -top-4 -left-2 font-serif">“</span>
             {aiResult.match(/“([\s\S]*?)”/)?.[1] || '分析中...'}
             <span className="text-4xl text-slate-700 absolute -bottom-8 right-0 font-serif">”</span>
           </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-blue-400 text-[10px] font-black uppercase tracking-widest">🚑 建议挽回方案 (危机公关)</h3>
        <div className="bg-blue-600/5 p-8 rounded-3xl border border-blue-500/20">
           <div className="whitespace-pre-wrap text-sm text-slate-200 leading-relaxed">
             {aiResult.includes('#### 3. 🚑 紧急挽回方案 (危机公关)') 
               ? aiResult.split('#### 3. 🚑 紧急挽回方案 (危机公关)')[1]?.trim() 
               : '分析中...'}
           </div>
        </div>
      </div>
    </div>
  );
};

  const renderLegalView = () => (
    <div className="p-8 space-y-8">
      <div className="flex items-center gap-3 mb-4">
        <Scale className="text-orange-400" size={24} />
        <h3 className="text-white text-lg font-black tracking-tight">物业服务合规性审计</h3>
      </div>

      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-12 bg-orange-500/5 p-8 rounded-3xl border border-orange-500/20 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 blur-3xl rounded-full"></div>
           <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-2xl bg-orange-500 flex items-center justify-center text-white shadow-lg">
                    <ShieldCheck size={28} />
                 </div>
                 <div>
                    <div className="text-orange-400 text-[10px] font-black uppercase tracking-widest">审计判定结果</div>
                    <div className="text-xl font-black text-white">存在合同履行瑕疵风险</div>
                 </div>
              </div>
              
              <div className="grid grid-cols-2 gap-8 mt-8">
                 <div className="space-y-4">
                    <h4 className="text-slate-500 text-[10px] font-black uppercase tracking-widest">🔍 法律风险识别</h4>
                    <div className="space-y-4">
                       {Array.from(aiResult.matchAll(/\* \*\*(.*?)\*\*：(.*?)(?=\n|$)/g)).map((match, i) => (
                         <div key={i} className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                            <div className="text-xs font-bold text-orange-200 mb-1">{match[1]}</div>
                            <div className="text-[11px] text-slate-400 leading-relaxed">
                               {match[2]}
                            </div>
                         </div>
                       ))}
                       {(!aiResult.includes('#### 1. 🔍 法律风险识别') || aiResult.match(/\* \*\*/g) === null) && (
                         <div className="text-xs text-slate-500 italic">正在识别法律风险...</div>
                       )}
                    </div>
                 </div>
                 <div className="space-y-4">
                    <h4 className="text-slate-500 text-[10px] font-black uppercase tracking-widest">🛡️ 合规避坑建议</h4>
                    <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 h-full">
                       <ul className="space-y-6">
                         {aiResult.includes('#### 2. 🛡️ 合规避坑建议') 
                           ? aiResult.split('#### 2. 🛡️ 合规避坑建议')[1]?.split('\n').filter(l => l.match(/^\d\./)).map((item, i) => (
                             <li key={i} className="flex gap-4">
                               <div className="text-orange-500 font-black font-mono text-sm">{i + 1}.</div>
                               <div className="text-xs text-slate-300 leading-relaxed">
                                 <div className="font-bold text-slate-100 mb-1">{item.split('：')[0].replace(/^\d\.\s/, '')}</div>
                                 {item.split('：')[1]}
                               </div>
                             </li>
                           ))
                           : <div className="text-xs text-slate-500 italic">正在生成合规建议...</div>}
                       </ul>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );

  const renderComplianceView = () => (
    <div className="p-8">
      <div className="flex items-center gap-3 mb-8">
        <ShieldAlert className="text-blue-400" size={24} />
        <div>
          <h3 className="text-white text-lg font-black tracking-tight">SOP 合规与时空校验审计</h3>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">基于智能工牌感应数据与 AI 语义分析</p>
        </div>
      </div>
      <SOPComplianceModule order={workOrder!} />
    </div>
  );

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className={cn(
          "relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl overflow-hidden shadow-2xl transition-all duration-500",
          isPaperStyle 
            ? 'bg-slate-100 border border-slate-300' 
            : 'bg-slate-900/90 border border-slate-700 shadow-[0_0_50px_rgba(30,58,138,0.5)]'
        )}
      >
        {/* Modal Header */}
        <div className={cn(
          "p-6 border-b flex justify-between items-center relative z-20",
          isPaperStyle ? 'bg-white border-slate-200' : 'bg-slate-900/80 border-slate-800'
        )}>
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center border shadow-inner",
              modalType === 'report' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 
              modalType === 'speech' ? 'bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.2)]' :
              modalType === 'task' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.2)]' : 
              modalType === 'legal' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20 shadow-[0_0_15px_rgba(249,115,22,0.2)]' :
              modalType === 'compliance' ? 'bg-blue-600/10 text-blue-400 border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.2)]' :
              modalType === 'detail' ? 'bg-blue-600/10 text-blue-400 border-blue-500/20' :
              'bg-purple-500/10 text-purple-400 border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.2)]'
            )}>
              {modalType === 'report' ? <FileText size={24} /> : 
               modalType === 'notice' ? <Megaphone size={24} /> :
               modalType === 'speech' ? <MessageSquare size={24} /> :
               modalType === 'task' ? <Wrench size={24} /> : 
               modalType === 'legal' ? <Scale size={24} /> : 
               modalType === 'compliance' ? <ShieldCheck size={24} /> :
               modalType === 'detail' ? <FileText size={24} /> : <HeartPulse size={24} />}
            </div>
            <div>
              <h2 className={cn(
                "text-xl font-black flex items-center gap-2",
                isPaperStyle ? 'text-slate-900' : 'text-white tracking-wide'
              )}>
                {modalType === 'report' ? '经营管理决策报告' : 
                 modalType === 'notice' ? '应急公告生成器' :
                 modalType === 'speech' ? '智能话术复盘终端' :
                 modalType === 'task' ? '智能任务拆解引擎' : 
                 modalType === 'legal' ? '合规风控审计系统' : 
                 modalType === 'compliance' ? 'SOP 合规分析系统' :
                 modalType === 'detail' ? '工单详情分析' : '业主满意度预测系统'}
              </h2>
              {/* <div className="flex items-center gap-2 mt-1">
                  <span className={cn(
                    "text-[10px] font-mono uppercase tracking-widest px-1.5 py-0.5 rounded",
                    isPaperStyle ? 'bg-slate-100 text-slate-500 border border-slate-200' : 'bg-slate-800 text-slate-400 border border-slate-700'
                  )}>
                      Gemini 2.5 Pro
                  </span>
                  {!isPaperStyle && (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-500 font-bold font-mono">
                          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span> ONLINE
                      </span>
                  )}
              </div> */}
            </div>
          </div>
          <button onClick={onClose} className={cn(
            "p-2 rounded-xl transition-colors",
            isPaperStyle ? 'hover:bg-slate-100 text-slate-400' : 'hover:bg-slate-800 text-slate-500'
          )}>
             <X size={20} />
          </button>
        </div>
        
        {/* Modal Content Area */}
        <div className={cn(
          "flex-1 overflow-y-auto custom-scrollbar relative min-h-[400px]",
          isPaperStyle ? 'bg-slate-50' : 'bg-slate-950'
        )}>
          <AnimatePresence>
            {isLoading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/95 backdrop-blur-md"
              >
                 <div className="relative mb-8">
                    <div className="w-24 h-24 rounded-full border-4 border-slate-800 border-t-blue-500 animate-spin"></div>
                    <div className="w-16 h-16 rounded-full border-4 border-slate-800 border-b-purple-500 animate-[spin_2s_linear_infinite_reverse] absolute top-4 left-4"></div>
                    <Bot size={32} className="text-white absolute top-8 left-8 animate-pulse" />
                 </div>
                 <div className="font-mono text-blue-400 text-sm tracking-[0.2em] animate-pulse">
                    正在实时同步 AI 神经网络数据...
                 </div>
                 <div className="mt-2 font-mono text-slate-600 text-xs">
                    正在通过流式接口建立安全连接...
                 </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="p-8">
            {isPaperStyle ? (
               <div className="bg-white text-slate-800 p-12 rounded-xl shadow-lg min-h-[600px] border border-slate-200 relative mx-auto max-w-3xl">
                  <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23000000\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'}}></div>
                  
                  {modalType === 'report' && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-45 text-slate-900/5 text-9xl font-black pointer-events-none select-none border-4 border-slate-900/5 p-4 rounded-xl">
                       机密文件
                    </div>
                  )}

                  <div className={cn("absolute top-0 left-0 w-full h-2", modalType === 'notice' ? 'bg-orange-500' : 'bg-slate-800')}></div>
                  
                  <div className="flex justify-between items-start border-b-2 border-slate-900 pb-8 mb-10">
                     <div>
                        <div className="flex items-center gap-2 mb-2">
                           <ShieldCheck size={16} className="text-slate-900"/>
                           <span className="text-xs font-bold tracking-[0.2em] uppercase">智慧物业有限公司</span>
                        </div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight font-serif">
                            {modalType === 'report' ? '数字化运营周报' : '社区温馨提示'}
                        </h1>
                        <div className="mt-2 text-sm text-slate-500 font-serif italic">
                            {modalType === 'report' ? '内部管理评审 - 仅限授权人员' : '官方社区公告'}
                        </div>
                     </div>
                     <div className="text-right">
                        <div className="border border-slate-900 p-2 inline-block">
                           <div className="text-xs font-mono font-bold">文档 ID: {Math.floor(Math.random() * 900000) + 100000}</div>
                           <div className="text-xs font-mono">{new Date().toLocaleDateString()}</div>
                        </div>
                     </div>
                  </div>

                  <div className="prose prose-slate prose-lg max-w-none">
                     <div className="font-serif leading-8 space-y-1" dangerouslySetInnerHTML={{ 
                         __html: aiResult.split('\n').map(line => {
                             const trimmed = line.trim();
                             if (!trimmed) return '<div class="h-2"></div>';
                             
                             // 1. 处理标题 (### 或 📊 **标题**)
                             const headerMatch = trimmed.match(/^(###|####)\s*(.*)/) || trimmed.match(/^([^\w\s]*)\s?\*\*(.*?)\*\*/);
                             if (headerMatch) {
                                 const level = headerMatch[1].startsWith('####') ? 'h4' : 'h3';
                                 const iconMatch = trimmed.match(/^([\uD800-\uDBFF][\uDC00-\uDFFF]|\S)\s/);
                                 const icon = iconMatch ? iconMatch[1] : (trimmed.includes('结语') ? '🎯' : (trimmed.includes('附件') ? '📘' : '📊'));
                                 const title = headerMatch[2] || trimmed.replace(/^(###|####)\s*/, '').replace(/\*\*/g, '').trim();
                                 
                                 if (level === 'h3') {
                                     return `<h3 class="text-xl font-black text-slate-900 mt-10 mb-4 flex items-center gap-3 border-b-2 border-slate-900 pb-2 w-full">
                                        <span class="text-2xl">${icon}</span>
                                        <span class="uppercase tracking-tighter">${title}</span>
                                     </h3>`;
                                 } else {
                                     return `<h4 class="text-lg font-bold text-slate-800 mt-8 mb-3 flex items-center gap-2">
                                        <span class="w-1.5 h-6 bg-slate-900 rounded-full"></span>
                                        ${title}
                                     </h4>`;
                                 }
                             }

                             // 2. 处理表格 (| col1 | col2 |)
                             if (trimmed.startsWith('|') && trimmed.includes('|')) {
                                 if (trimmed.includes('---')) return ''; 
                                 const cells = trimmed.split('|').filter(c => c.trim()).map(c => c.trim());
                                 const isHeader = cells.some(c => c.includes('维度') || c.includes('KPI') || c.includes('结论') || c.includes('项'));
                                 
                                 return `<div class="${isHeader ? 'bg-slate-900 text-white font-bold' : 'bg-white text-slate-600'} flex border-x border-b border-slate-200 first:border-t first:rounded-t-lg last:rounded-b-lg overflow-hidden transition-colors hover:bg-slate-50">
                                    ${cells.map((cell, idx) => `<div class="flex-1 p-4 text-xs ${idx < cells.length - 1 ? 'border-r border-slate-200/20' : ''}">${cell.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</div>`).join('')}
                                 </div>`;
                             }

                             // 3. 处理列表项 (- 或 * 或 1.)
                             if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || /^\d\./.test(trimmed)) {
                                 const isNum = /^\d\./.test(trimmed);
                                 const content = isNum ? trimmed.replace(/^\d\.\s*/, '') : trimmed.substring(2);
                                 
                                 if (content.includes('：') || content.includes(':')) {
                                     const colonIndex = content.includes('：') ? content.indexOf('：') : content.indexOf(':');
                                     const label = content.substring(0, colonIndex).replace(/\*\*/g, '').trim();
                                     const value = content.substring(colonIndex + 1).trim();
                                     return `<div class="flex items-baseline gap-4 border-b border-slate-100 py-4 group hover:bg-slate-50/50 transition-all duration-300">
                                        <span class="text-slate-400 font-black min-w-[120px] text-[10px] uppercase tracking-[0.2em] shrink-0 border-l-2 border-slate-200 pl-3 group-hover:border-slate-900 transition-colors">${label}</span>
                                        <span class="text-slate-800 flex-1 text-[15px] leading-relaxed">${value.replace(/\*\*(.*?)\*\*/g, '<strong class="text-slate-900 font-black">$1</strong>')}</span>
                                     </div>`;
                                 }
                                 
                                 return `<div class="flex items-start gap-4 py-2 group">
                                    <span class="${isNum ? 'w-6 h-6 bg-slate-900 text-white text-[10px] flex items-center justify-center rounded-lg mt-0.5' : 'text-slate-300 mt-1 group-hover:text-slate-900 transition-colors'} font-bold">${isNum ? trimmed.match(/^\d\./)?.[0] : '•'}</span>
                                    <span class="text-slate-600 group-hover:text-slate-800 transition-colors flex-1 text-[15px] leading-relaxed">${content.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>')}</span>
                                 </div>`;
                             }

                             // 4. 处理横线
                             if (trimmed === '---') {
                                 return '<hr class="my-10 border-slate-200 border-dashed" />';
                             }

                             // 5. 处理普通段落
                             return `<p class="my-6 text-slate-700 leading-8 text-[15px] text-justify font-serif">
                                ${trimmed.replace(/\*\*(.*?)\*\*/g, '<strong class="font-black text-slate-900">$1</strong>')}
                             </p>`;
                         }).join('')
                     }} />
                  </div>

                  {/* <div className="mt-16 pt-8 border-t border-slate-200 flex justify-between items-end">
                     <div className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">
                        由 Gemini 2.5 Pro 生成<br/>
                        AI 分析引擎 v4.2
                     </div>
                     <div className="flex flex-col items-center">
                        <div className="font-dancing-script text-2xl text-slate-400 font-cursive">
                            {modalType === 'report' ? '已核准' : '官方公告'}
                        </div>
                     </div>
                  </div> */}
               </div>
            ) : (
              <>
                {modalType === 'speech' && renderSpeechView()}
                {modalType === 'task' && renderTaskView()}
                {modalType === 'prediction' && renderPredictionView()}
                {modalType === 'legal' && renderLegalView()}
                {modalType === 'compliance' && renderComplianceView()}
                {modalType === 'detail' && (
                  <div className="p-8 space-y-8">
                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <h3 className="text-slate-500 text-[10px] font-black uppercase tracking-widest">工单信息</h3>
                        <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 space-y-4">
                          <div>
                            <div className="text-slate-500 text-[10px] font-bold uppercase mb-1">工单类型</div>
                            <div className="text-white font-bold">{workOrder?.type}</div>
                          </div>
                          <div>
                            <div className="text-slate-500 text-[10px] font-bold uppercase mb-1">关联员工</div>
                            <div className="text-white font-bold">{workOrder?.employeeName}</div>
                          </div>
                          <div>
                            <div className="text-slate-500 text-[10px] font-bold uppercase mb-1">工单标题</div>
                            <div className="text-white font-bold">{workOrder?.title}</div>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-slate-500 text-[10px] font-black uppercase tracking-widest">AI 情感分析</h3>
                        <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 space-y-4">
                          <div className="flex justify-between items-end">
                            <div>
                              <div className="text-slate-500 text-[10px] font-bold uppercase mb-1">情感倾向</div>
                              <div className={cn(
                                "text-xl font-black px-3 py-1 rounded-lg inline-block",
                                workOrder?.sentiment === '积极' ? 'text-emerald-400 bg-emerald-400/10 border border-emerald-400/20' : 
                                workOrder?.sentiment === '消极' ? 'text-rose-400 bg-rose-400/10 border border-rose-400/20' : 
                                'text-amber-400 bg-amber-400/10 border border-amber-400/20'
                              )}>{workOrder?.sentiment}响应</div>
                            </div>
                            <div className="text-right">
                              <div className="text-slate-500 text-[10px] font-bold uppercase mb-1">满意度评分</div>
                              <div className="text-3xl font-black text-white">{workOrder?.score}</div>
                            </div>
                          </div>
                          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div 
                              className={cn(
                                "h-full rounded-full transition-all duration-1000",
                                workOrder?.sentiment === '积极' ? 'bg-emerald-500' : 
                                workOrder?.sentiment === '消极' ? 'bg-rose-500' : 'bg-amber-500'
                              )}
                              style={{ width: `${workOrder?.score}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-slate-500 text-[10px] font-black uppercase tracking-widest">AI 关键词提取</h3>
                      <div className="flex flex-wrap gap-3">
                        {workOrder?.keywords.map((tag: string) => (
                          <span key={tag} className="px-4 py-2 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl text-xs font-black uppercase tracking-wider">
                            # {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Compliance Summary if available */}
                    {(workOrder?.sop_analysis || workOrder?.location_verification) && (
                      <div className="bg-blue-600/5 p-8 rounded-3xl border border-blue-500/20">
                        <div className="flex items-center justify-between mb-6">
                          <h3 className="text-blue-400 text-lg font-black flex items-center gap-2">
                            <ShieldCheck size={20} /> SOP 与时空校验分析
                          </h3>
                          <div className="text-[10px] font-black text-blue-500 uppercase tracking-widest">实时核验结果</div>
                        </div>
                        <SOPComplianceModule order={workOrder} />
                      </div>
                    )}
                  </div>
                )}
                {modalType === null && !isPaperStyle && !isDetailView && (
                   <div className="prose prose-invert max-w-none">
                      <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-slate-300" dangerouslySetInnerHTML={{ 
                          __html: aiResult.replace(/\*\*(.*?)\*\*/g, '<strong class="text-blue-400 font-black">$1</strong>').replace(/\n/g, '<br/>') 
                      }} />
                   </div>
                )}
              </>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AIModal;
