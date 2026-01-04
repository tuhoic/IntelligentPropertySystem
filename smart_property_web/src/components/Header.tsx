import { ShieldCheck, Sparkles, Clock, Mic, Upload, Loader2, X } from 'lucide-react';
import { useState, useRef } from 'react';
import { propertyService } from '../api/services';
import { cn } from '../lib/utils';

interface HeaderProps {
  currentTime: string;
  onGenerateReport: () => void;
  onUploadSuccess?: (data: { transcript: string; url: string; analysis: any }) => void;
}

const Header: React.FC<HeaderProps> = ({ currentTime, onGenerateReport, onUploadSuccess }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [showUploadPanel, setShowUploadPanel] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const res = await propertyService.uploadVoice(file);
      if (res.status === 'success') {
        onUploadSuccess?.({
          transcript: res.data.transcript,
          url: res.data.url,
          analysis: res.data.analysis
        });
        setShowUploadPanel(false);
      }
    } catch (err) {
      console.error("Upload failed:", err);
      alert("上传失败，请重试");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <header className="flex justify-between items-center border-b border-slate-800/50 pb-4 mb-6 relative">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-gradient-to-tr from-blue-600 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 rotate-3 hover:rotate-0 transition-transform duration-300">
          <ShieldCheck size={28} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-black bg-gradient-to-r from-blue-400 via-white to-emerald-400 bg-clip-text text-transparent flex items-center gap-2 tracking-tight">
            智慧物业 · AI 数字化管理中心
          </h1>
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <p className="text-slate-500 text-xs font-medium uppercase tracking-[0.1em]">实时服务洞察与 AI 决策引擎</p>
        </div>
        </div>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowUploadPanel(!showUploadPanel)}
            className={cn(
              "p-2.5 rounded-xl border transition-all flex items-center gap-2 text-sm font-bold",
              showUploadPanel 
                ? "bg-blue-500/10 border-blue-500/50 text-blue-400" 
                : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700"
            )}
          >
            <Mic size={18} />
            语音导入
          </button>

          {showUploadPanel && (
            <div className="absolute top-full mt-2 right-48 z-50 bg-slate-900/95 backdrop-blur-xl border border-slate-700 p-4 rounded-2xl shadow-2xl w-64 animate-in fade-in slide-in-from-top-2">
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-black text-slate-500 uppercase tracking-widest">语音数据导入</span>
                <button onClick={() => setShowUploadPanel(false)}><X size={14} className="text-slate-500" /></button>
              </div>
              
              <div 
                onClick={() => !isUploading && fileInputRef.current?.click()}
                className={cn(
                  "border-2 border-dashed border-slate-800 rounded-xl p-6 flex flex-col items-center gap-3 cursor-pointer hover:border-blue-500/50 hover:bg-blue-500/5 transition-all",
                  isUploading && "opacity-50 cursor-not-allowed"
                )}
              >
                {isUploading ? (
                  <Loader2 size={24} className="text-blue-500 animate-spin" />
                ) : (
                  <Upload size={24} className="text-slate-500" />
                )}
                <div className="text-center">
                  <p className="text-xs font-bold text-slate-300">{isUploading ? '正在转写中...' : '点击上传音频'}</p>
                  <p className="text-[10px] text-slate-500 mt-1">支持 MP3, WAV</p>
                </div>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept="audio/*" 
                className="hidden" 
              />
            </div>
          )}
        </div>

        <div className="hidden xl:flex items-center gap-6 border-r border-slate-800/50 pr-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">系统负载</span>
            <div className="flex items-center gap-1.5">
              <div className="flex gap-0.5">
                {[1,2,3,4,5].map(i => <div key={i} className={`w-1 h-3 rounded-full ${i <= 3 ? 'bg-blue-500' : 'bg-slate-800'}`}></div>)}
              </div>
              <span className="text-xs font-mono font-bold text-slate-300">低</span>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">节点状态</span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-emerald-400">12 活跃</span>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            </div>
          </div>
        </div>

        <button 
          onClick={onGenerateReport}
          className="relative group overflow-hidden bg-slate-900 hover:bg-slate-800 text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-all border border-slate-700 hover:border-blue-500/50 shadow-lg shadow-blue-500/5"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-emerald-600/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
          <span className="relative flex items-center gap-2">
            <Sparkles size={16} className="text-blue-400 group-hover:rotate-12 transition-transform" /> 
            生成经营管理报告
          </span>
        </button>
        <div className="bg-slate-900/50 backdrop-blur-md px-4 py-2.5 rounded-xl border border-slate-800 flex items-center gap-3 text-slate-300 shadow-inner">
          <Clock size={16} className="text-blue-400" />
          <span className="font-mono font-bold tracking-wider">{currentTime}</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
