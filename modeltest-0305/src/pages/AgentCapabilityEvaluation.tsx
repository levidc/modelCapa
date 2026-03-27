import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/Dialog';
import { Switch } from '../components/ui/Switch';
import { Checkbox } from '../components/ui/Checkbox';
import { Plus, Upload, Play, FileText, CheckCircle, Clock, Search, Download, Edit2, AlertCircle, FileSpreadsheet, Bot, User, Building, Calendar, RefreshCcw, Save } from 'lucide-react';
import { cn } from '../lib/utils';
import ReactECharts from 'echarts-for-react';

// Types
interface EvalSet {
  id: string;
  name: string;
  description: string;
  itemCount: number;
  format: 'xlsx' | 'xls';
  uploadTime: string;
  type: 'image-text-match' | 'image-generation' | 'image-understanding' | 'rft';
}

interface EvalTask {
  id: string;
  agentName: string;
  type: 'Objective' | 'Subjective';
  evalSetId: string;
  status: 'Pending' | 'Running' | 'Completed' | 'Failed' | 'Waiting Confirmation';
  startTime: string;
  score?: number;
  unit: string; // Construction unit
  metrics: string[]; // e.g., ['Intent Accuracy', 'Response Time']
  schedule: 'Once' | 'Daily' | 'Weekly';
  retryCount: number;
}

// Mock Data
const initialEvalSets: EvalSet[] = [
  { id: 'SET-001', name: '客服语义理解测试集', description: '包含1000条客户咨询问答对，用于测试意图识别准确率', itemCount: 1000, format: 'xlsx', uploadTime: '2023-12-01', type: 'image-text-match' },
  { id: 'SET-002', name: '电力设备故障诊断题库', description: '变压器与断路器故障排查标准问答', itemCount: 500, format: 'xls', uploadTime: '2023-11-20', type: 'image-text-match' },
];

const initialTasks: EvalTask[] = [
  { 
    id: 'TASK-001', 
    agentName: '智能客服助手V1', 
    type: 'Objective', 
    evalSetId: 'SET-001', 
    status: 'Completed', 
    startTime: '2023-12-05 10:00', 
    score: 92.5, 
    unit: '研发中心',
    metrics: ['意图识别准确率', '实体抽取F1值'],
    schedule: 'Once',
    retryCount: 0
  },
  { 
    id: 'TASK-002', 
    agentName: '运维专家Bot', 
    type: 'Subjective', 
    evalSetId: 'SET-002', 
    status: 'Waiting Confirmation', 
    startTime: '2023-12-06 14:30', 
    unit: '运检部',
    metrics: ['回复专业性', '安全合规性'],
    schedule: 'Weekly',
    retryCount: 1
  },
];

const availableAgents = [
  '智能客服助手V1',
  '运维专家Bot',
  '调度辅助系统',
  '安监合规助手',
  '营销咨询机器人'
];

const availableMetrics = [
  '响应耗时',
  '知识准确性'
];

