import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Label } from '../components/ui/Label';
import { Input } from '../components/ui/Input';
import { TrendingUp, RefreshCw, Activity, CheckCircle2, AlertTriangle, Database, BarChart2, GitMerge } from 'lucide-react';
import { cn } from '../lib/utils';
import ReactECharts from 'echarts-for-react';

interface OptimizationLog {
  id: string;
  date: string;
  sampleCount: number;
  accuracyDelta: number;
  status: 'completed' | 'failed';
  description: string;
}

const JudgeModelOptimization: React.FC = () => {
  const [feedbackSource, setFeedbackSource] = useState('online-feedback-stream');
  const [targetModel, setTargetModel] = useState('Light-Judge-v1'); // New state for Target Model Selection
  const [isOptimizing, setIsOptimizing] = useState(false);

  // Mock logs data - Updated structure
  const logs = [
    { id: '1', name: 'Optimized-Judge-v1.1', date: '2023-11-01 10:00:00' },
    { id: '2', name: 'Optimized-Judge-v1.0.5', date: '2023-10-25 15:30:00' },
    { id: '3', name: 'Optimized-Judge-v1.0.2', date: '2023-10-18 09:15:00' },
    { id: '4', name: 'Optimized-Judge-v1.0.1', date: '2023-10-10 14:20:00' },
    { id: '5', name: 'Optimized-Judge-v1.0.0', date: '2023-10-01 11:05:00' },
  ];

  const startOptimization = () => {
    setIsOptimizing(true);
    setTimeout(() => {
      setIsOptimizing(false);
      setLogs(prev => [{
        id: `OPT-${prev.length + 1}`.padStart(7, '0'),
        date: new Date().toISOString().split('T')[0],
        sampleCount: 45,
        accuracyDelta: 0.5,
        status: 'completed',
        description: '基于最新反馈数据的增量学习更新'
      }, ...prev]);
    }, 3000);
  };

  const chartOption = {
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Current']
    },
    yAxis: { type: 'value', min: 80, max: 100 },
    series: [
      {
        name: '裁决一致性 (Consistency)',
        type: 'line',
        data: [82, 84, 85.5, 87, 88.2],
        smooth: true,
        lineStyle: { color: '#10b981', width: 3 },
        areaStyle: { color: 'rgba(16, 185, 129, 0.1)' }
      }
    ]
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">裁判模型持续优化</h1>
        <p className="text-muted-foreground mt-1">
          基于实际运行反馈数据对裁判模型进行增量优化，提升裁决的一致性与专业性
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Left Column: Config */}
        <Card className="xl:col-span-1 h-fit sticky top-6">
          <CardHeader>
            <CardTitle>优化任务配置</CardTitle>
            <CardDescription>配置增量学习参数与数据源</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>需优化模型选择</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={targetModel}
                onChange={(e) => setTargetModel(e.target.value)}
              >
                <option value="Light-Judge-v1">Light-Judge-v1</option>
                <option value="Light-Judge-v2">Light-Judge-v2</option>
                <option value="Edge-Judge-Beta">Edge-Judge-Beta</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>反馈数据源</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={feedbackSource}
                onChange={(e) => setFeedbackSource(e.target.value)}
              >
                <option value="online-feedback-stream">在线运行反馈流 (Real-time)</option>
                <option value="manual-review-dataset">人工复核数据集 (Manual Review)</option>
                <option value="cross-validation-set">交叉验证样本库 (Cross Validation)</option>
              </select>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-sm text-blue-800 space-y-2 shadow-sm">
              <div className="font-semibold flex items-center gap-2">
                <GitMerge className="w-4 h-4 text-blue-600" /> 优化策略说明
              </div>
              <p className="text-blue-700/80 leading-relaxed text-xs">基于实际运行反馈数据对裁判模型进行增量优化，提升裁决的一致性与专业性。</p>
            </div>

            <div className="pt-2">
              <Button 
                className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-sm" 
                onClick={startOptimization}
                disabled={isOptimizing}
                size="lg"
              >
                {isOptimizing ? (
                  <><RefreshCw className="mr-2 h-4 w-4 animate-spin" /> 正在迭代优化...</>
                ) : (
                  <><TrendingUp className="mr-2 h-4 w-4" /> 启动增量优化</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Right Column: Charts & Logs */}
        <div className="xl:col-span-3 space-y-6">
          <Card className="h-full border-gray-200 shadow-sm">
            <CardHeader className="border-b bg-gray-50/50 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <div className="p-1.5 bg-green-100 text-green-600 rounded-md">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    优化执行记录
                  </CardTitle>
                  <CardDescription className="mt-1">
                    历史迭代任务与性能提升详情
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
                      <th className="px-6 py-4 font-semibold">优化模型名称</th>
                      <th className="px-6 py-4 font-semibold">创建时间</th>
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
                {logs.length === 0 && (
                  <div className="py-12 text-center text-gray-400 bg-gray-50/30">
                    <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center">
                      <TrendingUp className="w-8 h-8 opacity-20" />
                    </div>
                    <p>暂无优化记录</p>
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

export default JudgeModelOptimization;
