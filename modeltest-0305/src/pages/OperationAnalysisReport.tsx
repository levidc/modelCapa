import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/Dialog';
import { Checkbox } from '../components/ui/Checkbox';
import { FileText, Plus, Download, Search, Activity, AlertTriangle, Server, Database, BrainCircuit, MessageSquare, Cloud, ArrowRight, Sparkles, Calendar, User, Upload, PieChart, BarChart } from 'lucide-react';
import { cn } from '../lib/utils';
import ReactECharts from 'echarts-for-react';

// Types
interface Report {
  id: string;
  title: string;
  summary: string;
  generatedAt: string;
  status: 'Generating' | 'Completed' | 'Failed';
  sources: string;
  alertCount: number;
  timeRange: string;
}

// Mock Data
const initialReports: Report[] = [
  {
    id: 'RPT-20231201',
    title: '12月第一周平台运行周报',
    summary: '本周平台整体运行平稳，模型服务调用量环比增长15%。发现3次资源水位告警，已自动扩容解决。敏感问答拦截率99.8%。',
    generatedAt: '2023-12-08 09:00:00',
    status: 'Completed',
    sources: '平台用户操作日志',
    alertCount: 3,
    timeRange: '2023-12-01 至 2023-12-07'
  },
  {
    id: 'RPT-20231124',
    title: '11月第四周平台运行周报',
    summary: '系统负载较低，无重大异常。智能体服务响应延迟略有增加，建议优化数据库索引。',
    generatedAt: '2023-12-01 09:00:00',
    status: 'Completed',
    sources: '智能体运行日志',
    alertCount: 0,
    timeRange: '2023-11-24 至 2023-11-30'
  }
];

const logSources = [
  { id: 'user_ops', name: '平台用户操作日志', icon: User },
  { id: 'compute_monitor', name: '算力监控日志采集', icon: Server },
  { id: 'model_service', name: '模型服务调用日志', icon: BrainCircuit },
  { id: 'agent_service', name: '智能体服务调用日志', icon: MessageSquare },
  { id: 'agent_runtime', name: '智能体运行日志采集', icon: Activity },
  { id: 'model_sync_deploy', name: '模型同步下发日志记录', icon: Cloud },
  { id: 'data_feedback', name: '数据回流推送日志', icon: Database },
];



