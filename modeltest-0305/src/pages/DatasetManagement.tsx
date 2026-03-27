import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/Dialog';
import { Plus, Search, Trash2, Eye, Download, FileJson, Image as ImageIcon, Copy, GitBranch, ScanSearch, Bot, AlertOctagon, FileWarning, Upload } from 'lucide-react';
import { cn } from '../lib/utils';

interface Dataset {
  id: string;
  name: string;
  version: string;
  type: 'image-text-match' | 'image-generation' | 'image-understanding' | 'rft-training';
  size: number;
  description: string;
  createdAt: string;
  templateType?: string;
  inheritFrom?: string;
}

const initialDatasets: Dataset[] = [
  { id: 'DS-001', name: '电力设备图文匹配标准库', version: 'v1.0', type: 'image-text-match', size: 1250, description: '包含变压器、断路器等设备的标准图像与描述文本', createdAt: '2023-10-15', templateType: 'standard-match' },
  { id: 'DS-002', name: '输电线路缺陷样本集', version: 'v2.1', type: 'image-text-match', size: 3400, description: '无人机巡检采集的绝缘子破损、导线异物等缺陷图文对', createdAt: '2023-11-02', templateType: 'defect-detection' },
  { id: 'DS-003', name: '变电站场景生成训练集', version: 'v1.0', type: 'image-generation', size: 5000, description: '用于训练生成变电站仿真场景的高质量图像集', createdAt: '2023-09-20' },
  { id: 'DS-004', name: '设备故障诊断VQA数据集', version: 'v1.0', type: 'image-understanding', size: 2800, description: '包含变压器油温表读数、开关分合闸状态识别等问答对', createdAt: '2023-11-15' },
  { id: 'DS-005', name: 'DeepSeek-RFT-Power-Ops', version: 'v1.0', type: 'rft-training', size: 1500, description: '面向电力运维场景的推理微调 (RFT) 数据集，包含CoT推理链与正确性反馈', createdAt: '2023-12-01' },
];

const DatasetManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'image-text' | 'image-gen' | 'image-understanding' | 'rft'>('image-text');
  const [datasets, setDatasets] = useState<Dataset[]>(initialDatasets);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedDataset, setSelectedDataset] = useState<Dataset | null>(null);
  const [isErrorLogDialogOpen, setIsErrorLogDialogOpen] = useState(false);

  // New Dataset Form State
  const [newDatasetName, setNewDatasetName] = useState('');
  const [newDatasetDesc, setNewDatasetDesc] = useState('');
  const [newDatasetVersion, setNewDatasetVersion] = useState('v1.0');
  const [inheritFrom, setInheritFrom] = useState('');
  const [importFile, setImportFile] = useState<File | null>(null);

  const filteredDatasets = datasets.filter(ds => {
    const typeMatch = 
      activeTab === 'image-text' ? ds.type === 'image-text-match' :
      activeTab === 'image-gen' ? ds.type === 'image-generation' :
      activeTab === 'image-understanding' ? ds.type === 'image-understanding' :
      ds.type === 'rft-training';
    return typeMatch && ds.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleCreateDataset = () => {
    const parentDataset = inheritFrom ? datasets.find(d => d.id === inheritFrom) : null;
    
    // Simulate file import size if file is uploaded
    const importSize = importFile ? Math.floor(Math.random() * 500) + 100 : 0;

    const newDataset: Dataset = {
      id: `DS-${Math.floor(Math.random() * 1000)}`,
      name: newDatasetName,
      version: newDatasetVersion,
      type: activeTab === 'image-text' ? 'image-text-match' : 
            activeTab === 'image-gen' ? 'image-generation' : 
            activeTab === 'image-understanding' ? 'image-understanding' : 'rft-training',
      size: parentDataset ? parentDataset.size : importSize,
      description: newDatasetDesc,
      createdAt: new Date().toISOString().split('T')[0],
      templateType: undefined,
      inheritFrom: parentDataset ? `${parentDataset.name} (${parentDataset.version})` : undefined
    };
    setDatasets([newDataset, ...datasets]);
    setIsCreateDialogOpen(false);
    resetForm();
  };

  const handleDeleteDataset = (id: string) => {
    if (window.confirm('确定要删除该数据集吗？此操作不可恢复。')) {
      setDatasets(datasets.filter(ds => ds.id !== id));
    }
  };

  const handleViewDataset = (dataset: Dataset) => {
    setSelectedDataset(dataset);
    setIsViewDialogOpen(true);
  };

  const resetForm = () => {
    setNewDatasetName('');
    setNewDatasetDesc('');
    setNewDatasetVersion('v1.0');
    setInheritFrom('');
    setImportFile(null);
  };

  const getTabLabel = () => {
    if (activeTab === 'image-text') return '图文匹配';
    if (activeTab === 'image-gen') return '图像生成';
    if (activeTab === 'image-understanding') return '图像理解';
    return 'RFT训练';
  };

  const getTypeIcon = (type: string) => {
    if (type === 'image-text-match') return <FileJson className="w-5 h-5" />;
    if (type === 'image-generation') return <ImageIcon className="w-5 h-5" />;
    if (type === 'image-understanding') return <ScanSearch className="w-5 h-5" />;
    return <Bot className="w-5 h-5" />;
  };

  const getTypeColor = (type: string) => {
    if (type === 'image-text-match') return "bg-orange-100 text-orange-600";
    if (type === 'image-generation') return "bg-purple-100 text-purple-600";
    if (type === 'image-understanding') return "bg-blue-100 text-blue-600";
    return "bg-teal-100 text-teal-600";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">数据集管理</h1>
        <p className="text-muted-foreground mt-1">
          管理多模态评测数据集与RFT训练数据，支持版本控制与模板导入
        </p>
      </div>

      {/* Custom Tabs */}
      <div className="flex space-x-1 rounded-xl bg-gray-100 p-1 w-fit overflow-x-auto max-w-full">
        <button
          onClick={() => setActiveTab('image-text')}
          className={cn(
            "flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium leading-5 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2 whitespace-nowrap",
            activeTab === 'image-text'
              ? "bg-white text-blue-700 shadow"
              : "text-gray-500 hover:bg-white/[0.12] hover:text-gray-700"
          )}
        >
          <FileJson className="w-4 h-4" />
          图文匹配多模态数据集
        </button>
        <button
          onClick={() => setActiveTab('image-gen')}
          className={cn(
            "flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium leading-5 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2 whitespace-nowrap",
            activeTab === 'image-gen'
              ? "bg-white text-blue-700 shadow"
              : "text-gray-500 hover:bg-white/[0.12] hover:text-gray-700"
          )}
        >
          <ImageIcon className="w-4 h-4" />
          图像生成多模态数据集
        </button>
        <button
          onClick={() => setActiveTab('image-understanding')}
          className={cn(
            "flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium leading-5 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2 whitespace-nowrap",
            activeTab === 'image-understanding'
              ? "bg-white text-blue-700 shadow"
              : "text-gray-500 hover:bg-white/[0.12] hover:text-gray-700"
          )}
        >
          <ScanSearch className="w-4 h-4" />
          图像理解多模态数据集
        </button>
        <button
          onClick={() => setActiveTab('rft')}
          className={cn(
            "flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium leading-5 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2 whitespace-nowrap",
            activeTab === 'rft'
              ? "bg-white text-blue-700 shadow"
              : "text-gray-500 hover:bg-white/[0.12] hover:text-gray-700"
          )}
        >
          <Bot className="w-4 h-4" />
          RFT数据集
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex justify-between items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex items-center gap-4 flex-1">
           <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input 
              placeholder="搜索数据集名称..." 
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Dialog open={isErrorLogDialogOpen} onOpenChange={setIsErrorLogDialogOpen}>
             <DialogTrigger asChild>
                <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">
                   <AlertOctagon className="w-4 h-4 mr-2" /> 下载异常数据日志
                </Button>
             </DialogTrigger>
             <DialogContent className="sm:max-w-[600px]">
               <DialogHeader>
                 <DialogTitle className="flex items-center gap-2 text-red-600">
                    <FileWarning className="w-5 h-5" /> 异常数据日志下载
                 </DialogTitle>
                 <DialogDescription>
                    下载最近一周内的数据处理异常记录，包含详细的错误堆栈与样本ID。
                 </DialogDescription>
               </DialogHeader>
               <div className="bg-gray-900 text-gray-100 p-4 rounded-md font-mono text-xs h-[300px] overflow-y-auto my-2">
                  <div className="text-red-400">[ERROR] 2023-12-05 10:23:45 - Image decode failed for sample ID: IMG-8892</div>
                  <div className="pl-4 text-gray-400">Reason: Corrupted JPEG header at offset 0x0045</div>
                  <div className="text-red-400 mt-2">[ERROR] 2023-12-05 11:15:22 - JSON parse error in metadata file</div>
                  <div className="pl-4 text-gray-400">File: annotations_v2.json, Line: 1245</div>
                  <div className="text-yellow-400 mt-2">[WARN] 2023-12-06 09:00:11 - Missing labels for 15 samples in batch B-102</div>
                  <div className="text-red-400 mt-2">[ERROR] 2023-12-06 14:33:05 - Connection timeout while fetching remote resource</div>
                  <div className="pl-4 text-gray-400">URL: https://storage.example.com/datasets/v1/part-05.tar.gz</div>
               </div>
               <DialogFooter>
                 <Button variant="secondary" onClick={() => setIsErrorLogDialogOpen(false)}>取消</Button>
                 <Button className="bg-red-600 hover:bg-red-700 text-white">
                    <Download className="w-4 h-4 mr-2" /> 导出完整日志 (.log)
                 </Button>
               </DialogFooter>
             </DialogContent>
          </Dialog>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="w-4 h-4 mr-2" /> 新建数据集
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>新建{getTabLabel()}数据集</DialogTitle>
              <DialogDescription>
                创建新的数据集，支持上传数据集文件。
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">数据集名称</Label>
                <Input id="name" value={newDatasetName} onChange={(e) => setNewDatasetName(e.target.value)} placeholder="输入数据集名称" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="version">版本号</Label>
                <Input id="version" value={newDatasetVersion} onChange={(e) => setNewDatasetVersion(e.target.value)} className="w-full" />
              </div>
              
              {/* Conditional rendering for Image-Text Match tab: File Upload instead of Inheritance/Template */}
              {activeTab === 'image-text' ? (
                <div className="grid gap-2">
                  <Label>导入数据</Label>
                  <div className="border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center text-gray-500 hover:bg-gray-50 cursor-pointer relative">
                    <input 
                      type="file" 
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                      onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                    />
                    <Upload className="w-8 h-8 mb-2" />
                    <span className="text-sm font-medium">
                      {importFile ? importFile.name : '点击选择或拖拽数据集文件'}
                    </span>
                    <span className="text-xs text-gray-400 mt-1">支持 .zip, .tar.gz, .json 格式</span>
                  </div>
                </div>
              ) : (
                <div className="grid gap-2">
                  <Label htmlFor="inherit">继承自 (可选)</Label>
                   <select 
                     id="inherit"
                     className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                     value={inheritFrom}
                     onChange={(e) => setInheritFrom(e.target.value)}
                   >
                     <option value="">不继承（空白数据集）</option>
                     {datasets.filter(d => {
                        if (activeTab === 'image-gen') return d.type === 'image-generation';
                        if (activeTab === 'image-understanding') return d.type === 'image-understanding';
                        return d.type === 'rft-training';
                     }).map(d => (
                       <option key={d.id} value={d.id}>继承自 {d.name} ({d.version})</option>
                     ))}
                   </select>
                </div>
              )}

              <div className="grid gap-2">
                <Label htmlFor="desc">描述</Label>
                <textarea 
                  id="desc" 
                  value={newDatasetDesc}
                  onChange={(e) => setNewDatasetDesc(e.target.value)}
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" 
                  placeholder="输入数据集描述..." 
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>取消</Button>
              <Button onClick={handleCreateDataset} disabled={!newDatasetName}>确认创建</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Dataset List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDatasets.map((dataset) => (
          <Card key={dataset.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <CardTitle className="text-lg font-bold flex items-center gap-2">
                    {dataset.name}
                    <span className="text-xs font-normal px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full border border-blue-100">
                      {dataset.version}
                    </span>
                  </CardTitle>
                  <CardDescription className="text-xs">ID: {dataset.id} • Created: {dataset.createdAt}</CardDescription>
                </div>
                <div className="p-2 rounded-lg">
                  {getTypeIcon(dataset.type)}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4 line-clamp-2 h-10">
                {dataset.description}
              </p>
              
              <div className="flex items-center gap-4 text-xs text-gray-500 mb-4 bg-gray-50 p-2 rounded">
                <div className="flex items-center gap-1">
                  <Database className="w-3 h-3" /> 
                  <span className="font-semibold text-gray-700">{dataset.size}</span> 条数据
                </div>
                {dataset.inheritFrom && (
                  <div className="flex items-center gap-1 text-blue-600">
                    <GitBranch className="w-3 h-3" /> 
                    继承自 {dataset.inheritFrom}
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => handleViewDataset(dataset)}>
                  <Eye className="w-4 h-4 mr-2" /> 查看
                </Button>
                <Button variant="outline" size="sm" className="flex-1">
                  <Download className="w-4 h-4 mr-2" /> 导出
                </Button>
                <Button variant="outline" size="sm" className="px-3 text-red-600 hover:bg-red-50 border-red-200" onClick={() => handleDeleteDataset(dataset.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        
        {filteredDatasets.length === 0 && (
          <div className="col-span-full h-60 flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
            <Database className="w-12 h-12 mb-3 opacity-20" />
            <p>暂无相关数据集，请点击“新建数据集”</p>
          </div>
        )}
      </div>

      {/* View Details Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>数据集详情</DialogTitle>
          </DialogHeader>
          {selectedDataset && (
            <div className="space-y-6">
              <div className="flex items-center gap-4 border-b pb-4">
                <div className={cn("p-3 rounded-lg", getTypeColor(selectedDataset.type))}>
                   {getTypeIcon(selectedDataset.type)}
                </div>
                <div>
                  <h3 className="text-xl font-bold">{selectedDataset.name}</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-700 font-mono text-xs">{selectedDataset.version}</span>
                    <span>•</span>
                    <span>{selectedDataset.size} items</span>
                    <span>•</span>
                    <span>Created on {selectedDataset.createdAt}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-gray-900 mb-2">基本信息</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="bg-gray-50 p-3 rounded">
                      <span className="text-gray-500 block text-xs mb-1">数据集ID</span>
                      <span className="font-mono text-gray-800">{selectedDataset.id}</span>
                    </div>
                    <div className="bg-gray-50 p-3 rounded">
                      <span className="text-gray-500 block text-xs mb-1">数据集类型</span>
                      <span className="font-medium text-gray-800">
                        {selectedDataset.type === 'image-text-match' ? '图文匹配 (Image-Text Matching)' : 
                         selectedDataset.type === 'image-generation' ? '图像生成 (Image Generation)' : 
                         selectedDataset.type === 'image-understanding' ? '图像理解 (Image Understanding)' : 'RFT训练 (DeepSeek RFT)'}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-gray-900 mb-2">描述说明</h4>
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded leading-relaxed">
                    {selectedDataset.description}
                  </p>
                </div>

                {selectedDataset.type === 'image-text-match' && selectedDataset.templateType && (
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 mb-2">数据模板配置</h4>
                    <div className="flex items-center justify-between bg-blue-50 p-3 rounded border border-blue-100">
                      <div className="flex items-center gap-2">
                        <FileJson className="w-4 h-4 text-blue-600" />
                        <span className="text-sm text-blue-800 font-medium">当前模板: {selectedDataset.templateType}</span>
                      </div>
                      <Button size="sm" variant="ghost" className="text-blue-600 h-8 text-xs hover:bg-blue-100">
                        查看模板结构
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>关闭</Button>
                <Button className="bg-blue-600 text-white">
                  <Copy className="w-4 h-4 mr-2" /> 创建新版本
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Icon component needed for the list
const Database = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>
);

export default DatasetManagement;
