import { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import StatsSidebar from './components/StatsSidebar';
import TrajectoryMap from './components/TrajectoryMap';
import AIIntelligenceHub from './components/AIIntelligenceHub';
import AIModal from './components/AIModal';
import { propertyService } from './api/services';
import type { Employee, WorkOrder, DashboardStats } from './api/services';
import { 
  MOCK_AI_RESPONSES, 
} from './constants/mockData';

const App = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [selectedWorkOrder, setSelectedWorkOrder] = useState<WorkOrder | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());
  const [currentEmployee, setCurrentEmployee] = useState<Employee | null>(null); 
  const [filterSentiment, setFilterSentiment] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // 搜索词防抖
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const [priorityFilter, setPriorityFilter] = useState('全部');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  
  const [emotionData, setEmotionData] = useState<any[]>([
    {"name": "积极", "value": 70, "color": "#10b981"},
    {"name": "中性", "value": 10, "color": "#f59e0b"},
    {"name": "消极", "value": 20, "color": "#f43f5e"}
  ]);

  // 计算过滤后的工单
  const filteredWorkOrders = useMemo(() => {
    let list = workOrders;

    // 1. 情感筛选 (来自 StatsSidebar)
    if (filterSentiment) {
      list = list.filter(i => i.sentiment === filterSentiment);
    }

    // 2. 优先级筛选 (来自 AIIntelligenceHub)
    if (priorityFilter !== '全部') {
      const map: Record<string, string> = { '高': 'high', '中': 'medium', '低': 'low' };
      list = list.filter(order => order.priority === map[priorityFilter]);
    }

    // 3. 搜索词筛选 (支持全局搜索 title, content, full_dialogue)
    if (debouncedSearchTerm) {
      const term = debouncedSearchTerm.toLowerCase();
      list = list.filter(order => 
        order.title.toLowerCase().includes(term) ||
        order.content.toLowerCase().includes(term) ||
        (order.full_dialogue && order.full_dialogue.toLowerCase().includes(term))
      );
    }

    return list;
  }, [filterSentiment, priorityFilter, debouncedSearchTerm, workOrders]);

  // 计算当前页的工单
  const pagedWorkOrders = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredWorkOrders.slice(startIndex, startIndex + pageSize);
  }, [filteredWorkOrders, currentPage]);

  // 当筛选条件变化时，重置页码
  useEffect(() => {
    setCurrentPage(1);
  }, [filterSentiment, priorityFilter, debouncedSearchTerm]);

  // 监听筛选变化，自动更新选中的工单
  useEffect(() => {
    if (pagedWorkOrders.length > 0) {
      // 检查当前选中的工单是否还在 pagedWorkOrders 中
      const isStillVisible = selectedWorkOrder && pagedWorkOrders.some(o => o.id === selectedWorkOrder.id);
      
      if (!isStillVisible) {
        setSelectedWorkOrder(pagedWorkOrders[0]);
      }
    } else {
      setSelectedWorkOrder(null);
    }
  }, [pagedWorkOrders]);
  
  // 界面状态
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // AI 状态
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState("");
  const [showModal, setShowModal] = useState(false); 
  const [modalType, setModalType] = useState<'report' | 'speech' | 'task' | 'prediction' | 'notice' | 'legal' | 'detail' | 'compliance' | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [empRes, orderRes, statsRes] = await Promise.all([
          propertyService.getEmployees(),
          propertyService.getWorkOrders(),
          propertyService.getStats()
        ]);

        if (empRes.status === 'success') {
          setEmployees(empRes.data);
          setCurrentEmployee(empRes.data[0] || null);
        }
        if (orderRes.status === 'success') {
          setWorkOrders(orderRes.data);
          setSelectedWorkOrder(orderRes.data[0] || null);
        }
        if (statsRes.status === 'success') {
          setStats(statsRes.data);
        }
      } catch (err) {
        setError("数据加载失败，请检查后端服务是否启动。");
        console.error("Fetch data error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    // 4. 获取情感统计数据
    const fetchStats = async () => {
      try {
        const statsRes = await propertyService.getEmotionStats();
        if (statsRes.status === 'success') {
          setEmotionData(statsRes.data);
        }
      } catch (error) {
        console.error("Failed to fetch emotion stats:", error);
      }
    };

    fetchData();
    fetchStats();

    const timer = setInterval(() => setCurrentTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(timer);
  }, []);

  // --- AI 调用函数 (流式优化版) ---
  const callAI = async (prompt: string, systemInstruction: string, type: 'report' | 'speech' | 'task' | 'prediction' | 'notice' | 'legal') => {
    setIsAiLoading(true);
    setModalType(type);
    setAiResult(""); 
    setShowModal(true);

    try {
      const response = await fetch('/api/v1/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, system_instruction: systemInstruction, stream: true })
      });

      if (!response.ok) throw new Error('Network response was not ok');
      
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulatedResult = "";

      if (reader) {
        // 一旦开始接收流，就关闭加载状态，实现“秒开”效果
        setIsAiLoading(false);
        
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) {
                  accumulatedResult += data.content;
                  setAiResult(accumulatedResult);
                } else if (data.error) {
                  throw new Error(data.error);
                }
              } catch (e) {
                console.error("Error parsing stream chunk", e);
              }
            }
          }
        }
      }
      return accumulatedResult;
    } catch (error) {
      console.error("AI call error:", error);
      // 失败时使用模拟数据，并立即关闭加载状态
      setAiResult(MOCK_AI_RESPONSES[type] || "服务响应异常，请稍后再试。");
      setIsAiLoading(false);
    }
  };

  const handleAction = (type: string, order: any) => {
    switch (type) {
      case 'report':
        const positiveCount = workOrders.filter(o => o.sentiment === '积极').length;
        const negativeCount = workOrders.filter(o => o.sentiment === '消极').length;
        const neutralCount = workOrders.filter(o => o.sentiment === '中性').length;
        const topPositive = workOrders.find(o => o.sentiment === '积极')?.title || '暂无';
        const topNegative = workOrders.find(o => o.sentiment === '消极')?.title || '暂无';

        callAI(
          `当前数据汇总：积极工单 ${positiveCount} 条，中性 ${neutralCount} 条，消极 ${negativeCount} 条。
           典型正例：${topPositive}；典型反例：${topNegative}。
           当前筛选状态：${filterSentiment || '全量数据'}。`,
          `你是一位资深的物业运营总监。请针对当前的情感分布数据和工单案例，撰写一份视觉美观、结构清晰的《数字化经营管理周报》。
           如果当前处于筛选状态，请侧重分析该类别的表现及改进建议。`,
          'report'
        );
        break;
      case 'speech':
        callAI(
          `不规范话术：${order.content}`,
          `你是一位物业礼仪培训师。请分析话术并给出建议。
           请严格遵守以下输出格式：
           ### 改进建议
           (在此指出话术的不当之处，语气要专业且深刻)
           ---
           ### 金牌话术推荐
           (在此给出一个体现“业主至上”精神的标准服务模板)`,
          'speech'
        );
        break;
      case 'task':
        callAI(
          `报修项目：${order.title}`,
          `你是一位高级维修技师。请针对此报修项提供方案。
           请严格遵守以下输出格式：
           #### 1. 🧰 工具包清单
           * [ ] (工具1)
           * [ ] (工具2)
           #### 2. 🛠️ 标准作业程序 (SOP)
           1. **(步骤1标题)**：(步骤1详情)
           2. **(步骤2标题)**：(步骤2详情)
           #### 3. ⚠️ 红色安全警示
           * (风险提示1)
           * (风险提示2)`,
          'task'
        );
        break;
      case 'prediction':
        callAI(
          `员工沟通内容：${order.content}`,
          `你是一位经验丰富的业主画像分析专家。请分析业主心理并预判。
           请严格遵守以下输出格式：
           #### 1. 满意度评分预测
           [35] (只需返回一个0-100的数字，放在中括号内)
           #### 2. 业主内心独白模拟
           “(在此以第一人称模拟业主的真实心理想法)”
           #### 3. 🚑 紧急挽回方案 (危机公关)
           (在此给出专业的公关建议)`,
          'prediction'
        );
        break;
      case 'notice':
        callAI(
          `事件主题：${order.title}。背景：业主投诉有异响，需要停梯维修。`,
          "你是一位物业公关专家。请起草一份张贴在楼栋大堂的《温馨提示》，告知业主因维修需要暂停电梯。语气要诚恳、专业，包含致歉、维修时间（明天上午）、注意事项（走货梯）。",
          'notice'
        );
        break;
      case 'legal':
        callAI(
          `投诉内容：${order.content} (电梯异响，员工推诿)。`,
          `你是一位物业行业法律顾问。请依据《民法典》进行法律分析。
           请严格遵守以下输出格式：
           #### 1. 🔍 法律风险识别
           * **(风险点1)**：(详细法律分析)
           * **(风险点2)**：(详细法律分析)
           #### 2. 🛡️ 合规避坑建议
           1. (建议1)
           2. (建议2)`,
          'legal'
        );
        break;
      case 'detail':
        setSelectedWorkOrder(order);
        setModalType('detail');
        setAiResult("");
        setShowModal(true);
        break;
      case 'compliance':
        setSelectedWorkOrder(order);
        setModalType('compliance');
        setAiResult("");
        setShowModal(true);
        break;
      case 'analyze':
        handleAction('task', order);
        break;
      case 'dispatch':
        if (window.confirm(`确定要将工单 #${order.id} 派发给 ${order.employeeName} 吗？`)) {
          // 优化：不再使用沉重的 AI 加载弹窗，直接完成派发
          alert(`工单 #${order.id} 已成功派发给 ${order.employeeName}！`);
        }
        break;
    }
  };

  // 10. 处理语音上传成功
  const handleUploadSuccess = (data: { 
    transcript: string; 
    url: string; 
    analysis: any 
  }) => {
    // 创建一个新的临时工单用于展示
    const newOrder: WorkOrder = {
      id: Date.now(),
      employeeName: currentEmployee?.name || "AI 助手",
      type: "语音导入",
      title: data.analysis.summary || "新导入语音分析",
      content: data.transcript,
      full_dialogue: data.transcript,
      sentiment: data.analysis.sentiment,
      score: data.analysis.score,
      keywords: data.analysis.keywords,
      audio: data.url,
      priority: data.analysis.score < 40 ? "high" : "medium",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      // 保存完整的分析结果供详情查看
      sop_analysis: data.analysis.service_audit?.sop_compliance || {
        compliance_score: 0,
        standard_greeting: false,
        safety_reminder: false,
        service_confirmation: false
      }
    };

    setWorkOrders(prev => [newOrder, ...prev]);
    setSelectedWorkOrder(newOrder);

    // 动态模拟轨迹
    if (currentEmployee) {
      setEmployees(prev => prev.map(emp => {
        if (emp.id === currentEmployee.id) {
          const newPos = { 
            x: Math.max(10, Math.min(90, (emp.currentPos?.x || 50) + (Math.random() * 20 - 10))),
            y: Math.max(10, Math.min(90, (emp.currentPos?.y || 50) + (Math.random() * 20 - 10)))
          };
          return {
            ...emp,
            currentPos: newPos,
            trajectory: [...(emp.trajectory || []), { ...newPos, time: '现在', label: '语音上报位置' }]
          };
        }
        return emp;
      }));
    }
    
    // 触发仪表盘数据重计算
    setEmotionData(prev => {
      return prev.map(item => {
        if (item.name === data.analysis.sentiment) {
          return { ...item, value: item.value + 1 };
        }
        return item;
      });
    });

    if (stats) {
      setStats({
        ...stats,
        summary: {
          ...stats.summary,
          total_orders: stats.summary.total_orders + 1,
          customer_satisfaction: Math.round((stats.summary.customer_satisfaction * stats.summary.total_orders + data.analysis.score) / (stats.summary.total_orders + 1))
        }
      });
    }
    
    // 自动打开 AI 分析弹窗，传递完整的分析 JSON
    setAiResult(JSON.stringify(data.analysis));
    setModalType('speech');
    setShowModal(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 font-sans overflow-hidden selection:bg-blue-500/30 relative">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-600/10 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute inset-0 bg-repeat opacity-[0.03] pointer-events-none mix-blend-overlay" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}></div>
        <div className="absolute inset-0" style={{ 
          backgroundImage: `linear-gradient(to right, #1e293b 1px, transparent 1px), linear-gradient(to bottom, #1e293b 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
          maskImage: 'radial-gradient(circle at center, black, transparent 80%)',
          opacity: 0.2
        }}></div>
      </div>

      <div className="relative z-10 flex flex-col h-[calc(100vh-32px)]">
        <Header 
          currentTime={currentTime} 
          onGenerateReport={() => handleAction('report', null)} 
          onUploadSuccess={handleUploadSuccess}
        />

        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-4"></div>
            <p className="text-slate-400 font-bold animate-pulse">系统初始化中...</p>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="bg-rose-500/10 border border-rose-500/20 p-8 rounded-3xl text-center max-w-md">
              <div className="w-16 h-16 bg-rose-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-rose-500 text-2xl">!</span>
              </div>
              <h3 className="text-rose-400 font-black mb-2">数据加载失败</h3>
              <p className="text-slate-500 text-sm mb-6">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-black transition-all"
              >
                重试加载
              </button>
            </div>
          </div>
        ) : (
          <main className="grid grid-cols-12 gap-4 flex-1 min-h-0 mb-4">
            <StatsSidebar 
              emotionData={emotionData} 
              stats={stats}
              onSentimentClick={setFilterSentiment}
              activeSentiment={filterSentiment}
            />
            
            <TrajectoryMap 
              employees={employees} 
              currentEmployee={currentEmployee} 
              onEmployeeSelect={setCurrentEmployee} 
            />

            <AIIntelligenceHub 
              workOrders={pagedWorkOrders} 
              selectedWorkOrder={selectedWorkOrder} 
              onSelectWorkOrder={setSelectedWorkOrder}
              onAction={handleAction}
              activeSentiment={filterSentiment}
              currentPage={currentPage}
              totalPages={Math.ceil(filteredWorkOrders.length / pageSize)}
              onPageChange={setCurrentPage}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              priorityFilter={priorityFilter}
              onPriorityChange={setPriorityFilter}
            />
          </main>
        )}
      </div>

      <AIModal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        isLoading={isAiLoading} 
        modalType={modalType} 
        aiResult={aiResult} 
        workOrder={selectedWorkOrder}
      />
    </div>
  );
};

export default App;
