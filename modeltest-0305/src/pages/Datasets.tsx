import React, { useState, useRef } from 'react';
import { Search, Filter, Plus, FileJson, FileImage, FileText, Trash2, Eye, Upload, X, Download, Edit, AlertCircle, GitBranch, History, AlertTriangle, Archive, Play, Power } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { cn } from '../lib/utils';

// Mock Data
const initialDatasets = [
  { id: 1, name: '电力设备巡检数据集', type: '多模态数据集-图文匹配多模态类', version: 'v1.0', size: '2.4 GB', status: '使用中', items: 12500, createdAt: '2024-03-15', icon: FileJson, color: 'text-blue-500' },
  { id: 2, name: '绝缘子缺陷图像库', type: '多模态数据集-图像生成多模态类', version: 'v2.1', size: '4.1 GB', status: '使用中', items: 8900, createdAt: '2024-03-12', icon: FileImage, color: 'text-purple-500' },
  { id: 3, name: '变电站操作日志', type: '多模态数据集-图像理解多模态类', version: 'v1.0', size: '512 MB', status: '处理中', items: 45000, createdAt: '2024-03-10', icon: FileText, color: 'text-green-500' },
  { id: 4, name: '红外测温时序数据', type: 'RFT数据集', version: 'v1.0', size: '1.2 GB', status: '已归档', items: 120000, createdAt: '2024-02-28', icon: FileJson, color: 'text-orange-500' },
  { id: 5, name: '无人机巡检视频帧', type: '多模态数据集-图像生成多模态类', version: 'v3.0', size: '8.5 GB', status: '使用中', items: 25000, createdAt: '2024-02-25', icon: FileImage, color: 'text-purple-500' },
  { id: 6, name: '设备故障维修手册', type: '多模态数据集-图文匹配多模态类', version: 'v1.2', size: '128 MB', status: '使用中', items: 3200, createdAt: '2024-02-20', icon: FileText, color: 'text-green-500' },
];