const AgentCapabilityEvaluation: React.FC = () => {
  const [activeTab, setActiveTab] = useState('eval-sets');
  
  // State for Evaluation Sets
  const [evalSets, setEvalSets] = useState<EvalSet[]>(initialEvalSets);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [newSetName, setNewSetName] = useState('');
  const [newSetDesc, setNewSetDesc] = useState('');
  const [editingSet, setEditingSet] = useState<EvalSet | null>(null);

  // State for Tasks
  const [tasks, setTasks] = useState<EvalTask[]>(initialTasks);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  
  // Task Form State
  const [newTaskAgent, setNewTaskAgent] = useState('');
  const [newTaskUnit, setNewTaskUnit] = useState(''); // Added Construction Unit
  const [newTaskType, setNewTaskType] = useState<'Objective' | 'Subjective'>('Objective');
  const [newTaskSet, setNewTaskSet] = useState('');
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  const [scheduleType, setScheduleType] = useState<'Once' | 'Daily' | 'Weekly'>('Once');
  const [enableRetry, setEnableRetry] = useState(false);
  const [retryCount, setRetryCount] = useState(1);

  // State for Records/Reports
  const [filterAgent, setFilterAgent] = useState('');
  const [filterUnit, setFilterUnit] = useState(''); // Added Unit Filter
  const [filterStartDate, setFilterStartDate] = useState(''); // Added Start Date Filter
  const [filterEndDate, setFilterEndDate] = useState(''); // Added End Date Filter
  const [selectedTaskForReport, setSelectedTaskForReport] = useState<EvalTask | null>(null);
  const [isReportOpen, setIsReportOpen] = useState(false);
  
  // State for Manual Confirmation
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [selectedTaskForConfirm, setSelectedTaskForConfirm] = useState<EvalTask | null>(null);
  const [manualScore, setManualScore] = useState<number>(0);
  const [manualComments, setManualComments] = useState('');

  // Handlers
  const handleUploadSet = () => {
    const newSet: EvalSet = {
      id: `SET-${Date.now()}`,
      name: newSetName,
      description: newSetDesc,
      itemCount: Math.floor(Math.random() * 500) + 100,
      format: 'xlsx',
      uploadTime: new Date().toISOString().split('T')[0],
      type: 'image-text-match'
    };
    setEvalSets([newSet, ...evalSets]);
    setIsUploadDialogOpen(false);
    setNewSetName('');
    setNewSetDesc('');
  };

  const handleUpdateSet = () => {
    if (!editingSet) return;
    setEvalSets(evalSets.map(s => s.id === editingSet.id ? { ...s, name: newSetName, description: newSetDesc } : s));
    setEditingSet(null);
    setNewSetName('');
    setNewSetDesc('');
    setIsUploadDialogOpen(false);
  };

  const openEditSet = (set: EvalSet) => {
    setEditingSet(set);
    setNewSetName(set.name);
    setNewSetDesc(set.description);
    setIsUploadDialogOpen(true);
  };

  const handleMetricToggle = (metric: string) => {
    setSelectedMetrics(prev => 
      prev.includes(metric) 
        ? prev.filter(m => m !== metric)
        : [...prev, metric]
    );
  };

  const handleCreateTask = () => {
    const newTask: EvalTask = {
      id: `TASK-${Date.now()}`,
      agentName: newTaskAgent,
      type: newTaskType,
      evalSetId: newTaskSet,
      status: 'Running',
      startTime: new Date().toLocaleString(),
      unit: '当前用户单位',
      metrics: selectedMetrics,
      schedule: scheduleType,
      retryCount: enableRetry ? retryCount : 0
    };
    setTasks([newTask, ...tasks]);
    setIsCreateTaskOpen(false);
    
    // Reset Form
    setNewTaskAgent('');
    setNewTaskSet('');
    setSelectedMetrics([]);
    setScheduleType('Once');
    setEnableRetry(false);
    setRetryCount(1);
    
    // Simulate auto completion for Objective tasks
    if (newTaskType === 'Objective') {
      setTimeout(() => {
        setTasks(prev => prev.map(t => t.id === newTask.id ? { ...t, status: 'Completed', score: Math.floor(Math.random() * 20) + 80 } : t));
      }, 3000);
    } else {
       // Simulate waiting for manual confirm
       setTimeout(() => {
        setTasks(prev => prev.map(t => t.id === newTask.id ? { ...t, status: 'Waiting Confirmation' } : t));
      }, 3000);
    }
  };

  const openManualConfirm = (task: EvalTask) => {
    setSelectedTaskForConfirm(task);
    setManualScore(85); // Default suggested score
    setManualComments('');
    setIsConfirmDialogOpen(true);
  };

  const handleSaveManualConfirm = () => {
    if (!selectedTaskForConfirm) return;
    
    setTasks(tasks.map(t => t.id === selectedTaskForConfirm.id ? { 
      ...t, 
      status: 'Completed', 
      score: manualScore 
    } : t));
    
    setIsConfirmDialogOpen(false);
    
    // Show success message or auto-open report could be added here
    // For now, we simulate user wanting to download report immediately by setting report dialog
    // In a real flow, user might just see "Completed" status and click report themselves.
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-700';
      case 'Running': return 'bg-blue-100 text-blue-700 animate-pulse';
      case 'Failed': return 'bg-red-100 text-red-700';
      case 'Waiting Confirmation': return 'bg-orange-100 text-orange-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getRadarOption = () => {
    return {
      radar: {
        indicator: [
          { name: '意图识别', max: 100 },
          { name: '多轮对话', max: 100 },
          { name: '知识准确性', max: 100 },
          { name: '安全性', max: 100 },
          { name: '响应速度', max: 100 },
        ],
        radius: '70%',
      },
      series: [
        {
          name: '能力维度分析',
          type: 'radar',
          data: [
            {
              value: [90, 85, 95, 98, 88],
              name: '本次评测',
              areaStyle: {
                color: 'rgba(59, 130, 246, 0.2)'
              },
              lineStyle: {
                color: '#3b82f6'
              },
              itemStyle: {
                color: '#3b82f6'
              }
            }
          ]
        }
      ]
    };
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">智能体能力评测</h1>
        <p className="text-muted-foreground mt-1">
          管理评测数据集，创建自动化与主观评测任务，生成多维度能力分析报告
        </p>
      </div>

      <Tabs defaultValue="eval-sets" value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6 max-w-[600px]">
          <TabsTrigger value="eval-sets" className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4" />
            评测集管理
          </TabsTrigger>
          <TabsTrigger value="tasks" className="flex items-center gap-2">
            <Play className="w-4 h-4" />
            评测任务创建
          </TabsTrigger>
          <TabsTrigger value="records" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            评测记录与报告
          </TabsTrigger>
        </TabsList>

        {/* --- Tab 1: Evaluation Sets --- */}
        <TabsContent value="eval-sets" className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input placeholder="搜索评测集名称..." className="pl-9" />
            </div>
            <Dialog open={isUploadDialogOpen} onOpenChange={(open) => {
              setIsUploadDialogOpen(open);
              if (!open) {
                setEditingSet(null);
                setNewSetName('');
                setNewSetDesc('');
              }
            }}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Upload className="w-4 h-4 mr-2" /> 上传评测集
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingSet ? '编辑评测集信息' : '上传新评测集'}</DialogTitle>
                  <DialogDescription>
                    {editingSet ? '修改评测集的显示名称和描述。' : '支持上传 xlsx/xls 格式的问答对文件，用于智能体能力测试。'}
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label>评测集名称</Label>
                    <Input value={newSetName} onChange={(e) => setNewSetName(e.target.value)} placeholder="输入评测集名称" />
                  </div>
                  <div className="grid gap-2">
                    <Label>描述</Label>
                    <Input value={newSetDesc} onChange={(e) => setNewSetDesc(e.target.value)} placeholder="输入描述信息" />
                  </div>
                  {!editingSet && (
                    <div className="grid gap-2">
                      <Label>文件上传</Label>
                      <div className="border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center text-gray-500 hover:bg-gray-50 cursor-pointer">
                        <Upload className="w-8 h-8 mb-2" />
                        <span className="text-sm">点击选择或拖拽 xlsx 文件至此</span>
                        <span className="text-xs text-gray-400 mt-1">支持最大 50MB</span>
                      </div>
                    </div>
                  )}
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsUploadDialogOpen(false)}>取消</Button>
                  <Button onClick={editingSet ? handleUpdateSet : handleUploadSet} disabled={!newSetName}>
                    {editingSet ? '保存修改' : '确认上传'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {evalSets.map((set) => (
              <Card key={set.id} className="hover:shadow-md transition-shadow group">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg font-bold truncate pr-4">{set.name}</CardTitle>
                    <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => openEditSet(set)}>
                      <Edit2 className="w-4 h-4 text-gray-500" />
                    </Button>
                  </div>
                  <CardDescription className="line-clamp-2 h-10">{set.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-gray-400">
                    ID: {set.id}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    {set.uploadTime}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* --- Tab 2: Evaluation Tasks --- */}
        <TabsContent value="tasks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>新建评测任务</CardTitle>
              <CardDescription>配置智能体与评测集，启动自动化或人工评测流程。</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Basic Info */}
                <div className="lg:col-span-2 space-y-8">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>智能体名称</Label>
                      <select 
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        value={newTaskAgent}
                        onChange={(e) => setNewTaskAgent(e.target.value)}
                      >
                        <option value="">请选择待评测智能体...</option>
                        {availableAgents.map(agent => (
                          <option key={agent} value={agent}>{agent}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label>建设单位</Label>
                      <Input 
                        placeholder="请输入建设单位名称..."
                        value={newTaskUnit}
                        onChange={(e) => setNewTaskUnit(e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <Label>评测方式</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <div 
                        className={cn(
                          "border rounded-xl p-4 cursor-pointer hover:bg-gray-50 flex items-start gap-3 transition-all",
                          newTaskType === 'Objective' ? "border-blue-500 bg-blue-50/50 ring-1 ring-blue-500" : "border-gray-200"
                        )}
                        onClick={() => setNewTaskType('Objective')}
                      >
                        <div className={cn("p-2 rounded-lg", newTaskType === 'Objective' ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-500")}>
                          <Bot className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-medium text-sm text-gray-900">客观自动评测</div>
                          <div className="text-xs text-gray-500 mt-1">基于预设标准答案自动打分，适用于问答准确性测试</div>
                        </div>
                      </div>
                      <div 
                        className={cn(
                          "border rounded-xl p-4 cursor-pointer hover:bg-gray-50 flex items-start gap-3 transition-all",
                          newTaskType === 'Subjective' ? "border-purple-500 bg-purple-50/50 ring-1 ring-purple-500" : "border-gray-200"
                        )}
                        onClick={() => setNewTaskType('Subjective')}
                      >
                        <div className={cn("p-2 rounded-lg", newTaskType === 'Subjective' ? "bg-purple-100 text-purple-600" : "bg-gray-100 text-gray-500")}>
                          <User className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-medium text-sm text-gray-900">主观人工评测</div>
                          <div className="text-xs text-gray-500 mt-1">人工专家介入评分与审核，适用于复杂场景能力评估</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>选择评测集</Label>
                    <select 
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      value={newTaskSet}
                      onChange={(e) => setNewTaskSet(e.target.value)}
                    >
                      <option value="">请选择...</option>
                      {evalSets.map(set => (
                        <option key={set.id} value={set.id}>{set.name} ({set.itemCount}条)</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                {/* Right Column: Advanced Config */}
                <div className="space-y-6 lg:border-l lg:pl-8">
                  <div className="space-y-2">
                     <Label>评测指标配置</Label>
                     <div className="grid grid-cols-2 gap-2 bg-gray-50 p-3 rounded-lg border">
                        {availableMetrics.map(metric => (
                          <div key={metric} className="flex items-center space-x-2">
                            <Checkbox 
                              id={`metric-${metric}`} 
                              checked={selectedMetrics.includes(metric)}
                              onCheckedChange={() => handleMetricToggle(metric)}
                            />
                            <label htmlFor={`metric-${metric}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                              {metric}
                            </label>
                          </div>
                        ))}
                     </div>
                  </div>

                  <div className="space-y-2">
                    <Label>执行策略</Label>
                    <div className="bg-gray-50 p-4 rounded-lg border space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <span className="text-sm">定时任务设置</span>
                        </div>
                        <select 
                          className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                          value={scheduleType}
                          onChange={(e) => setScheduleType(e.target.value as any)}
                        >
                          <option value="Once">仅执行一次</option>
                          <option value="Daily">每天执行</option>
                          <option value="Weekly">每周执行</option>
                        </select>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                        <div className="flex items-center gap-2">
                          <RefreshCcw className="w-4 h-4 text-gray-500" />
                          <span className="text-sm">失败重跑机制</span>
                        </div>
                        <Switch checked={enableRetry} onCheckedChange={setEnableRetry} />
                      </div>
                      
                      {enableRetry && (
                        <div className="flex items-center justify-end gap-2 animate-in fade-in slide-in-from-top-1">
                          <span className="text-xs text-gray-500">重试次数:</span>
                          <Input 
                            type="number" 
                            className="h-7 w-16 text-center" 
                            min={1} 
                            max={5}
                            value={retryCount}
                            onChange={(e) => setRetryCount(parseInt(e.target.value))}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-2">
                    <Button 
                      className="w-full" 
                      onClick={handleCreateTask}
                      disabled={!newTaskAgent || !newTaskSet || selectedMetrics.length === 0}
                    >
                      <Play className="w-4 h-4 mr-2" />
                      开始评测任务
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* --- Tab 3: Records & Reports --- */}
        <TabsContent value="records" className="space-y-4">
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="按智能体名称筛选..." 
                className="pl-9" 
                value={filterAgent}
                onChange={(e) => setFilterAgent(e.target.value)}
              />
            </div>
            <div className="relative flex-1 max-w-sm">
              <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="按建设单位筛选..." 
                className="pl-9" 
                value={filterUnit}
                onChange={(e) => setFilterUnit(e.target.value)}
              />
            </div>
            <div className="relative flex items-center gap-2">
              <span className="text-sm text-gray-500 whitespace-nowrap">开始时间:</span>
              <Input 
                type="date"
                className="w-40"
                value={filterStartDate}
                onChange={(e) => setFilterStartDate(e.target.value)}
              />
              <span className="text-sm text-gray-500">-</span>
              <Input 
                type="date"
                className="w-40"
                value={filterEndDate}
                onChange={(e) => setFilterEndDate(e.target.value)}
              />
            </div>
          </div>

          <Card>
            <div className="relative w-full overflow-auto">
              <table className="w-full caption-bottom text-sm">
                <thead className="[&_tr]:border-b">
                  <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">任务ID</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">智能体名称</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">评测方式</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">调度策略</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">开始时间</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">状态</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">准确性(%)</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">整体响应耗时(ms)</th>
                    <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">操作</th>
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  {tasks
                    .filter(t => {
                      const matchesAgent = t.agentName.toLowerCase().includes(filterAgent.toLowerCase());
                      const matchesUnit = t.unit?.toLowerCase().includes(filterUnit.toLowerCase()) || !filterUnit;
                      const taskDate = new Date(t.startTime.split(' ')[0]);
                      const matchesStartDate = !filterStartDate || taskDate >= new Date(filterStartDate);
                      const matchesEndDate = !filterEndDate || taskDate <= new Date(filterEndDate);
                      return matchesAgent && matchesUnit && matchesStartDate && matchesEndDate;
                    })
                    .map((task) => (
                    <tr key={task.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                      <td className="p-4 align-middle font-mono text-xs">{task.id}</td>
                      <td className="p-4 align-middle font-medium">{task.agentName}</td>
                      <td className="p-4 align-middle">
                        {task.type === 'Objective' ? '客观自动' : '主观人工'}
                      </td>
                      <td className="p-4 align-middle text-xs text-gray-500">
                        {task.schedule === 'Once' ? '单次' : task.schedule === 'Daily' ? '每日' : '每周'}
                        {task.retryCount > 0 && ` (重试:${task.retryCount})`}
                      </td>
                      <td className="p-4 align-middle text-gray-500">{task.startTime}</td>
                      <td className="p-4 align-middle">
                        <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-medium", getStatusColor(task.status))}>
                          {task.status === 'Waiting Confirmation' ? '待人工确认' : 
                           task.status === 'Running' ? '评测中' : 
                           task.status === 'Completed' ? '已完成' : '失败'}
                        </span>
                      </td>
                      <td className="p-4 align-middle font-bold text-gray-700">
                        {task.score ? `${task.score}` : '-'}
                      </td>
                      <td className="p-4 align-middle flex items-center gap-2">
                        <Clock className="w-3 h-3 text-gray-400" /> {task.status === 'Completed' ? '120' : '-'}
                      </td>
                      <td className="p-4 align-middle text-right space-x-2">
                        {task.status === 'Waiting Confirmation' && (
                          <Dialog open={isConfirmDialogOpen && selectedTaskForConfirm?.id === task.id} onOpenChange={(open) => {
                             setIsConfirmDialogOpen(open);
                             if (!open) setSelectedTaskForConfirm(null);
                             else openManualConfirm(task);
                          }}>
                            <DialogTrigger asChild>
                               <Button size="sm" variant="outline" className="text-orange-600 border-orange-200">
                                 <CheckCircle className="w-3 h-3 mr-1" /> 确认
                               </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[800px]">
                              <DialogHeader>
                                <DialogTitle>主观评测结果确认</DialogTitle>
                                <DialogDescription>
                                  请对任务 {task.id} 的主观评测结果进行人工打分与确认。
                                </DialogDescription>
                              </DialogHeader>
                              <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                  <Label>评测结果对比列表</Label>
                                  <div className="border rounded-md overflow-hidden">
                                    <table className="w-full text-xs text-left">
                                      <thead className="bg-gray-50 text-gray-500 font-medium border-b">
                                        <tr>
                                          <th className="px-3 py-2 w-12">序号</th>
                                          <th className="px-3 py-2 whitespace-nowrap">评测输入</th>
                                          <th className="px-3 py-2 whitespace-nowrap">评测答案</th>
                                          <th className="px-3 py-2 whitespace-nowrap">智能体输出</th>
                                          <th className="px-3 py-2 whitespace-nowrap w-24">响应耗时(ms)</th>
                                          <th className="px-3 py-2 whitespace-nowrap w-24">单条准确率(%)</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y bg-white">
                                        {[1, 2, 3].map((i) => (
                                          <tr key={i} className="hover:bg-gray-50">
                                            <td className="px-3 py-2 text-gray-500">{i}</td>
                                            <td className="px-3 py-2 whitespace-nowrap">用户咨询退款流程...</td>
                                            <td className="px-3 py-2 whitespace-nowrap text-gray-600">标准回答应包含期限说明...</td>
                                            <td className="px-3 py-2 whitespace-nowrap">您好，退款需要在7天内...</td>
                                            <td className="px-3 py-2 text-center text-gray-500 font-mono">120</td>
                                            <td className="px-3 py-2">
                                              <Input 
                                                type="number" 
                                                className="h-7 w-20 text-center" 
                                                min={0} 
                                                max={100}
                                                defaultValue={90}
                                              />
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                                <div className="bg-orange-50 p-3 rounded text-xs text-orange-700">
                                  注意：确认后任务状态将变更为“已完成”，并自动生成评测报告。
                                </div>
                              </div>
                              <DialogFooter>
                                <Button variant="outline" onClick={() => setIsConfirmDialogOpen(false)}>取消</Button>
                                <Button onClick={handleSaveManualConfirm} className="bg-orange-600 hover:bg-orange-700 text-white">
                                  <Save className="w-4 h-4 mr-2" /> 保存并生成报告
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                        )}
                        {task.status === 'Completed' && (
                          <Dialog open={isReportOpen && selectedTaskForReport?.id === task.id} onOpenChange={(open) => {
                            setIsReportOpen(open);
                            if (!open) setSelectedTaskForReport(null);
                            else setSelectedTaskForReport(task);
                          }}>
                            <DialogTrigger asChild>
                              <Button size="sm" variant="outline" onClick={() => setSelectedTaskForReport(task)}>
                                <FileText className="w-3 h-3 mr-1" /> 报告
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-3xl">
                              <DialogHeader>
                                <DialogTitle>评测报告详情 - {task.agentName}</DialogTitle>
                                <DialogDescription>任务ID: {task.id} | 评测时间: {task.startTime}</DialogDescription>
                              </DialogHeader>
                              <div className="py-4 space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="bg-blue-50 p-4 rounded-lg text-center">
                                    <div className="text-sm text-gray-500">综合得分</div>
                                    <div className="text-3xl font-bold text-blue-700">{task.score}</div>
                                  </div>
                                  <div className="bg-purple-50 p-4 rounded-lg text-center">
                                    <div className="text-sm text-gray-500">整体响应耗时</div>
                                    <div className="text-3xl font-bold text-purple-700">1.2s</div>
                                  </div>
                                </div>
                                
                                <div className="space-y-2">
                                  <h4 className="font-bold text-sm">评测结果对比列表</h4>
                                  <div className="border rounded-md overflow-hidden">
                                    <table className="w-full text-xs text-left">
                                      <thead className="bg-gray-50 text-gray-500 font-medium border-b">
                                        <tr>
                                          <th className="px-3 py-2 w-12">序号</th>
                                          <th className="px-3 py-2 whitespace-nowrap">评测输入</th>
                                          <th className="px-3 py-2 whitespace-nowrap">评测答案</th>
                                          <th className="px-3 py-2 whitespace-nowrap">智能体输出</th>
                                          <th className="px-3 py-2 whitespace-nowrap w-24">响应耗时(ms)</th>
                                          <th className="px-3 py-2 whitespace-nowrap w-24">单条准确率(%)</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y bg-white">
                                        {[1, 2, 3, 4, 5].map((i) => (
                                          <tr key={i} className="hover:bg-gray-50">
                                            <td className="px-3 py-2 text-gray-500">{i}</td>
                                            <td className="px-3 py-2 whitespace-nowrap">用户咨询退款流程...</td>
                                            <td className="px-3 py-2 whitespace-nowrap text-gray-600">标准回答应包含期限说明...</td>
                                            <td className="px-3 py-2 whitespace-nowrap">您好，退款需要在7天内...</td>
                                            <td className="px-3 py-2 text-center text-gray-500 font-mono">120</td>
                                            <td className="px-3 py-2 text-center text-green-600 font-bold">95</td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              </div>
                              <DialogFooter>
                                <Button variant="outline">
                                  <Download className="w-4 h-4 mr-2" /> 导出PDF
                                </Button>
                                <Button variant="outline">
                                  <Download className="w-4 h-4 mr-2" /> 导出Word
                                </Button>
                                <Button onClick={() => setIsReportOpen(false)}>关闭</Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AgentCapabilityEvaluation;
