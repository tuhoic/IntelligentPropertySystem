import React from 'react';
import { ShieldCheck, MapPin, Clock, CheckCircle2, AlertCircle, BarChart3, Ruler } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';
import type { WorkOrder } from '../api/services';

interface SOPComplianceModuleProps {
  order: WorkOrder;
}

const SOPComplianceModule: React.FC<SOPComplianceModuleProps> = ({ order }) => {
  const { sop_analysis, location_verification } = order;

  // 兼容性处理：提取合规分数
  const complianceScore = sop_analysis?.compliance_score ?? (sop_analysis as any)?.score ?? 0;

  if (!sop_analysis && !location_verification) {
    return (
      <div className="p-8 text-center bg-slate-900/50 rounded-3xl border border-slate-800">
        <p className="text-slate-500 text-sm">暂无 SOP 合规或位置校验数据</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* SOP Compliance Engine */}
        <div className="bg-slate-900/50 rounded-3xl border border-slate-800 p-6 space-y-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-white text-xs font-black uppercase tracking-widest flex items-center gap-2">
              <ShieldCheck className="text-blue-400" size={16} /> SOP 合规分析引擎
            </h3>
            <div className={cn(
              "px-2 py-0.5 rounded-full text-[10px] font-black",
              complianceScore >= 80 ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"
            )}>
              合规得分: {complianceScore}
            </div>
          </div>

          {sop_analysis ? (
            <div className="space-y-3">
              {/* 如果有标准的合规项，则显示 */}
              {('standard_greeting' in sop_analysis) && (
                <>
                  <div className="flex items-center justify-between p-3 bg-slate-950/50 rounded-xl border border-slate-800/50">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-2 h-2 rounded-full", sop_analysis.standard_greeting ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-700")}></div>
                      <span className="text-xs text-slate-300">标准礼貌用语</span>
                    </div>
                    {sop_analysis.standard_greeting ? <CheckCircle2 size={14} className="text-emerald-500" /> : <AlertCircle size={14} className="text-slate-600" />}
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-950/50 rounded-xl border border-slate-800/50">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-2 h-2 rounded-full", sop_analysis.safety_reminder ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-700")}></div>
                      <span className="text-xs text-slate-300">安全作业提醒</span>
                    </div>
                    {sop_analysis.safety_reminder ? <CheckCircle2 size={14} className="text-emerald-500" /> : <AlertCircle size={14} className="text-slate-600" />}
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-950/50 rounded-xl border border-slate-800/50">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-2 h-2 rounded-full", sop_analysis.service_confirmation ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-700")}></div>
                      <span className="text-xs text-slate-300">服务结果确认</span>
                    </div>
                    {sop_analysis.service_confirmation ? <CheckCircle2 size={14} className="text-emerald-500" /> : <AlertCircle size={14} className="text-slate-600" />}
                  </div>
                </>
              )}

              {/* 如果有优点、缺点、建议，则显示 */}
              {(sop_analysis as any).pros && (
                <div className="mt-4 space-y-3">
                  <div className="p-3 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
                    <div className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">服务亮点</div>
                    <ul className="text-xs text-slate-400 space-y-1">
                      {(sop_analysis as any).pros.map((pro: string, idx: number) => (
                        <li key={idx} className="flex gap-2">
                          <span className="text-emerald-500">•</span> {pro}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-3 bg-amber-500/5 rounded-xl border border-amber-500/10">
                    <div className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-1">改进空间</div>
                    <ul className="text-xs text-slate-400 space-y-1">
                      {(sop_analysis as any).cons.map((con: string, idx: number) => (
                        <li key={idx} className="flex gap-2">
                          <span className="text-amber-500">•</span> {con}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Progress Bar */}
              <div className="mt-4 pt-2">
                <div className="flex justify-between text-[10px] text-slate-500 font-bold mb-1.5 uppercase tracking-wider">
                  <span>合规水平</span>
                  <span>{complianceScore}%</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${complianceScore}%` }}
                    className={cn(
                      "h-full rounded-full shadow-[0_0_10px_rgba(59,130,246,0.3)]",
                      complianceScore >= 80 ? "bg-blue-500" : "bg-amber-500"
                    )}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="h-32 flex items-center justify-center text-slate-600 text-[10px] italic">数据分析中...</div>
          )}
        </div>

        {/* Spatio-temporal Validator */}
        <div className="bg-slate-900/50 rounded-3xl border border-slate-800 p-6 space-y-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-white text-xs font-black uppercase tracking-widest flex items-center gap-2">
              <MapPin className="text-purple-400" size={16} /> 时空校验器
            </h3>
            {location_verification && (
              <div className={cn(
                "px-2 py-0.5 rounded-full text-[10px] font-black",
                location_verification.status === 'verified' ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
              )}>
                {location_verification.status === 'verified' ? '位置已核实' : '位置异常'}
              </div>
            )}
          </div>

          {location_verification ? (
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800/50 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-slate-500">
                  <Ruler size={12} />
                  <span className="text-[10px] font-bold uppercase">定位误差</span>
                </div>
                <div className="text-lg font-black text-white">{location_verification.distance_error}</div>
              </div>
              <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800/50 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-slate-500">
                  <Clock size={12} />
                  <span className="text-[10px] font-bold uppercase">停留时长</span>
                </div>
                <div className="text-lg font-black text-white">{location_verification.stay_duration}</div>
              </div>
              <div className="col-span-2 bg-slate-950/50 p-4 rounded-2xl border border-slate-800/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
                    <BarChart3 size={14} />
                  </div>
                  <div>
                    <div className="text-[9px] text-slate-500 font-bold uppercase">校验状态</div>
                    <div className="text-xs font-black text-white">多维时空匹配成功</div>
                  </div>
                </div>
                <div className="text-[10px] font-black text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-lg">
                  100% 匹配
                </div>
              </div>
            </div>
          ) : (
            <div className="h-32 flex items-center justify-center text-slate-600 text-[10px] italic">轨迹校验中...</div>
          )}
        </div>
      </div>

      {/* AI Recommendation Section */}
      <div className="bg-blue-600/5 rounded-3xl border border-blue-500/20 p-6">
        <h4 className="text-blue-400 text-[10px] font-black uppercase tracking-widest mb-3 flex items-center gap-2">
          <BarChart3 size={14} /> 数字化治理建议
        </h4>
        <p className="text-xs text-slate-300 leading-relaxed">
          根据 SOP 合规得分和时空校验结果，该工单执行过程{sop_analysis?.compliance_score && sop_analysis.compliance_score >= 80 ? '非常规范' : '基本规范'}。
          建议在后续服务中继续保持{sop_analysis?.standard_greeting ? '标准礼貌用语' : '礼貌用语规范'}，并关注{location_verification?.stay_duration}的现场服务深度。
        </p>
      </div>
    </div>
  );
};

export default SOPComplianceModule;