const Datasets: React.FC = () => {
  const [datasets, setDatasets] = useState(initialDatasets);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal States
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isNewVersionModalOpen, setIsNewVersionModalOpen] = useState(false);
  const [isErrorLogDialogOpen, setIsErrorLogDialogOpen] = useState(false);
  const [selectedDataset, setSelectedDataset] = useState<typeof initialDatasets[0] | null>(null);

  const [selectedType, setSelectedType] = useState('all');

  // New Version Form State
  const [newVersion, setNewVersion] = useState({
    version: '',
    inheritFrom: '',
    description: ''
  });
  const newVersionFileInputRef = useRef<HTMLInputElement>(null);

  // New Dataset Form State
  const [newDataset, setNewDataset] = useState({
    name: '',
    type: '文本数据集',
    subType: '',
    description: ''
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredDatasets = datasets.filter(dataset =>
    dataset.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (selectedType === 'all' ||
      (selectedType === '多模态数据集' ? dataset.type.startsWith('多模态数据集') : dataset.type === selectedType))
  );

  // Handlers
  const handleUpload = () => {
    if (!newDataset.name) {
      alert('请输入数据集名称');
      return;
    }

    const file = fileInputRef.current?.files?.[0];
    const size = file ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : '0 MB';

    const newId = Math.max(...datasets.map(d => d.id)) + 1;
    const typeIconMap: Record<string, any> = {
      'image-text-match': FileText,
      'image-generation': FileImage,
      'image-understanding': FileJson,
      'rft': FileJson,
      'Image': FileImage,
      'Text': FileText,
      'Timeseries': FileJson,
      'Multimodal': FileJson
    };

    const newItem = {
      id: newId,
      name: newDataset.name,
      type: newDataset.type === '多模态数据集' ? `${newDataset.type}-${newDataset.subType}` : newDataset.type,
      version: 'v1.0',
      size: size,
      status: '处理中',
      items: 0,
      createdAt: new Date().toISOString().split('T')[0],
      icon: typeIconMap[newDataset.type] || FileJson,
      color: 'text-blue-500'
    };

    setDatasets([newItem, ...datasets]);
    setIsUploadModalOpen(false);
    setNewDataset({ name: '', type: '文本数据集', subType: '', description: '' });
  };

  const handleDelete = (id: number) => {
    if (window.confirm('确定要删除该数据集吗？此操作不可恢复。')) {
      setDatasets(datasets.filter(d => d.id !== id));
    }
  };

  const handleNewVersion = () => {
    if (!newVersion.version) {
      alert('请输入版本号');
      return;
    }

    // In a real app, this would create a linked version. Here we just simulate updating the displayed version or creating a new entry.
    // Let's simulate updating the current dataset to show it "has new version" or just update the version text for demo.
    // Or better, create a new item that is a copy.

    if (selectedDataset) {
      // Find max ID
      const newId = Math.max(...datasets.map(d => d.id)) + 1;

      const file = newVersionFileInputRef.current?.files?.[0];
      const size = file ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : selectedDataset.size;

      // Create new item
      const newItem = {
        ...selectedDataset,
        id: newId,
        version: newVersion.version,
        createdAt: new Date().toISOString().split('T')[0],
        items: selectedDataset.items + 500, // Simulate some changes
        size: size,
        status: '处理中'
      };
      // Add to list
      setDatasets([newItem, ...datasets]);
    }
    setIsNewVersionModalOpen(false);
    setNewVersion({ version: '', inheritFrom: '', description: '' });
  };

  const openNewVersionModal = (dataset: typeof initialDatasets[0]) => {
    setSelectedDataset(dataset);
    setNewVersion({
      version: '',
      inheritFrom: dataset.version,
      description: ''
    });
    setIsNewVersionModalOpen(true);
  };

  const handlePreview = (dataset: typeof initialDatasets[0]) => {
    setSelectedDataset(dataset);
    setIsPreviewModalOpen(true);
  };

  const handleMoreAction = (action: string, dataset: typeof initialDatasets[0]) => {
    alert(`执行操作: ${action} - ${dataset.name}`);
  };

  const handleStatusChange = (dataset: typeof initialDatasets[0], newStatus: string) => {
    const updatedDatasets = datasets.map(d =>
      d.id === dataset.id ? { ...d, status: newStatus } : d
    );
    setDatasets(updatedDatasets);
  };

  return (
    <div className="space-y-6 relative">
      {/* Error Log Dialog */}
      {isErrorLogDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="w-[600px] shadow-2xl border-red-200">
            <CardHeader className="bg-red-50 border-b border-red-100 rounded-t-lg">
              <div className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-red-100 rounded-full">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <CardTitle className="text-red-700">异常数据日志下载</CardTitle>
                    <CardDescription className="text-red-500 mt-1">查看并下载数据库异常记录</CardDescription>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsErrorLogDialogOpen(false)} className="text-red-500 hover:text-red-700 hover:bg-red-100">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="bg-gray-900 text-gray-100 p-4 rounded-md font-mono text-xs h-[300px] overflow-y-auto">
                <div className="text-red-400">[ERROR] 2024-03-20 10:23:45 - Database connection failed: Connection refused</div>
                <div className="pl-4 text-gray-400">at pg_connect (/app/node_modules/pg/lib/connection.js:120:5)</div>
                <div className="text-red-400 mt-2">[ERROR] 2024-03-20 11:15:22 - Integrity constraint violation: duplicate key value violates unique constraint "users_email_key"</div>
                <div className="pl-4 text-gray-400">Detail: Key (email)=(test@example.com) already exists.</div>
                <div className="text-yellow-400 mt-2">[WARN] 2024-03-20 12:00:11 - Slow query detected: SELECT * FROM huge_table WHERE name LIKE '%test%'</div>
                <div className="pl-4 text-gray-400">Duration: 2500ms</div>
                <div className="text-red-400 mt-2">[ERROR] 2024-03-20 14:33:05 - Image upload failed: File size exceeds limit</div>
                <div className="pl-4 text-gray-400">File: dataset_v2_large.zip (5.2GB)</div>
                <div className="text-red-400 mt-2">[ERROR] 2024-03-20 15:10:45 - Invalid data format in row 1502</div>
                <div className="pl-4 text-gray-400">Expected JSON, got Malformed String</div>
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-3 bg-gray-50/50 rounded-b-lg">
              <Button variant="outline" onClick={() => setIsErrorLogDialogOpen(false)}>关闭</Button>
              <Button className="bg-red-600 hover:bg-red-700 text-white">
                <Download className="w-4 h-4 mr-2" /> 下载完整日志
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="w-[500px] shadow-2xl">
            <CardHeader>
              <CardTitle>上传数据集</CardTitle>
              <CardDescription>支持上传图像、文本、时序等多模态数据</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>数据集名称</Label>
                <Input
                  value={newDataset.name}
                  onChange={(e) => setNewDataset({ ...newDataset, name: e.target.value })}
                  placeholder="请输入数据集名称..."
                />
              </div>
              <div className="space-y-2">
                <Label>数据类型</Label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={newDataset.type}
                  onChange={(e) => setNewDataset({ ...newDataset, type: e.target.value, subType: '' })}
                >
                  <option value="文本数据集">文本数据集</option>
                  <option value="视觉数据集">视觉数据集</option>
                  <option value="多模态数据集">多模态数据集</option>
                  <option value="RFT数据集">RFT数据集</option>
                </select>
              </div>

              {newDataset.type === '多模态数据集' && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
                  <Label>多模态类型</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={newDataset.subType}
                    onChange={(e) => setNewDataset({ ...newDataset, subType: e.target.value })}
                  >
                    <option value="" disabled>请选择多模态类型</option>
                    <option value="图文匹配多模态类">图文匹配多模态类</option>
                    <option value="图像生成多模态类">图像生成多模态类</option>
                    <option value="图像理解多模态类">图像理解多模态类</option>
                  </select>
                </div>
              )}
              <div className="space-y-2">
                <Label>选择文件</Label>
                <div className="flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 mb-3 text-gray-400" />
                      <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">点击上传</span> 或拖拽文件至此处</p>
                      <p className="text-xs text-gray-500">支持 ZIP, TAR, CSV, JSON (最大 10GB)</p>
                    </div>
                    <input ref={fileInputRef} type="file" className="hidden" />
                  </label>
                </div>
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-3">
              <Button variant="outline" onClick={() => setIsUploadModalOpen(false)}>取消</Button>
              <Button onClick={handleUpload}>开始上传</Button>
            </CardFooter>
          </Card>
        </div>
      )}

      {/* New Version Modal */}
      {isNewVersionModalOpen && selectedDataset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="w-[500px] shadow-2xl">
            <CardHeader>
              <CardTitle>新建数据集版本</CardTitle>
              <CardDescription>
                基于 <span className="font-bold text-gray-700">{selectedDataset.name} ({selectedDataset.version})</span> 创建新版本
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>新版本号</Label>
                <Input
                  value={newVersion.version}
                  onChange={(e) => setNewVersion({ ...newVersion, version: e.target.value })}
                  placeholder="例如：v1.1"
                />
              </div>
              <div className="space-y-2">
                <Label>继承版本</Label>
                <div className="flex items-center gap-2 p-2 bg-gray-50 border rounded-md text-sm text-gray-600">
                  <GitBranch className="w-4 h-4 text-blue-500" />
                  <span>{selectedDataset.version}</span>
                  <span className="text-gray-400 text-xs ml-auto">自动继承</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label>新数据导入</Label>
                <div className="flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 mb-3 text-gray-400" />
                      <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">点击上传</span> 或拖拽文件至此处</p>
                      <p className="text-xs text-gray-500">支持 ZIP, TAR, CSV, JSON (最大 10GB)</p>
                    </div>
                    <input ref={newVersionFileInputRef} type="file" className="hidden" />
                  </label>
                </div>
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-3">
              <Button variant="outline" onClick={() => setIsNewVersionModalOpen(false)}>取消</Button>
              <Button onClick={handleNewVersion}>创建版本</Button>
            </CardFooter>
          </Card>
        </div>
      )}

      {/* Preview Modal */}
      {isPreviewModalOpen && selectedDataset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="w-[600px] shadow-2xl">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{selectedDataset.name}</CardTitle>
                <CardDescription className="mt-1">数据集详情预览</CardDescription>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setIsPreviewModalOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                <div className={cn("p-3 rounded-lg bg-white border border-gray-200", selectedDataset.color)}>
                  <selectedDataset.icon className="h-8 w-8" />
                </div>
                <div>
                  <div className="font-medium text-lg">{selectedDataset.type} Dataset</div>
                  <div className="text-sm text-muted-foreground">ID: {selectedDataset.id}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <div className="text-sm text-muted-foreground">当前版本</div>
                  <div className="font-medium text-lg flex items-center gap-2">
                    {selectedDataset.version}
                    <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Latest</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-sm text-muted-foreground">创建时间</div>
                  <div className="font-medium">{selectedDataset.createdAt}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-sm text-muted-foreground">当前状态</div>
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "h-2 w-2 rounded-full",
                      selectedDataset.status === '使用中' ? "bg-green-500" :
                        selectedDataset.status === '处理中' ? "bg-yellow-500" : "bg-gray-500"
                    )} />
                    <span className="font-medium">{selectedDataset.status}</span>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-3 bg-gray-50/50">
              {selectedDataset.status === '使用中' && (
                <Button variant="outline" className="text-gray-600 border-gray-200 hover:bg-gray-100" onClick={() => handleStatusChange(selectedDataset, '已归档')}>
                  <Archive className="w-4 h-4 mr-2" /> 归档
                </Button>
              )}
              {selectedDataset.status === '处理中' && (
                <Button variant="outline" disabled className="text-gray-400 border-gray-200">
                  <Archive className="w-4 h-4 mr-2" /> 归档
                </Button>
              )}
              {selectedDataset.status === '已归档' && (
                <Button variant="outline" className="text-green-600 border-green-200 hover:bg-green-50" onClick={() => handleStatusChange(selectedDataset, '使用中')}>
                  <Play className="w-4 h-4 mr-2" /> 启动
                </Button>
              )}
              <Button variant="outline" onClick={() => handleMoreAction('Download', selectedDataset)}>
                <Download className="w-4 h-4 mr-2" /> 下载数据
              </Button>
              <Button onClick={() => setIsPreviewModalOpen(false)}>关闭</Button>
            </CardFooter>
          </Card>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">测评数据集管理</h2>
          <p className="text-muted-foreground mt-1">管理和接入用于模型评测的多模态数据集</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700" onClick={() => setIsErrorLogDialogOpen(true)}>
            <AlertTriangle className="mr-2 h-4 w-4" /> 异常数据下载
          </Button>
          <Button variant="tech" className="shrink-0" onClick={() => setIsUploadModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> 上传数据集
          </Button>
        </div>
      </div>

      <div className="flex items-center space-x-2 bg-card p-4 rounded-lg border border-border">
        <div className="flex items-center justify-end w-full space-x-2">
          <div className="flex items-center gap-2 border-r pr-4">
            <span className="text-sm font-medium text-gray-700 whitespace-nowrap">数据类型</span>
            <select
              className="h-9 w-[180px] rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              <option value="all">全部类型</option>
              <option value="文本数据集">文本数据集</option>
              <option value="视觉数据集">视觉数据集</option>
              <option value="多模态数据集">多模态数据集</option>
              <option value="RFT数据集">RFT数据集</option>
            </select>
          </div>
          <div className="relative flex-1 max-w-md">
            {/* <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground whitespace-nowrap z-10 pointer-events-none"></span> */}
            <input
              type="text"
              className="w-full h-10 rounded-md border border-input bg-backgroun pl-3 pr-4 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              value={searchTerm}
              placeholder='按数据集名称搜索'
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredDatasets.map((dataset) => (
          <Card key={dataset.id} className="group hover:border-primary/50 transition-all duration-300 hover:shadow-[0_0_20px_rgba(24,144,255,0.1)] relative">
            <CardHeader className="flex flex-row items-start justify-between pb-2">
              <div className="flex items-center space-x-4">
                <div className={cn("p-2 rounded-lg bg-background border border-border", dataset.color)}>
                  <dataset.icon className="h-6 w-6" />
                </div>
                <div>
                  <CardTitle className="text-base line-clamp-1 flex items-center gap-2" title={dataset.name}>
                    {dataset.name}
                  </CardTitle>
                  <CardDescription className="text-muted-foreground text-xs flex items-center gap-2 mt-1">
                    <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded border border-gray-200">
                      {dataset.version}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {dataset.type}
                    </span>
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm mt-2">
                <div>
                  <p className="text-muted-foreground">大小</p>
                  <p className="font-medium">{dataset.size}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">样本数</p>
                  <p className="font-medium">{dataset.items.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">创建时间</p>
                  <p className="font-medium">{dataset.createdAt}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">状态</p>
                  <div className="flex items-center mt-0.5">
                    <span className={cn(
                      "h-2 w-2 rounded-full mr-2",
                      dataset.status === '使用中' ? "bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]" :
                        dataset.status === '处理中' ? "bg-yellow-500 animate-pulse" : "bg-gray-500"
                    )} />
                    <span className={cn(
                      dataset.status === '使用中' ? "text-green-500" :
                        dataset.status === '处理中' ? "text-yellow-500" : "text-gray-500"
                    )}>{dataset.status}</span>
                  </div>
                </div>

              </div>
            </CardContent>
            <CardFooter className="border-t border-border pt-4 grid grid-cols-5 gap-1">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary px-0" onClick={() => handlePreview(dataset)}>
                <Eye className="mr-1 h-4 w-4" /> 查看
              </Button>
              {dataset.status === '使用中' && (
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary px-0" onClick={() => handleStatusChange(dataset, '已归档')}>
                  <Archive className="mr-1 h-4 w-4" /> 归档
                </Button>
              )}
              {dataset.status === '处理中' && (
                <Button variant="ghost" size="sm" disabled className="text-muted-foreground opacity-50 px-0">
                  <Archive className="mr-1 h-4 w-4" /> 归档
                </Button>
              )}
              {dataset.status === '已归档' && (
                <Button variant="ghost" size="sm" className="text-green-600 hover:text-green-700 hover:bg-green-50 px-0" onClick={() => handleStatusChange(dataset, '使用中')}>
                  <Play className="mr-1 h-4 w-4" /> 启动
                </Button>
              )}
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary px-0" onClick={() => handleMoreAction('Download', dataset)}>
                <Download className="mr-1 h-4 w-4" /> 导出
              </Button>
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary px-0" onClick={() => openNewVersionModal(dataset)}>
                <GitBranch className="mr-1 h-4 w-4" /> 版本
              </Button>
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-red-600 px-0" onClick={() => handleDelete(dataset.id)}>
                <Trash2 className="mr-1 h-4 w-4" /> 删除
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Datasets;
