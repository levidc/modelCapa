import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Label } from '../components/ui/Label';
import { Button } from '../components/ui/Button';
import { Activity, Zap, Clock, Cpu, Server, Play } from 'lucide-react';

const ModelEfficiencyEvaluation: React.FC = () => {
  const [selectedModel, setSelectedModel] = useState('Light-Judge-v1');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<{
    gpuMemory: string;
    cpuUsage: string;
    inferenceLatency: string;
    throughput: string;
  } | null>(null);

  // Mock logs data
  const logs = [
    { id: '1', name: 'Light-Judge-v1', date: '2023-11-01 10:00:00' },
    { id: '2', name: 'Light-Judge-v1', date: '2023-10-25 15:30:00' },
    { id: '3', name: 'Light-Judge-v1', date: '2023-10-18 09:15:00' },
    { id: '4', name: 'Light-Judge-v1', date: '2023-10-10 14:20:00' },
    { id: '5', name: 'Light-Judge-v1', date: '2023-10-01 11:05:00' },
  ];

  const handleEvaluation = () => {
    setIsEvaluating(true);
    // Simulate API call
    setTimeout(() => {
      setEvaluationResult({
        gpuMemory: '4.2 GB',
        cpuUsage: '35%',
        inferenceLatency: '42ms',
        throughput: '145 Tokens/s'
      });
      setIsEvaluating(false);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">模型运行效率性评估</h2>
        <p className="text-muted-foreground mt-1">
          评估模型训练与推理阶段的资源消耗、能效比及响应速度
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Configuration Panel */}
        <Card className="xl:col-span-1 h-fit sticky top-6">
          <CardHeader>
            <CardTitle>评估参数配置</CardTitle>
            <CardDescription>选择待评估的模型对象</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>选择模型</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
              >
                <option value="Light-Judge-v1">Light-Judge-v1</option>
                <option value="Light-Judge-v2">Light-Judge-v2</option>
                <option value="Edge-Judge-Beta">Edge-Judge-Beta</option>
                <option value="GPT-4-Turbo">GPT-4 Turbo (Reference)</option>
              </select>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-sm text-blue-800 space-y-2 shadow-sm">
              <div className="font-semibold flex items-center gap-2">
                <Zap className="w-4 h-4 text-blue-600" /> 评估说明
              </div>
              <p className="text-blue-700/80 leading-relaxed text-xs">
                系统将模拟标准负载请求，实时监测模型的计算资源占用（CPU/GPU）、内存消耗及响应延迟，计算综合能效比。
              </p>
            </div>

            <div className="pt-4">
              <Button 
                className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-sm" 
                onClick={handleEvaluation}
                disabled={isEvaluating}
                size="lg"
              >
                {isEvaluating ? (
                  <><Activity className="mr-2 h-4 w-4 animate-spin" /> 正在评估中...</>
                ) : (
                  <><Play className="mr-2 h-4 w-4" /> 开始效率评估</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results Panel */}
        <div className="xl:col-span-3 space-y-6">
          {!evaluationResult ? (
            <div className="min-h-[300px] flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <Zap className="w-8 h-8 text-gray-400 opacity-50" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-1">准备就绪</h3>
              <p className="text-sm text-gray-500">请在左侧选择模型并开始评估</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Resource Consumption */}
              <Card className="bg-white border-gray-200 shadow-sm hover:shadow-md transition-shadow flex flex-col">
                <CardHeader className="py-3 px-4 border-b bg-gray-50/50">
                  <CardTitle className="text-base font-bold text-gray-800 flex items-center gap-2">
                    <div className="p-1 bg-purple-100 text-purple-600 rounded-md">
                      <Server className="w-4 h-4" />
                    </div>
                    资源消耗
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                  <div>
                    <div className="flex justify-between mb-1 items-end">
                      <span className="text-sm font-medium text-gray-600">GPU 显存占用</span>
                      <span className="text-lg font-bold text-purple-700">{evaluationResult.gpuMemory}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className="bg-purple-500 h-2 rounded-full shadow-sm" style={{ width: '45%' }}></div>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1 text-right">Max: 10 GB</p>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1 items-end">
                      <span className="text-sm font-medium text-gray-600">CPU 使用率</span>
                      <span className="text-lg font-bold text-blue-700">{evaluationResult.cpuUsage}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full shadow-sm" style={{ width: '35%' }}></div>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1 text-right">8 Cores Active</p>
                  </div>
                </CardContent>
              </Card>

              {/* Performance Metrics */}
              <Card className="bg-white border-gray-200 shadow-sm hover:shadow-md transition-shadow flex flex-col">
                <CardHeader className="py-3 px-4 border-b bg-gray-50/50">
                  <CardTitle className="text-base font-bold text-gray-800 flex items-center gap-2">
                    <div className="p-1 bg-green-100 text-green-600 rounded-md">
                      <Clock className="w-4 h-4" />
                    </div>
                    推理性能
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-3">
                  <div className="bg-gradient-to-br from-green-50 to-white p-3 rounded-lg border border-green-100 shadow-sm">
                    <div className="flex items-center justify-between mb-1">
                      <div className="text-xs font-medium text-green-700 uppercase tracking-wider">推理延迟 (Latency)</div>
                      <Activity className="w-3 h-3 text-green-400" />
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-green-800">{evaluationResult.inferenceLatency}</span>
                    </div>
                    <div className="text-[10px] text-green-600 mt-1 flex items-center gap-1">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-500"></span> 
                      P99 Latency
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-orange-50 to-white p-3 rounded-lg border border-orange-100 shadow-sm">
                    <div className="flex items-center justify-between mb-1">
                      <div className="text-xs font-medium text-orange-700 uppercase tracking-wider">吞吐量 (Throughput)</div>
                      <Zap className="w-3 h-3 text-orange-400" />
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-orange-800">{evaluationResult.throughput}</span>
                    </div>
                    <div className="text-[10px] text-orange-600 mt-1 flex items-center gap-1">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-orange-500"></span> 
                      Tokens per second
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Evaluation History */}
          <Card className="border-gray-200 shadow-sm">
            <CardHeader className="border-b bg-gray-50/50 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <div className="p-1.5 bg-blue-100 text-blue-600 rounded-md">
                      <Activity className="w-4 h-4" />
                    </div>
                    评估历史记录
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="relative w-full overflow-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50/80 text-gray-500 font-medium border-b backdrop-blur-sm">
                    <tr>
                      <th className="px-6 py-4 w-20 font-semibold">序号</th>
                      <th className="px-6 py-4 font-semibold">评估模型</th>
                      <th className="px-6 py-4 font-semibold">评估时间</th>
                      <th className="px-6 py-4 w-32 font-semibold">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {logs.map((log, index) => (
                      <tr key={log.id} className="group hover:bg-blue-50/30 transition-colors">
                        <td className="px-6 py-4 text-gray-400 font-mono text-center group-hover:text-blue-500 transition-colors">
                          {String(index + 1).padStart(2, '0')}
                        </td>
                        <td className="px-6 py-4 font-medium text-gray-900">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500"></span>
                            {log.name}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-500 font-mono text-xs">{log.date}</td>
                        <td className="px-6 py-4">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-gray-400 hover:text-red-600 hover:bg-red-50 h-8 px-3 transition-all"
                            onClick={() => {
                              console.log(`Delete log ${log.id}`);
                            }}
                          >
                            删除
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ModelEfficiencyEvaluation;
