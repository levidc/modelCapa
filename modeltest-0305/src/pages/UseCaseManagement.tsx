import React, { useState } from 'react';
import { Tag, Edit, Trash2, RefreshCw, Plus, Search, Filter, MoreHorizontal, CheckCircle, XCircle, AlertTriangle, Eye, Clock, Copy, X } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Switch } from '../components/ui/Switch';
import { cn } from '../lib/utils';

// Types
interface UseCase {
  id: string;
  title: string;
  content: string;
  category: string;
  datasets: string[];
  tags: string[];
  status: 'Active' | 'Deprecated' | 'Reviewing';
  lastUpdated: string;
  version: string;
}

// Mock Data
const initialUseCases: UseCase[] = [
  { 
    id: 'UC-001', 
    title: '变压器油温异常维修建议',
    content: '生成一段关于变压器油温过高的维修建议', 
    category: '语义', 
    datasets: ['电力设备巡检数据集'],
    tags: ['变压器', '温度异常', '维修'], 
    status: 'Active', 
    lastUpdated: '2024-03-20',
    version: 'v1.2'
  },
  { 
    id: 'UC-002', 
    title: '绝缘子裂纹识别',
    content: '识别图像中的绝缘子裂纹并标注位置', 
    category: '视觉', 
    datasets: ['绝缘子缺陷图像库'],
    tags: ['绝缘子', '裂纹', '图像'], 
    status: 'Active', 
    lastUpdated: '2024-03-18',
    version: 'v2.0'
  },
  { 
    id: 'UC-003', 
    title: '电压波动异常检测',
    content: '分析过去24小时的电压波动数据，判断是否存在异常', 
    category: '多模态', 
    datasets: ['变电站操作日志'],
    tags: ['电压', '波动', '时序'], 
    status: 'Reviewing', 
    lastUpdated: '2024-03-21',
    version: 'v1.0'
  },
  { 
    id: 'UC-004', 
    title: '运行简报生成',
    content: '根据操作日志生成每日运行简报', 
    category: '语义', 
    datasets: ['变电站操作日志'],
    tags: ['日志', '简报', '文本'], 
    status: 'Deprecated', 
    lastUpdated: '2024-02-15',
    version: 'v0.9'
  },
  { 
    id: 'UC-005', 
    title: '断路器跳闸原因分析',
    content: '解释断路器跳闸的可能原因', 
    category: '语义', 
    datasets: ['电力设备巡检数据集', '设备故障维修手册'],
    tags: ['断路器', '跳闸', '原因分析'], 
    status: 'Active', 
    lastUpdated: '2024-03-19',
    version: 'v1.1'
  },
];

const STANDARD_TAGS = ['变压器', '断路器', '绝缘子', '红外热像', '故障诊断', '缺陷检测', '时序分析', '知识问答', '报告生成', '安全合规'];
const CATEGORIES = ['语义', '视觉', '多模态'];
const DATASETS = ['电力设备巡检数据集', '绝缘子缺陷图像库', '变电站操作日志', '设备故障维修手册', '无人机巡检视频帧'];

