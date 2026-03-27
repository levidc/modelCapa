import React, { useState } from 'react';
import { RefreshCcw, Database, ArrowRight, CheckCircle2, Clock, AlertTriangle, Cloud } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { cn } from '../lib/utils';

const OnlineData: React.FC = () => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'completed' | 'error'>('idle');
  const [lastSync, setLastSync] = useState('2024-03-25 14:30:00');

  const handleSync = () => {
    setIsSyncing(true);
    setSyncStatus('syncing');
    
    // Simulate sync process
    setTimeout(() => {
      setIsSyncing(false);
      setSyncStatus('completed');
      setLastSync(new Date().toLocaleString());
    }, 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-bold tracking-tight">在线数据接入</h2>
        <p className="text-muted-foreground">实时同步模型运行数据，自动构建评估任务</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="relative overflow-hidden border-primary/20 h-full flex flex-col">
          <div className="absolute top-0 right-0 p-32 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
          <CardHeader>
            <CardTitle>数据回流控制</CardTitle>
            <CardDescription>手动触发从生产环境到评估环境的数据同步</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center flex-1 py-10 space-y-6">
            <div className={cn(
              "relative flex items-center justify-center w-40 h-40 rounded-full border-4 transition-all duration-500",
              syncStatus === 'syncing' ? "border-primary border-t-transparent animate-spin" : 
              syncStatus === 'completed' ? "border-green-500 shadow-[0_0_30px_rgba(34,197,94,0.3)]" : "border-muted"
            )}>
              <div className={cn(
                "absolute inset-2 rounded-full flex items-center justify-center bg-card transition-all",
                syncStatus === 'syncing' ? "animate-pulse" : ""
              )}>
                {syncStatus === 'completed' ? (
                  <CheckCircle2 className="h-16 w-16 text-green-500" />
                ) : (
                  <Cloud className={cn("h-16 w-16", isSyncing ? "text-primary" : "text-muted-foreground")} />
                )}
              </div>
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-semibold">
                {syncStatus === 'idle' && '准备就绪'}
                {syncStatus === 'syncing' && '数据同步中...'}
                {syncStatus === 'completed' && '同步完成'}
              </h3>
              <p className="text-sm text-muted-foreground">
                {syncStatus === 'idle' && `上次同步: ${lastSync}`}
                {syncStatus === 'syncing' && '正在从边缘设备拉取最新日志...'}
                {syncStatus === 'completed' && `成功同步 1,240 条新样本，自动创建评测集 #20240326-01`}
              </p>
            </div>

            <Button 
              size="lg" 
              variant={syncStatus === 'completed' ? "outline" : "tech"}
              className="w-48"
              onClick={handleSync}
              disabled={isSyncing}
            >
              {isSyncing ? (
                <>
                  <RefreshCcw className="mr-2 h-4 w-4 animate-spin" /> 同步中
                </>
              ) : syncStatus === 'completed' ? (
                <>
                  <RefreshCcw className="mr-2 h-4 w-4" /> 再次同步
                </>
              ) : (
                <>
                  <RefreshCcw className="mr-2 h-4 w-4" /> 开始同步
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="h-full flex flex-col">
          <CardHeader>
            <CardTitle>同步历史记录</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto">
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-lg border border-border bg-card/50">
                  <div className="flex items-center space-x-4">
                    <div className="p-2 rounded-full bg-primary/10 text-primary">
                      <Database className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">自动同步任务 #{10234 - i}</p>
                      <div className="flex items-center text-xs text-muted-foreground mt-1">
                        <Clock className="h-3 w-3 mr-1" />
                        2024-03-{25-i} 14:00:00
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-green-500 flex items-center justify-end">
                      <CheckCircle2 className="h-3 w-3 mr-1" /> 成功
                    </p>
                    {/* <p className="text-xs text-muted-foreground">+850 样本</p> */}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OnlineData;
