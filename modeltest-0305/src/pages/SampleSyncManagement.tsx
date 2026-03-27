import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Switch } from '../components/ui/Switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs';
import { RefreshCw, Database, Clock, Trash2, ArrowRight, ExternalLink, Activity, Server, FileText, Image as ImageIcon } from 'lucide-react';
import { cn } from '../lib/utils';

interface SyncRecord {
  id: string;
  source: string;
  type: 'Semantic' | 'Image';
  status: 'Success' | 'Failed' | 'Syncing';
  count: number;
  project: string;
  timestamp: string;
}

const initialRecords: SyncRecord[] = [
  { id: 'SYNC-001', source: 'Company Level Lib', type: 'Semantic', status: 'Success', count: 1250, project: 'Power Grid QA', timestamp: '2023-12-01 10:00:00' },
  { id: 'SYNC-002', source: 'Company Level Lib', type: 'Image', status: 'Success', count: 3400, project: 'Defect Detection', timestamp: '2023-12-02 14:30:00' },
  { id: 'SYNC-003', source: 'Company Level Lib', type: 'Semantic', status: 'Failed', count: 0, project: 'ChatBot V2', timestamp: '2023-12-03 09:15:00' },
];

const SampleSyncManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState('sync-list');
  const [records, setRecords] = useState<SyncRecord[]>(initialRecords);
  const [isSyncing, setIsSyncing] = useState(false);
  const [cleanupEnabled, setCleanupEnabled] = useState(true);
  const [retentionDays, setRetentionDays] = useState(30);

  const handleSync = () => {
    setIsSyncing(true);
    // Simulate sync process
    setTimeout(() => {
      const newRecord: SyncRecord = {
        id: `SYNC-${Math.floor(Math.random() * 1000)}`,
        source: 'Company Level Lib',
        type: Math.random() > 0.5 ? 'Semantic' : 'Image',
        status: 'Success',
        count: Math.floor(Math.random() * 5000),
        project: 'New Project Sync',
        timestamp: new Date().toLocaleString(),
      };
      setRecords([newRecord, ...records]);
      setIsSyncing(false);
    }, 2000);
  };

  const handleCleanup = () => {
    if (window.confirm(`确定要清理超过 ${retentionDays} 天的历史同步数据吗？`)) {
      alert('清理任务已启动，将在后台运行。');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">样本同步管理</h1>
        <p className="text-muted-foreground mt-1">
          管理公司级样本库与人工智能平台之间的数据同步，查看同步记录与配置清理策略
        </p>
      </div>

      {/* Company Level Sample Library Display */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100">
        <CardContent className="p-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white rounded-full shadow-sm">
              <Database className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">公司级样本库 (Company Level Sample Library)</h3>
              <p className="text-sm text-gray-600 flex items-center gap-2 mt-1">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                连接状态: 正常 | 当前版本: v3.5.0 | 包含样本数: 1,245,000+
              </p>
            </div>
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-all hover:scale-105">
            <ExternalLink className="w-4 h-4 mr-2" />
            前往公司级样本库
          </Button>
        </CardContent>
      </Card>

      <Tabs defaultValue="sync-list" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 mb-6 max-w-[400px]">
          <TabsTrigger value="sync-list" className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4" />
            样本同步列表
          </TabsTrigger>
          <TabsTrigger value="cleanup-rules" className="flex items-center gap-2">
            <Trash2 className="w-4 h-4" />
            同步数据清理
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sync-list" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">同步任务记录</h3>
            <Button onClick={handleSync} disabled={isSyncing} className="bg-indigo-600 hover:bg-indigo-700 text-white">
              <RefreshCw className={cn("w-4 h-4 mr-2", isSyncing && "animate-spin")} />
              {isSyncing ? '同步中...' : '立即同步'}
            </Button>
          </div>

          <Card>
            <div className="relative w-full overflow-auto">
              <table className="w-full caption-bottom text-sm">
                <thead className="[&_tr]:border-b">
                  <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">任务ID</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">来源</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">类型</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">同步数量</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">关联项目</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">状态</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">时间</th>
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  {records.map((record) => (
                    <tr key={record.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                      <td className="p-4 align-middle font-mono text-xs">{record.id}</td>
                      <td className="p-4 align-middle">{record.source}</td>
                      <td className="p-4 align-middle">
                        <span className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                          record.type === 'Semantic' ? "bg-purple-100 text-purple-800" : "bg-cyan-100 text-cyan-800"
                        )}>
                          {record.type === 'Semantic' ? <FileText className="w-3 h-3 mr-1" /> : <ImageIcon className="w-3 h-3 mr-1" />}
                          {record.type === 'Semantic' ? '语义' : '图像'}
                        </span>
                      </td>
                      <td className="p-4 align-middle font-semibold">{record.count}</td>
                      <td className="p-4 align-middle text-gray-600">{record.project}</td>
                      <td className="p-4 align-middle">
                        <span className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                          record.status === 'Success' ? "bg-green-100 text-green-800" : 
                          record.status === 'Failed' ? "bg-red-100 text-red-800" : "bg-blue-100 text-blue-800"
                        )}>
                          {record.status === 'Success' ? '成功' : record.status === 'Failed' ? '失败' : '进行中'}
                        </span>
                      </td>
                      <td className="p-4 align-middle text-gray-500">{record.timestamp}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="cleanup-rules">
          <Card>
            <CardHeader>
              <CardTitle>自动清理规则</CardTitle>
              <CardDescription>配置同步数据的生命周期管理策略，定期清理过期数据以释放存储空间。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between space-x-2 border p-4 rounded-lg bg-gray-50">
                <div className="space-y-0.5">
                  <Label className="text-base font-medium">启用定期清理</Label>
                  <p className="text-sm text-gray-500">
                    开启后系统将自动按照设定的保留期限清理旧的同步记录和缓存文件。
                  </p>
                </div>
                <Switch checked={cleanupEnabled} onCheckedChange={setCleanupEnabled} />
              </div>

              <div className="grid gap-2 max-w-sm">
                <Label htmlFor="retention">数据保留期限 (天)</Label>
                <div className="flex items-center gap-2">
                  <Input 
                    id="retention" 
                    type="number" 
                    value={retentionDays} 
                    onChange={(e) => setRetentionDays(Number(e.target.value))}
                    disabled={!cleanupEnabled}
                  />
                  <span className="text-sm text-gray-500 whitespace-nowrap">天后自动删除</span>
                </div>
              </div>

              <div className="pt-4 border-t">
                <Button variant="destructive" onClick={handleCleanup} disabled={!cleanupEnabled}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  立即执行清理任务
                </Button>
                <p className="text-xs text-gray-400 mt-2">
                  注意：清理操作不可逆，请谨慎操作。建议在业务低峰期执行。
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SampleSyncManagement;
