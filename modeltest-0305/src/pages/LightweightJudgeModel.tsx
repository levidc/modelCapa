import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Label } from '../components/ui/Label';
import { Input } from '../components/ui/Input';
import { Cpu, Save, Activity, CheckCircle2, AlertTriangle, Zap, Server, TabletSmartphone } from 'lucide-react';
import { cn } from '../lib/utils';

interface ModelVersion {
  id: string;
  version: string;
  size: string;
  accuracy: number;
  latency: string;
  status: 'trained' | 'training' | 'deployed';
}

const LightweightJudgeModel: React.FC = () => {
  const [modelName, setModelName] = useState('Light-Judge-v1');
  const [sourceModel, setSourceModel] = useState('GPT-4-Turbo'); // Changed from baseArchitecture to sourceModel
  const [isTraining, setIsTraining] = useState(false);

  // Mock data for versions - Updated Title
  const versions = [
    { id: '1', name: 'Light-Judge-v1.0.2', source: 'GPT-4-Turbo', date: '2023-10-15 14:30:00' },
    { id: '2', name: 'Light-Judge-v1.0.1', source: 'Claude-3-Opus', date: '2023-09-20 09:15:22' },
    { id: '3', name: 'Light-Judge-v0.9.5', source: 'Llama-3-70B', date: '2023-08-10 16:45:10' },
    { id: '4', name: 'Light-Judge-v0.9.2', source: 'Qwen-Max', date: '2023-07-25 11:20:05' },
    { id: '5', name: 'Light-Judge-v0.9.0', source: 'GPT-4-Turbo', date: '2023-07-01 08:55:30' },
  ];

  const startTraining = () => {
    setIsTraining(true);
    setTimeout(() => {
      setIsTraining(false);
      setVersions(prev => [{
        id: `v1.1`,
        version: 'v1.1',
        size: '14MB',
        accuracy: 89.8,
        latency: '42ms',
        status: 'trained'
      }, ...prev]);
    }, 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">轻量级裁判模型开发</h1>
        <p className="text-muted-foreground mt-1">
          基于知识蒸馏技术，将大模型能力迁移至轻量级模型，实现高效低成本的端侧裁决
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Left Column: Configuration */}
        <Card className="xl:col-span-1 h-fit sticky top-6">
          <CardHeader>
            <CardTitle>开发配置</CardTitle>
            <CardDescription>配置模型蒸馏参数与目标</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>轻量级模型名称</Label>
              <Input 
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                placeholder="例如: Light-Judge-v1"
                className="bg-white"
              />
            </div>

            <div className="space-y-2">
              <Label>原模型选择</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={sourceModel}
                onChange={(e) => setSourceModel(e.target.value)}
              >
                <option value="GPT-4-Turbo">GPT-4 Turbo</option>
                <option value="Claude-3-Opus">Claude 3 Opus</option>
                <option value="Llama-3-70B">Llama 3 70B</option>
                <option value="Qwen-Max">Qwen Max</option>
              </select>
            </div>

            <div className="pt-4">
              <Button 
                className="w-full bg-green-600 hover:bg-green-700 text-white shadow-sm" 
                onClick={startTraining}
                disabled={isTraining}
                size="lg"
              >
                {isTraining ? (
                  <><Activity className="mr-2 h-4 w-4 animate-spin" /> 模型蒸馏训练中...</>
                ) : (
                  <><Save className="mr-2 h-4 w-4" /> 开始训练与压缩</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Right Column: Versions */}
        <div className="xl:col-span-3 space-y-6">
          <Card className="h-full border-gray-200 shadow-sm">
            <CardHeader className="border-b bg-gray-50/50 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <div className="p-1.5 bg-blue-100 text-blue-600 rounded-md">
                      <Cpu className="w-4 h-4" />
                    </div>
                    训练与压缩历史数据清单
                  </CardTitle>
                  <CardDescription className="mt-1">
                    管理已生成的轻量级模型版本记录
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="relative w-full overflow-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50/80 text-gray-500 font-medium border-b backdrop-blur-sm">
                    <tr>
                      <th className="px-6 py-4 w-20 font-semibold">序号</th>
                      <th className="px-6 py-4 font-semibold">轻量级模型名称</th>
                      <th className="px-6 py-4 font-semibold">原模型名称</th>
                      <th className="px-6 py-4 font-semibold">创建时间</th>
                      <th className="px-6 py-4 w-32 font-semibold">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {versions.map((v, index) => (
                      <tr key={v.id} className="group hover:bg-blue-50/30 transition-colors">
                        <td className="px-6 py-4 text-gray-400 font-mono text-center group-hover:text-blue-500 transition-colors">
                          {String(index + 1).padStart(2, '0')}
                        </td>
                        <td className="px-6 py-4 font-medium text-gray-900">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500"></span>
                            {v.name}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded text-xs border border-gray-200 font-medium">
                            {v.source}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-500 font-mono text-xs">{v.date}</td>
                        <td className="px-6 py-4">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-gray-400 hover:text-red-600 hover:bg-red-50 h-8 px-3 transition-all"
                            onClick={() => {
                              console.log(`Delete version ${v.id}`);
                            }}
                          >
                            删除
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {versions.length === 0 && (
                  <div className="py-12 text-center text-gray-400 bg-gray-50/30">
                    <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center">
                      <Cpu className="w-8 h-8 opacity-20" />
                    </div>
                    <p>暂无训练记录，请在左侧配置并开始训练</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default LightweightJudgeModel;