const UseCaseManagement: React.FC = () => {
  const [useCases, setUseCases] = useState<UseCase[]>(initialUseCases);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentEditingUseCase, setCurrentEditingUseCase] = useState<UseCase | null>(null);

  // View Modal State
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewUseCase, setViewUseCase] = useState<UseCase | null>(null);
  
  // Add Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUseCase, setNewUseCase] = useState<Partial<UseCase>>({
    title: '',
    content: '',
    category: '',
    datasets: [],
    tags: [],
    status: 'Active',
    version: 'v1.0'
  });

  // Calculate all available unique tags
  const allAvailableTags = Array.from(new Set([
    ...STANDARD_TAGS,
    ...useCases.flatMap(uc => uc.tags)
  ])).sort();

  // More Options State
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  // Filter use cases
  const filteredUseCases = useCases.filter(uc => 
    uc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    uc.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    uc.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    uc.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Helper to increment version
  const incrementVersion = (version: string) => {
    const match = version.match(/v(\d+)\.(\d+)/);
    if (match) {
      const major = parseInt(match[1]);
      const minor = parseInt(match[2]);
      return `v${major}.${minor + 1}`;
    }
    return version; // Fallback
  };

  // Handlers
  const handleEditClick = (uc: UseCase) => {
    setCurrentEditingUseCase({ ...uc });
    setIsEditModalOpen(true);
    setActiveMenu(null);
  };

  const handleUpdateUseCase = () => {
    if (!currentEditingUseCase) return;
    
    setUseCases(prev => prev.map(uc => 
      uc.id === currentEditingUseCase.id ? { 
        ...currentEditingUseCase, 
        lastUpdated: new Date().toISOString().split('T')[0],
        version: incrementVersion(uc.version)
      } : uc
    ));
    setIsEditModalOpen(false);
    setCurrentEditingUseCase(null);
  };

  const handleEditRemoveTag = (tagToRemove: string) => {
    if (currentEditingUseCase) {
      setCurrentEditingUseCase({
        ...currentEditingUseCase,
        tags: currentEditingUseCase.tags.filter(t => t !== tagToRemove)
      });
    }
  };

  const handleEditSelectTag = (tag: string) => {
    if (currentEditingUseCase && tag && !currentEditingUseCase.tags.includes(tag)) {
      setCurrentEditingUseCase({
        ...currentEditingUseCase,
        tags: [...currentEditingUseCase.tags, tag]
      });
    }
  };

  const handleEditToggleDataset = (dataset: string) => {
    if (currentEditingUseCase) {
      const currentDatasets = currentEditingUseCase.datasets || [];
      const newDatasets = currentDatasets.includes(dataset)
        ? currentDatasets.filter(d => d !== dataset)
        : [...currentDatasets, dataset];
      setCurrentEditingUseCase({ ...currentEditingUseCase, datasets: newDatasets });
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除这个用例吗？')) {
      setUseCases(prev => prev.filter(uc => uc.id !== id));
    }
    setActiveMenu(null);
  };

  // Add New Use Case Handlers
  const handleAddUseCase = () => {
    if (!newUseCase.title || !newUseCase.content || !newUseCase.category) {
      alert('请填写必要信息');
      return;
    }

    const newId = `UC-${String(useCases.length + 1).padStart(3, '0')}`;
    const useCaseToAdd: UseCase = {
      id: newId,
      title: newUseCase.title || '',
      content: newUseCase.content,
      category: newUseCase.category,
      datasets: newUseCase.datasets || [],
      tags: newUseCase.tags || [],
      status: 'Active',
      lastUpdated: new Date().toISOString().split('T')[0],
      version: 'v1.0'
    };

    setUseCases([useCaseToAdd, ...useCases]);
    setIsAddModalOpen(false);
    setNewUseCase({ title: '', content: '', category: '', datasets: [], tags: [], status: 'Active', version: 'v1.0' });
  };

  const handleSelectTag = (tag: string) => {
    if (tag && !newUseCase.tags?.includes(tag)) {
      setNewUseCase({ ...newUseCase, tags: [...(newUseCase.tags || []), tag] });
    }
  };

  const handleRemoveNewTag = (tagToRemove: string) => {
    setNewUseCase({ ...newUseCase, tags: newUseCase.tags?.filter(t => t !== tagToRemove) });
  };

  const handleToggleDataset = (dataset: string) => {
    const currentDatasets = newUseCase.datasets || [];
    const newDatasets = currentDatasets.includes(dataset)
      ? currentDatasets.filter(d => d !== dataset)
      : [...currentDatasets, dataset];
    setNewUseCase({ ...newUseCase, datasets: newDatasets });
  };

  // More Options Actions
  const handleDuplicate = (uc: UseCase) => {
    const newId = `UC-${String(useCases.length + 1).padStart(3, '0')}`;
    const duplicatedUseCase: UseCase = {
      ...uc,
      id: newId,
      title: `${uc.title} (副本)`,
      content: `${uc.content}`,
      lastUpdated: new Date().toISOString().split('T')[0],
      version: 'v1.0'
    };
    setUseCases([duplicatedUseCase, ...useCases]);
    setActiveMenu(null);
  };

  const handleViewDetails = (uc: UseCase) => {
    setViewUseCase(uc);
    setIsViewModalOpen(true);
    setActiveMenu(null);
  };

  return (
    <div className="space-y-6 relative">
      {/* View Use Case Modal */}
      {isViewModalOpen && viewUseCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="w-[500px] shadow-2xl">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>查看评测用例</CardTitle>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setIsViewModalOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-muted-foreground">用例 ID</Label>
                <div className="p-2 bg-gray-50 rounded-md font-mono text-sm">{viewUseCase.id}</div>
              </div>
              <div className="space-y-2">
                <Label className="text-muted-foreground">标题</Label>
                <div className="p-2 bg-gray-50 rounded-md text-sm font-medium">{viewUseCase.title}</div>
              </div>
              <div className="space-y-2">
                <Label className="text-muted-foreground">描述 (Prompt)</Label>
                <div className="p-3 bg-gray-50 rounded-md text-sm min-h-[100px] whitespace-pre-wrap">{viewUseCase.content}</div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-muted-foreground">所属类别</Label>
                  <div className="p-2 bg-gray-50 rounded-md text-sm">{viewUseCase.category}</div>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">关联数据集</Label>
                  <div className="p-2 bg-gray-50 rounded-md text-sm">
                    {viewUseCase.datasets && viewUseCase.datasets.length > 0 ? viewUseCase.datasets.join(', ') : '无'}
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-muted-foreground">标签</Label>
                <div className="flex flex-wrap gap-2">
                  {viewUseCase.tags.map((tag, index) => (
                    <span key={index} className="px-2 py-1 bg-blue-50 text-blue-700 rounded-md text-xs border border-blue-100">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
            <CardFooter className="justify-end">
              <Button onClick={() => setIsViewModalOpen(false)}>关闭</Button>
            </CardFooter>
          </Card>
        </div>
      )}

      {/* Edit Use Case Modal */}
      {isEditModalOpen && currentEditingUseCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="w-[500px] shadow-2xl">
            <CardHeader>
              <CardTitle>修改评测用例</CardTitle>
              <CardDescription>更新评测用例的内容与标签信息</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>标题</Label>
                <Input 
                  value={currentEditingUseCase.title}
                  onChange={(e) => setCurrentEditingUseCase({...currentEditingUseCase, title: e.target.value})}
                  placeholder="请输入用例标题"
                />
              </div>
              <div className="space-y-2">
                <Label>描述 (Prompt)</Label>
                <textarea 
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={currentEditingUseCase.content}
                  onChange={(e) => setCurrentEditingUseCase({...currentEditingUseCase, content: e.target.value})}
                  placeholder="请输入评测用例的具体内容..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>所属类别</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    value={currentEditingUseCase.category}
                    onChange={(e) => setCurrentEditingUseCase({...currentEditingUseCase, category: e.target.value})}
                  >
                    <option value="" disabled>请选择类别</option>
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>关联数据集 (多选)</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    value=""
                    onChange={(e) => handleEditToggleDataset(e.target.value)}
                  >
                    <option value="" disabled>选择数据集...</option>
                    {DATASETS.map(ds => (
                      <option key={ds} value={ds}>{ds}</option>
                    ))}
                  </select>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {currentEditingUseCase.datasets?.map((ds, index) => (
                      <span key={index} className="flex items-center px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs">
                        {ds}
                        <button onClick={() => handleEditToggleDataset(ds)} className="ml-1 hover:text-red-500">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label>标签配置</Label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value=""
                  onChange={(e) => handleEditSelectTag(e.target.value)}
                >
                  <option value="" disabled>选择已有标签添加...</option>
                  {allAvailableTags.filter(t => !currentEditingUseCase.tags.includes(t)).map(tag => (
                    <option key={tag} value={tag}>{tag}</option>
                  ))}
                </select>
                <div className="flex flex-wrap gap-2 mt-2">
                  {currentEditingUseCase.tags.map((tag, index) => (
                    <span key={index} className="flex items-center px-2 py-1 bg-blue-50 text-blue-700 rounded-md text-xs border border-blue-100">
                      {tag}
                      <button onClick={() => handleEditRemoveTag(tag)} className="ml-1 hover:text-blue-900">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-4">
                <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>取消</Button>
                <Button onClick={handleUpdateUseCase}>确认修改</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Add Use Case Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="w-[500px] shadow-2xl">
            <CardHeader>
              <CardTitle>新增评测用例</CardTitle>
              <CardDescription>创建一个新的评测用例并配置初始标签</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>标题</Label>
                <Input 
                  value={newUseCase.title}
                  onChange={(e) => setNewUseCase({...newUseCase, title: e.target.value})}
                  placeholder="请输入用例标题"
                />
              </div>
              <div className="space-y-2">
                <Label>描述 (Prompt)</Label>
                <textarea 
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={newUseCase.content}
                  onChange={(e) => setNewUseCase({...newUseCase, content: e.target.value})}
                  placeholder="请输入评测用例的具体内容..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>所属类别</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    value={newUseCase.category}
                    onChange={(e) => setNewUseCase({...newUseCase, category: e.target.value})}
                  >
                    <option value="" disabled>请选择类别</option>
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>关联数据集 (多选)</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    value=""
                    onChange={(e) => handleToggleDataset(e.target.value)}
                  >
                    <option value="" disabled>选择数据集...</option>
                    {DATASETS.map(ds => (
                      <option key={ds} value={ds}>{ds}</option>
                    ))}
                  </select>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {newUseCase.datasets?.map((ds, index) => (
                      <span key={index} className="flex items-center px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs">
                        {ds}
                        <button onClick={() => handleToggleDataset(ds)} className="ml-1 hover:text-red-500">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label>标签配置</Label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value=""
                  onChange={(e) => handleSelectTag(e.target.value)}
                >
                  <option value="" disabled>选择已有标签添加...</option>
                  {allAvailableTags.filter(t => !newUseCase.tags?.includes(t)).map(tag => (
                    <option key={tag} value={tag}>{tag}</option>
                  ))}
                </select>
                <div className="flex flex-wrap gap-2 mt-2">
                  {newUseCase.tags?.map((tag, index) => (
                    <span key={index} className="flex items-center px-2 py-1 bg-blue-50 text-blue-700 rounded-md text-xs border border-blue-100">
                      {tag}
                      <button onClick={() => handleRemoveNewTag(tag)} className="ml-1 hover:text-blue-900">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-4">
                <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>取消</Button>
                <Button onClick={handleAddUseCase}>确认创建</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">用例动态更新与标签</h2>
          <p className="text-muted-foreground mt-1">管理评测用例生命周期，标准化标签分类，支持动态更新</p>
        </div>
        <Button variant="tech" className="shrink-0" onClick={() => setIsAddModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> 新增评测用例
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle>评测用例列表</CardTitle>
            <div className="flex items-center space-x-2">
              <div className="relative w-64">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="搜索内容、ID或标签..." 
                  className="pl-8 h-9" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button variant="outline" size="sm" className="h-9">
                <Filter className="mr-2 h-4 w-4" /> 筛选
              </Button>
              <Button variant="outline" size="sm" className="h-9">
                <RefreshCw className="mr-2 h-4 w-4" /> 刷新
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-gray-100 overflow-hidden min-h-[400px]">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-500 font-medium">
                <tr>
                  <th className="px-4 py-3 w-[80px]">ID</th>
                  <th className="px-4 py-3 w-[250px]">用例标题/描述</th>
                  <th className="px-4 py-3 w-[100px]">类别</th>
                  <th className="px-4 py-3 w-[150px]">关联数据集</th>
                  <th className="px-4 py-3">标签</th>
                  <th className="px-4 py-3 w-[80px]">版本</th>
                  <th className="px-4 py-3 w-[120px]">最后更新</th>
                  <th className="px-4 py-3 w-[120px] text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {filteredUseCases.map((uc) => (
                  <tr key={uc.id} className="hover:bg-gray-50/50 transition-colors group relative">
                    <td className="px-4 py-3 font-medium font-mono text-xs text-gray-900">{uc.id}</td>
                    <td className="px-4 py-3">
                      <div>
                        <div className="font-medium text-gray-900">{uc.title}</div>
                        <div className="text-xs text-gray-500 line-clamp-1 mt-0.5" title={uc.content}>{uc.content}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{uc.category}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {uc.datasets?.map((ds, i) => (
                          <span key={i} className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-600">
                            {ds}
                          </span>
                        ))}
                        {(!uc.datasets || uc.datasets.length === 0) && <span className="text-xs text-gray-400">-</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5 items-center">
                        {uc.tags?.map((tag, idx) => (
                          <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{uc.version}</td>
                    <td className="px-4 py-3 text-gray-500">{uc.lastUpdated}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 hover:text-blue-600 hover:bg-blue-50" onClick={() => handleEditClick(uc)} title="编辑">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 hover:text-red-600 hover:bg-red-50" onClick={() => handleDelete(uc.id)} title="删除">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
            <div>共 {filteredUseCases.length} 条用例</div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled>上一页</Button>
              <Button variant="outline" size="sm" disabled>下一页</Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>标签类别标准化</CardTitle>
          <CardDescription>管理和维护标准标签库</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {STANDARD_TAGS.map(tag => (
                  <div key={tag} className="flex items-center px-3 py-1.5 bg-gray-100 rounded-full text-sm text-gray-700 hover:bg-gray-200 transition-colors">
                    <Tag className="w-3 h-3 mr-1.5 text-gray-500" />
                    {tag}
                    <button className="ml-2 text-gray-400 hover:text-red-500 transition-colors">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                <Button variant="outline" size="sm" className="rounded-full border-dashed border-gray-300 hover:border-primary hover:text-primary transition-colors">
                  <Plus className="w-3 h-3 mr-1" /> 新增标签
                </Button>
              </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UseCaseManagement;
