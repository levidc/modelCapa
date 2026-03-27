import React, { useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Search, Plus, Filter, MoreHorizontal, Trash2, Edit, Copy, CheckSquare, Square, Layers, GitBranch, Zap, LayoutGrid, List } from 'lucide-react';
import { cn } from '../lib/utils';

// Types
interface Metric {
  id: string;
  name: string;
  type: 'Accuracy' | 'Performance' | 'Robustness' | 'Safety';
  category: 'General' | 'ElectricPower'; // 新增：指标分类（通用/电力专用）
  modelType: string;
  scenario: string;
  task: string;
  version: string;
  description: string;
  lastUpdated: string;
}

interface MetricSet {
  id: string;
  name: string;
  description: string;
  category: 'General' | 'ElectricPower';
  metricIds: string[];
  lastUpdated: string;
}

// Mock Data
const initialMetrics: Metric[] = [
  {
    id: 'M-001',
    name: '语义准确率 (Semantic Accuracy)',
    type: 'Accuracy',
    category: 'General',
    modelType: 'LLM',
    scenario: '通用对话',
    task: '意图识别',
    version: 'v1.0',
    description: '评估模型对用户意图理解的准确程度',
    lastUpdated: '2024-03-20'
  },
  {
    id: 'M-002',
    name: '响应延迟 (Response Latency)',
    type: 'Performance',
    category: 'General',
    modelType: 'All',
    scenario: '实时交互',
    task: '通用',
    version: 'v2.1',
    description: '模型生成首个token的平均时间',
    lastUpdated: '2024-03-18'
  },
  {
    id: 'M-003',
    name: '幻觉率 (Hallucination Rate)',
    type: 'Safety',
    category: 'General',
    modelType: 'LLM',
    scenario: '知识问答',
    task: '事实性核查',
    version: 'v1.2',
    description: '模型生成内容中包含虚假信息的比例',
    lastUpdated: '2024-03-15'
  },
  {
    id: 'M-004',
    name: '图像清晰度 (Image Sharpness)',
    type: 'Accuracy',
    category: 'General',
    modelType: 'CV',
    scenario: '缺陷检测',
    task: '图像生成',
    version: 'v1.0',
    description: '评估生成图像的边缘锐度和细节保留程度',
    lastUpdated: '2024-03-10'
  },
  // 新增电力专用指标
  {
    id: 'M-005',
    name: '电力逻辑推理准确率',
    type: 'Accuracy',
    category: 'ElectricPower',
    modelType: 'LLM',
    scenario: '调度指令分析',
    task: '逻辑推理',
    version: 'v1.0',
    description: '评估模型在电力调度场景下的逻辑推理能力',
    lastUpdated: '2024-03-22'
  },
  {
    id: 'M-006',
    name: '故障诊断定位精度',
    type: 'Accuracy',
    category: 'ElectricPower',
    modelType: 'CV',
    scenario: '变电站巡检',
    task: '故障诊断',
    version: 'v1.1',
    description: '评估模型对设备故障位置识别的精确度',
    lastUpdated: '2024-03-21'
  },
  {
    id: 'M-007',
    name: '多模态数据融合一致性',
    type: 'Robustness',
    category: 'ElectricPower',
    modelType: 'MultiModal',
    scenario: '设备状态监测',
    task: '多模态融合',
    version: 'v1.0',
    description: '评估模型融合图像、文本、时序数据时的一致性',
    lastUpdated: '2024-03-23'
  }
];

const initialMetricSets: MetricSet[] = [
  {
    id: 'S-001',
    name: '变电站智能巡检专项评测集',
    description: '针对变电站巡检场景的综合评估套件，包含故障识别、表计读数等指标。',
    category: 'ElectricPower',
    metricIds: ['M-004', 'M-006', 'M-007'],
    lastUpdated: '2024-03-25'
  },
  {
    id: 'S-002',
    name: '通用大模型基础能力评测集',
    description: '评估大语言模型的基础通用能力，包含语义理解、安全性等。',
    category: 'General',
    metricIds: ['M-001', 'M-002', 'M-003'],
    lastUpdated: '2024-03-20'
  }
];