const OperationAnalysisReport: React.FC = () => {
  const [reports, setReports] = useState<Report[]>(initialReports);
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [newReportTitle, setNewReportTitle] = useState('');
  const [selectedSource, setSelectedSource] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Time Dimension State
  const [timeDimension, setTimeDimension] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [selectedDate, setSelectedDate] = useState('');

  // Report Details State
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const handleSourceSelect = (sourceName: string) => {
    setSelectedSource(sourceName);
  };

  const handleGenerateReport = () => {
    setIsGenerating(true);
    
    // Determine time range string based on selection
    let rangeStr = '';
    if (timeDimension === 'daily') rangeStr = selectedDate;
    else if (timeDimension === 'weekly') rangeStr = `${selectedDate} (自然周)`;
    else rangeStr = `${selectedDate} (自然月)`;

    // Simulate AI summary generation
    setTimeout(() => {
      const newReport: Report = {
        id: `RPT-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${Math.floor(Math.random()*100)}`,
        title: newReportTitle || `平台运行分析报告 ${new Date().toLocaleDateString()}`,
        summary: '正在生成智能摘要...', // Placeholder
        generatedAt: new Date().toLocaleString(),
        status: 'Generating',
        sources: selectedSource,
        alertCount: Math.floor(Math.random() * 5),
        timeRange: rangeStr
      };
      
      setReports([newReport, ...reports]);
      setIsGenerateOpen(false);
      setNewReportTitle('');
      setSelectedSource('');
      setSelectedDate('');
      setIsGenerating(false);

      // Simulate completion
      setTimeout(() => {
        setReports(prev => prev.map(r => r.id === newReport.id ? {
          ...r,
          status: 'Completed',
          summary: `基于 ${r.sources} 数据源的分析：本周期（${r.timeRange}）内系统核心指标正常。整体服务可用性 99.9%。`
        } : r));
      }, 2000);

    }, 1500);
  };

  const openReportDetails = (report: Report) => {
    setSelectedReport(report);
    setIsDetailsOpen(true);
  };

  // Chart Options
  const getTrendOption = () => ({
    title: { text: '服务调用趋势', left: 'center', textStyle: { fontSize: 14 } },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
    yAxis: { type: 'value' },
    series: [{ data: [820, 932, 901, 934, 1290, 1330, 1320], type: 'line', smooth: true, name: '调用量', itemStyle: { color: '#6366f1' } }]
  });

  const getPieOption = () => ({
    title: { text: '告警类型分布', left: 'center', textStyle: { fontSize: 14 } },
    tooltip: { trigger: 'item' },
    series: [{
      type: 'pie', radius: '60%',
      data: [
        { value: 1048, name: '资源告警' },
        { value: 735, name: '同步异常' },
        { value: 580, name: '敏感拦截' },
      ],
      emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } }
    }]
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">运行分析报告</h1>
        <p className="text-muted-foreground mt-1">
          基于多维日志数据，生成平台运行状态分析报告
        </p>
      </div>

      <div className="flex justify-between items-center">
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input placeholder="搜索报告标题..." className="pl-9" />
        </div>
        
        <Dialog open={isGenerateOpen} onOpenChange={setIsGenerateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
              <Sparkles className="w-4 h-4 mr-2" /> 生成新报告
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>配置分析报告生成策略</DialogTitle>
              <DialogDescription>
                选择时间维度及分析日志源，系统将自动聚合数据并生成分析报告。
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid gap-6 py-4">
              {/* Time Dimension Selection */}
              <div className="space-y-3">
                <Label>时间维度</Label>
                <div className="flex items-center gap-4">
                  <div className="flex rounded-md border overflow-hidden">
                    <button 
                      className={cn("px-4 py-2 text-sm transition-colors hover:bg-gray-50", timeDimension === 'daily' ? "bg-indigo-50 text-indigo-700 font-medium" : "bg-white text-gray-700")}
                      onClick={() => setTimeDimension('daily')}
                    >
                      按日
                    </button>
                    <div className="w-px bg-gray-200"></div>
                    <button 
                      className={cn("px-4 py-2 text-sm transition-colors hover:bg-gray-50", timeDimension === 'weekly' ? "bg-indigo-50 text-indigo-700 font-medium" : "bg-white text-gray-700")}
                      onClick={() => setTimeDimension('weekly')}
                    >
                      按周
                    </button>
                    <div className="w-px bg-gray-200"></div>
                    <button 
                      className={cn("px-4 py-2 text-sm transition-colors hover:bg-gray-50", timeDimension === 'monthly' ? "bg-indigo-50 text-indigo-700 font-medium" : "bg-white text-gray-700")}
                      onClick={() => setTimeDimension('monthly')}
                    >
                      按月
                    </button>
                  </div>
                  <Input 
                    type={timeDimension === 'daily' ? 'date' : timeDimension === 'weekly' ? 'week' : 'month'} 
                    className="w-48"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label>报告标题</Label>
                <Input 
                  value={newReportTitle} 
                  onChange={(e) => setNewReportTitle(e.target.value)} 
                  placeholder={`例如：${new Date().getMonth() + 1}月运行月报`} 
                />
              </div>

              <div className="space-y-3">
                <Label>日志数据源 (单选)</Label>
                <div className="grid grid-cols-2 gap-3">
                  {logSources.map(source => (
                    <div key={source.id} className="flex items-center space-x-2 border p-3 rounded-md hover:bg-gray-50 cursor-pointer" onClick={() => handleSourceSelect(source.name)}>
                      <Checkbox checked={selectedSource === source.name} onCheckedChange={() => handleSourceSelect(source.name)} id={source.id} />
                      <div className="flex items-center gap-2 cursor-pointer">
                        <source.icon className="w-4 h-4 text-gray-500" />
                        <label htmlFor={source.id} className="text-sm font-medium leading-none cursor-pointer">
                          {source.name}
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>


            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsGenerateOpen(false)}>取消</Button>
              <Button onClick={handleGenerateReport} disabled={isGenerating || !selectedSource || !selectedDate}>
                {isGenerating ? '生成中...' : '开始生成报告'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6">
        {reports.map((report) => (
          <Card key={report.id} className="overflow-hidden transition-all hover:shadow-md">
            <CardHeader className="bg-gray-50/50 pb-4">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <CardTitle className="text-xl flex items-center gap-2">
                    {report.title}
                    {report.status === 'Generating' && <span className="text-xs font-normal px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full animate-pulse">生成中</span>}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-4">
                    <span>生成时间: {report.generatedAt}</span>
                    <span>ID: {report.id}</span>
                    {report.timeRange && <span className="flex items-center gap-1 bg-white px-2 py-0.5 rounded border"><Calendar className="w-3 h-3"/> {report.timeRange}</span>}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Dialog open={isDetailsOpen && selectedReport?.id === report.id} onOpenChange={(open) => {
                    setIsDetailsOpen(open);
                    if (!open) setSelectedReport(null);
                    else setSelectedReport(report);
                  }}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" disabled={report.status !== 'Completed'} onClick={() => openReportDetails(report)}>
                        <FileText className="w-4 h-4 mr-2" /> 查看详情
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
                      <DialogHeader>
                        <DialogTitle>{report.title}</DialogTitle>
                        <DialogDescription>
                          报告周期：{report.timeRange} | 数据源：{report.sources}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="flex-1 overflow-y-auto py-4 space-y-6 pr-2">
                        {/* Summary Section */}
                        {/* <div className="bg-purple-50 border border-purple-100 p-4 rounded-lg">
                          <h3 className="text-purple-900 font-semibold flex items-center gap-2 mb-2">
                            <Sparkles className="w-4 h-4" /> 智能总结
                          </h3>
                          <p className="text-purple-800 text-sm leading-relaxed">{report.summary}</p>
                        </div> */}

                        {/* Key Metrics Grid */}
                        <div className="grid grid-cols-4 gap-4">
                          <div className="bg-gray-50 p-4 rounded border text-center">
                            <div className="text-xs text-gray-500 mb-1">总调用次数</div>
                            <div className="text-2xl font-bold text-gray-900">1.2M</div>
                            <div className="text-xs text-green-600 flex items-center justify-center gap-1">↑ 12% <span className="text-gray-400">环比</span></div>
                          </div>
                          <div className="bg-gray-50 p-4 rounded border text-center">
                            <div className="text-xs text-gray-500 mb-1">平均响应时间</div>
                            <div className="text-2xl font-bold text-gray-900">245ms</div>
                            <div className="text-xs text-green-600 flex items-center justify-center gap-1">↓ 5% <span className="text-gray-400">优化</span></div>
                          </div>
                          <div className="bg-gray-50 p-4 rounded border text-center">
                            <div className="text-xs text-gray-500 mb-1">系统可用性</div>
                            <div className="text-2xl font-bold text-gray-900">99.98%</div>
                            <div className="text-xs text-gray-400">达标</div>
                          </div>
                        </div>

                        {/* Charts Section */}
                        {/* Preview Removed */}
                        
                        {/* Detailed Logs List */}
                        <div className="space-y-2">
                          <h3 className="font-semibold text-sm flex items-center gap-2">
                            <Activity className="w-4 h-4" /> 关键事件日志
                          </h3>
                          <div className="border rounded-md divide-y text-sm">
                            <div className="p-3 flex items-center justify-between hover:bg-gray-50">
                              <span className="font-mono text-gray-500 text-xs">2023-12-05 10:23:45</span>
                              <span className="flex-1 mx-4">资源水位告警：GPU-03 显存使用率超过 90%</span>
                              <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded text-xs">Warning</span>
                            </div>
                            <div className="p-3 flex items-center justify-between hover:bg-gray-50">
                              <span className="font-mono text-gray-500 text-xs">2023-12-04 14:15:22</span>
                              <span className="flex-1 mx-4">模型服务调用峰值检测：并发数达到 500 QPS</span>
                              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">Info</span>
                            </div>
                            <div className="p-3 flex items-center justify-between hover:bg-gray-50">
                              <span className="font-mono text-gray-500 text-xs">2023-12-03 09:10:05</span>
                              <span className="flex-1 mx-4">敏感问答拦截：拦截到政治敏感词汇</span>
                              <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-xs">Block</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <DialogFooter className="border-t pt-4">
                        <Button onClick={() => setIsDetailsOpen(false)}>关闭</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {/* <div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    智能总结归纳
                  </h4>
                  <div className={cn(
                    "p-4 rounded-lg text-sm leading-relaxed",
                    report.status === 'Generating' ? "bg-gray-100 text-gray-400 animate-pulse" : "bg-purple-50 text-purple-900 border border-purple-100"
                  )}>
                    {report.summary}
                  </div>
                </div> */}
                
                <div className="flex items-center justify-between text-sm text-gray-500 pt-2">
                  <div className="flex gap-4">
                    <span className="flex items-center gap-1">
                      <Database className="w-4 h-4" /> 数据源: {report.sources}
                    </span>
                    {/* <span className="flex items-center gap-1">
                      <AlertTriangle className="w-4 h-4 text-orange-500" /> 告警事件: {report.alertCount} 个
                    </span> */}
                  </div>
                  {/* <div className="flex gap-2">
                    {report.sources.slice(0, 3).map((s, i) => (
                      <span key={i} className="px-2 py-1 bg-gray-100 rounded text-xs">{s}</span>
                    ))}
                    {report.sources.length > 3 && <span className="text-xs self-center">...</span>}
                  </div> */}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default OperationAnalysisReport;