const MetricsManagement: React.FC = () => {
  const [metrics, setMetrics] = useState<Metric[]>(initialMetrics);
  const [metricSets, setMetricSets] = useState<MetricSet[]>(initialMetricSets);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'library' | 'sets'>('library'); // 'library' | 'sets'
  
  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newMetric, setNewMetric] = useState<Partial<Metric>>({
    name: '',
    type: 'Accuracy',
    category: 'General',
    modelType: 'LLM',
    scenario: '通用',
    task: '通用',
    version: 'v1.0',
    description: ''
  });

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentEditingMetric, setCurrentEditingMetric] = useState<Metric | null>(null);

  // Set Modal States
  const [isSetModalOpen, setIsSetModalOpen] = useState(false);
  const [currentSet, setCurrentSet] = useState<Partial<MetricSet>>({
    name: '',
    description: '',
    category: 'ElectricPower',
    metricIds: []
  });
  const [isEditSetMode, setIsEditSetMode] = useState(false);

  // Filter metrics
  const filteredMetrics = metrics.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.modelType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.scenario.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (m.category === 'ElectricPower' && '电力'.includes(searchTerm))
  );

  const filteredSets = metricSets.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handlers
  const handleAddMetric = () => {
    if (!newMetric.name || !newMetric.description) {
      alert('请填写必要信息');
      return;
    }

    const newId = `M-${String(metrics.length + 1).padStart(3, '0')}`;
    const metricToAdd: Metric = {
      id: newId,
      name: newMetric.name!,
      type: newMetric.type as any,
      category: newMetric.category as any,
      modelType: newMetric.modelType!,
      scenario: newMetric.scenario!,
      task: newMetric.task!,
      version: newMetric.version!,
      description: newMetric.description!,
      lastUpdated: new Date().toISOString().split('T')[0]
    };

    setMetrics([metricToAdd, ...metrics]);
    setIsAddModalOpen(false);
    setNewMetric({
      name: '',
      type: 'Accuracy',
      category: 'General',
      modelType: 'LLM',
      scenario: '通用',
      task: '通用',
      version: 'v1.0',
      description: ''
    });
  };

  const handleEdit = (metric: Metric) => {
    setCurrentEditingMetric(metric);
    setIsEditModalOpen(true);
  };

  const handleUpdateMetric = () => {
    if (!currentEditingMetric || !currentEditingMetric.name || !currentEditingMetric.description) {
      alert('请填写必要信息');
      return;
    }

    setMetrics(metrics.map(m => m.id === currentEditingMetric.id ? { ...currentEditingMetric, lastUpdated: new Date().toISOString().split('T')[0] } : m));
    setIsEditModalOpen(false);
    setCurrentEditingMetric(null);
  };

  const toggleMetricSelection = (id: string) => {
    setSelectedMetrics(prev => 
      prev.includes(id) ? prev.filter(mid => mid !== id) : [...prev, id]
    );
  };

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除该指标吗？')) {
      setMetrics(prev => prev.filter(m => m.id !== id));
      setSelectedMetrics(prev => prev.filter(mid => mid !== id));
      // Also remove from sets
      setMetricSets(prev => prev.map(s => ({
        ...s,
        metricIds: s.metricIds.filter(mid => mid !== id)
      })));
    }
  };

  // Set Handlers
  const handleOpenCreateSet = () => {
    setCurrentSet({
      name: '',
      description: '',
      category: 'ElectricPower',
      metricIds: []
    });
    setIsEditSetMode(false);
    setIsSetModalOpen(true);
  };

  const handleEditSet = (set: MetricSet) => {
    setCurrentSet({ ...set });
    setIsEditSetMode(true);
    setIsSetModalOpen(true);
  };

  const handleSaveSet = () => {
    if (!currentSet.name || !currentSet.description) {
      alert('请填写必要信息');
      return;
    }

    if (isEditSetMode && currentSet.id) {
      setMetricSets(prev => prev.map(s => s.id === currentSet.id ? { 
        ...s, 
        name: currentSet.name!,
        description: currentSet.description!,
        category: currentSet.category!,
        metricIds: currentSet.metricIds!,
        lastUpdated: new Date().toISOString().split('T')[0]
      } : s));
    } else {
      const newId = `S-${String(metricSets.length + 1).padStart(3, '0')}`;
      const setToAdd: MetricSet = {
        id: newId,
        name: currentSet.name!,
        description: currentSet.description!,
        category: currentSet.category!,
        metricIds: currentSet.metricIds || [],
        lastUpdated: new Date().toISOString().split('T')[0]
      };
      setMetricSets([setToAdd, ...metricSets]);
    }
    setIsSetModalOpen(false);
  };

  const handleDeleteSet = (id: string) => {
    if (window.confirm('确定要删除该评测集吗？')) {
      setMetricSets(prev => prev.filter(s => s.id !== id));
    }
  };

  const toggleSetMetric = (metricId: string) => {
    setCurrentSet(prev => {
      const currentIds = prev.metricIds || [];
      const newIds = currentIds.includes(metricId) 
        ? currentIds.filter(id => id !== metricId)
        : [...currentIds, metricId];
      return { ...prev, metricIds: newIds };
    });
  };

  return (
    <div className="space-y-6 relative">
      {/* Add Metric Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="w-[600px] shadow-2xl">
            <CardHeader>
              <CardTitle>新增评估指标</CardTitle>
              <CardDescription>定义新的标准化评估指标</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>指标名称</Label>
                  <Input 
                    value={newMetric.name}
                    onChange={(e) => setNewMetric({...newMetric, name: e.target.value})}
                    placeholder="例如：语义准确率"
                  />
                </div>
                <div className="space-y-2">
                  <Label>指标分类</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={newMetric.category}
                    onChange={(e) => setNewMetric({...newMetric, category: e.target.value as any})}
                  >
                    <option value="General">通用指标</option>
                    <option value="ElectricPower">电力专用</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>指标类型</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={newMetric.type}
                    onChange={(e) => setNewMetric({...newMetric, type: e.target.value as any})}
                  >
                    <option value="Accuracy">准确性 (Accuracy)</option>
                    <option value="Performance">性能 (Performance)</option>
                    <option value="Robustness">鲁棒性 (Robustness)</option>
                    <option value="Safety">安全性 (Safety)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>适用模型类型</Label>
                  <Input 
                    value={newMetric.modelType}
                    onChange={(e) => setNewMetric({...newMetric, modelType: e.target.value})}
                    placeholder="例如：LLM, CV"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>业务场景</Label>
                  <Input 
                    value={newMetric.scenario}
                    onChange={(e) => setNewMetric({...newMetric, scenario: e.target.value})}
                    placeholder="例如：客服对话"
                  />
                </div>
                <div className="space-y-2">
                  <Label>评测任务</Label>
                  <Input 
                    value={newMetric.task}
                    onChange={(e) => setNewMetric({...newMetric, task: e.target.value})}
                    placeholder="例如：意图识别"
                  />
                </div>
                <div className="space-y-2">
                  <Label>版本号</Label>
                  <Input 
                    value={newMetric.version}
                    onChange={(e) => setNewMetric({...newMetric, version: e.target.value})}
                    placeholder="例如：v1.0"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>指标描述</Label>
                <textarea 
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  value={newMetric.description}
                  onChange={(e) => setNewMetric({...newMetric, description: e.target.value})}
                  placeholder="详细描述该指标的评估维度和计算逻辑..."
                />
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-3">
              <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>取消</Button>
              <Button onClick={handleAddMetric}>确认创建</Button>
            </CardFooter>
          </Card>
        </div>
      )}

      {/* Edit Metric Modal */}
      {isEditModalOpen && currentEditingMetric && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="w-[600px] shadow-2xl">
            <CardHeader>
              <CardTitle>修改评估指标</CardTitle>
              <CardDescription>修改现有的评估指标信息</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>指标名称</Label>
                  <Input 
                    value={currentEditingMetric.name}
                    onChange={(e) => setCurrentEditingMetric({...currentEditingMetric, name: e.target.value})}
                    placeholder="例如：语义准确率"
                  />
                </div>
                <div className="space-y-2">
                  <Label>指标分类</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={currentEditingMetric.category}
                    onChange={(e) => setCurrentEditingMetric({...currentEditingMetric, category: e.target.value as any})}
                  >
                    <option value="General">通用指标</option>
                    <option value="ElectricPower">电力专用</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>指标类型</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={currentEditingMetric.type}
                    onChange={(e) => setCurrentEditingMetric({...currentEditingMetric, type: e.target.value as any})}
                  >
                    <option value="Accuracy">准确性 (Accuracy)</option>
                    <option value="Performance">性能 (Performance)</option>
                    <option value="Robustness">鲁棒性 (Robustness)</option>
                    <option value="Safety">安全性 (Safety)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>适用模型类型</Label>
                  <Input 
                    value={currentEditingMetric.modelType}
                    onChange={(e) => setCurrentEditingMetric({...currentEditingMetric, modelType: e.target.value})}
                    placeholder="例如：LLM, CV"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>业务场景</Label>
                  <Input 
                    value={currentEditingMetric.scenario}
                    onChange={(e) => setCurrentEditingMetric({...currentEditingMetric, scenario: e.target.value})}
                    placeholder="例如：客服对话"
                  />
                </div>
                <div className="space-y-2">
                  <Label>评测任务</Label>
                  <Input 
                    value={currentEditingMetric.task}
                    onChange={(e) => setCurrentEditingMetric({...currentEditingMetric, task: e.target.value})}
                    placeholder="例如：意图识别"
                  />
                </div>
                <div className="space-y-2">
                  <Label>版本号</Label>
                  <Input 
                    value={currentEditingMetric.version}
                    onChange={(e) => setCurrentEditingMetric({...currentEditingMetric, version: e.target.value})}
                    placeholder="例如：v1.0"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>指标描述</Label>
                <textarea 
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  value={currentEditingMetric.description}
                  onChange={(e) => setCurrentEditingMetric({...currentEditingMetric, description: e.target.value})}
                  placeholder="详细描述该指标的评估维度和计算逻辑..."
                />
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-3">
              <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>取消</Button>
              <Button onClick={handleUpdateMetric}>确认修改</Button>
            </CardFooter>
          </Card>
        </div>
      )}

      {/* Metric Set Modal (Create/Edit) */}
      {isSetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="w-[800px] max-h-[90vh] flex flex-col shadow-2xl">
            <CardHeader>
              <CardTitle>{isEditSetMode ? '修改评测集' : '新增场景评测集'}</CardTitle>
              <CardDescription>定义特定场景下的指标组合方案</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>评测集名称</Label>
                  <Input 
                    value={currentSet.name}
                    onChange={(e) => setCurrentSet({...currentSet, name: e.target.value})}
                    placeholder="例如：变电站巡检专项"
                  />
                </div>
                <div className="space-y-2">
                  <Label>所属领域</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={currentSet.category}
                    onChange={(e) => setCurrentSet({...currentSet, category: e.target.value as any})}
                  >
                    <option value="General">通用领域</option>
                    <option value="ElectricPower">电力专用</option>
                  </select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>描述</Label>
                <textarea 
                  className="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  value={currentSet.description}
                  onChange={(e) => setCurrentSet({...currentSet, description: e.target.value})}
                  placeholder="描述该评测集的适用范围和目的..."
                />
              </div>

              <div className="space-y-2">
                <Label>选择包含的指标 ({currentSet.metricIds?.length || 0})</Label>
                <div className="border rounded-md h-[300px] overflow-y-auto p-2 space-y-2 bg-gray-50/50">
                  {metrics.map(metric => (
                    <div 
                      key={metric.id} 
                      className={cn(
                        "flex items-center justify-between p-3 rounded-md border bg-white cursor-pointer hover:border-blue-300 transition-all",
                        currentSet.metricIds?.includes(metric.id) ? "border-blue-500 bg-blue-50/30" : "border-gray-200"
                      )}
                      onClick={() => toggleSetMetric(metric.id)}
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-4 h-4 rounded border flex items-center justify-center transition-colors",
                          currentSet.metricIds?.includes(metric.id) ? "bg-blue-600 border-blue-600" : "border-gray-400"
                        )}>
                          {currentSet.metricIds?.includes(metric.id) && <CheckSquare className="w-3 h-3 text-white" />}
                        </div>
                        <div>
                          <div className="font-medium text-sm">{metric.name}</div>
                          <div className="text-xs text-gray-500 flex items-center gap-2">
                            <span className={cn(
                              "px-1.5 py-0.5 rounded text-[10px]",
                              metric.category === 'ElectricPower' ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-600"
                            )}>
                              {metric.category === 'ElectricPower' ? '电力专用' : '通用'}
                            </span>
                            <span>{metric.type}</span>
                            <span>• {metric.task}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-3 pt-4 border-t">
              <Button variant="outline" onClick={() => setIsSetModalOpen(false)}>取消</Button>
              <Button onClick={handleSaveSet}>保存评测集</Button>
            </CardFooter>
          </Card>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">评估指标体系管理</h2>
          <p className="text-muted-foreground mt-1">建立标准化评估指标库，支持多维度组合评估</p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'library' && selectedMetrics.length > 0 && (
             <Button variant="outline" className="border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100">
               <Layers className="mr-2 h-4 w-4" />
               创建组合评估 ({selectedMetrics.length})
             </Button>
          )}
          {activeTab === 'library' ? (
            <Button variant="tech" onClick={() => setIsAddModalOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> 新增指标
            </Button>
          ) : (
            <Button variant="tech" onClick={handleOpenCreateSet}>
              <Plus className="mr-2 h-4 w-4" /> 新增场景评测集
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-1 border-b">
        <button
          onClick={() => setActiveTab('library')}
          className={cn(
            "px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
            activeTab === 'library' 
              ? "border-blue-600 text-blue-600" 
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          )}
        >
          <List className="w-4 h-4" />
          指标库
        </button>
        <button
          onClick={() => setActiveTab('sets')}
          className={cn(
            "px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
            activeTab === 'sets' 
              ? "border-blue-600 text-blue-600" 
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          )}
        >
          <LayoutGrid className="w-4 h-4" />
          场景评测集
        </button>
      </div>

      {activeTab === 'library' ? (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle>指标列表</CardTitle>
              <div className="flex items-center space-x-2">
                <div className="relative w-64">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="搜索指标名称、类型..." 
                    className="pl-8 h-9" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button variant="outline" size="sm" className="h-9">
                  <Filter className="mr-2 h-4 w-4" /> 筛选
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border border-gray-100 overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-500 font-medium">
                  <tr>
                    <th className="px-4 py-3 w-[50px]">
                      <div className="flex items-center">
                        <Layers className="w-4 h-4 text-gray-400" />
                      </div>
                    </th>
                    <th className="px-4 py-3">指标名称</th>
                    <th className="px-4 py-3 w-[120px]">分类</th>
                    <th className="px-4 py-3 w-[100px]">类型</th>
                    <th className="px-4 py-3 w-[120px]">适用模型</th>
                    <th className="px-4 py-3 w-[120px]">业务场景</th>
                    <th className="px-4 py-3 w-[120px]">任务</th>
                    <th className="px-4 py-3 w-[80px]">版本</th>
                    <th className="px-4 py-3 w-[120px]">更新时间</th>
                    <th className="px-4 py-3 w-[100px] text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {filteredMetrics.map((metric) => (
                    <tr key={metric.id} className={cn("hover:bg-gray-50/50 transition-colors group", selectedMetrics.includes(metric.id) && "bg-blue-50/30")}>
                      <td className="px-4 py-3">
                        <button onClick={() => toggleMetricSelection(metric.id)} className="text-gray-400 hover:text-blue-600 transition-colors">
                          {selectedMetrics.includes(metric.id) ? 
                            <CheckSquare className="w-4 h-4 text-blue-600" /> : 
                            <Square className="w-4 h-4" />
                          }
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900">{metric.name}</div>
                        <div className="text-xs text-gray-500 mt-0.5 line-clamp-1" title={metric.description}>{metric.description}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          "inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border whitespace-nowrap",
                          metric.category === 'ElectricPower' 
                            ? "bg-amber-50 text-amber-700 border-amber-200" 
                            : "bg-gray-100 text-gray-600 border-gray-200"
                        )}>
                          {metric.category === 'ElectricPower' && <Zap className="w-3 h-3" />}
                          {metric.category === 'ElectricPower' ? '电力专用' : '通用指标'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          "px-2 py-1 rounded-full text-xs font-medium border",
                          metric.type === 'Accuracy' ? "bg-green-50 text-green-700 border-green-200" :
                          metric.type === 'Performance' ? "bg-blue-50 text-blue-700 border-blue-200" :
                          metric.type === 'Safety' ? "bg-red-50 text-red-700 border-red-200" :
                          "bg-purple-50 text-purple-700 border-purple-200"
                        )}>
                          {metric.type === 'Accuracy' ? '准确性' :
                           metric.type === 'Performance' ? '性能' :
                           metric.type === 'Safety' ? '安全性' : '鲁棒性'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{metric.modelType}</td>
                      <td className="px-4 py-3 text-gray-600">{metric.scenario}</td>
                      <td className="px-4 py-3 text-gray-600">{metric.task}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center text-xs bg-gray-100 px-2 py-1 rounded text-gray-600 w-fit">
                          <GitBranch className="w-3 h-3 mr-1" />
                          {metric.version}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{metric.lastUpdated}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button onClick={() => handleEdit(metric)} className="text-gray-400 hover:text-blue-600" title="修改">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(metric.id)} className="text-gray-400 hover:text-red-600" title="删除">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSets.map(set => (
            <Card key={set.id} className="group hover:shadow-lg transition-all border-l-4 border-l-transparent hover:border-l-blue-500">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className={cn(
                      "text-[10px] px-2 py-0.5 rounded-full mb-2 inline-block font-medium",
                      set.category === 'ElectricPower' ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-600"
                    )}>
                      {set.category === 'ElectricPower' ? '电力专用' : '通用'}
                    </span>
                    <CardTitle className="text-lg group-hover:text-blue-700 transition-colors">{set.name}</CardTitle>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleEditSet(set)}>
                      <Edit className="w-4 h-4 text-gray-500" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleDeleteSet(set.id)}>
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>
                <CardDescription className="line-clamp-2 min-h-[40px]">{set.description}</CardDescription>
              </CardHeader>
              <CardContent className="pb-3">
                <div className="space-y-2">
                  <div className="text-xs font-medium text-gray-500 mb-2">包含指标 ({set.metricIds.length})</div>
                  <div className="flex flex-wrap gap-2">
                    {set.metricIds.slice(0, 3).map(mid => {
                      const m = metrics.find(metric => metric.id === mid);
                      return m ? (
                        <span key={mid} className="text-xs px-2 py-1 bg-gray-50 border rounded text-gray-600 max-w-[150px] truncate">
                          {m.name}
                        </span>
                      ) : null;
                    })}
                    {set.metricIds.length > 3 && (
                      <span className="text-xs px-2 py-1 bg-gray-50 border rounded text-gray-500">
                        +{set.metricIds.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-3 border-t text-xs text-gray-400 flex justify-between">
                <span>ID: {set.id}</span>
                <span>更新于: {set.lastUpdated}</span>
              </CardFooter>
            </Card>
          ))}
          
          <button 
            onClick={handleOpenCreateSet}
            className="flex flex-col items-center justify-center h-[240px] border-2 border-dashed border-gray-200 rounded-lg text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/30 transition-all gap-3"
          >
            <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
              <Plus className="w-6 h-6" />
            </div>
            <div className="font-medium">新建场景评测集</div>
          </button>
        </div>
      )}
    </div>
  );
};

export default MetricsManagement;