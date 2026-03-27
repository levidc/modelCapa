import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Label } from '../components/ui/Label';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Activity, BarChart2, CheckCircle2, AlertTriangle, Calendar } from 'lucide-react';
import ReactECharts from 'echarts-for-react';

const PeriodicEffectAssessment: React.FC = () => {
  const [selectedModel, setSelectedModel] = useState('Light-Judge-v1');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isAssessing, setIsAssessing] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState<{
    completionRate: number;
    warningAccuracy: number;
    totalTasks: number;
    validWarnings: number;
  } | null>(null);

  // Mock history data
  const historyLogs = [
    { id: '1', model: 'Light-Judge-v1', period: '2023-10-01 ~ 2023-10-07', date: '2023-10-08 09:00' },
    { id: '2', model: 'Light-Judge-v1', period: '2023-09-24 ~ 2023-09-30', date: '2023-10-01 09:15' },
    { id: '3', model: 'Edge-Judge-Beta', period: '2023-09-17 ~ 2023-09-23', date: '2023-09-24 10:30' },
    { id: '4', model: 'Light-Judge-v1', period: '2023-09-10 ~ 2023-09-16', date: '2023-09-17 14:20' },
    { id: '5', model: 'Light-Judge-v2', period: '2023-09-03 ~ 2023-09-09', date: '2023-09-10 11:05' },
  ];

  const handleAssessment = () => {
    setIsAssessing(true);
    // Simulate API call
    setTimeout(() => {
      setAssessmentResult({
        completionRate: 94.5,
        warningAccuracy: 88.2,
        totalTasks: 1250,
        validWarnings: 145
      });
      setIsAssessing(false);
    }, 1500);
  };

  const getChartOption = () => {
    return {
      tooltip: { trigger: 'axis' },
      legend: { data: ['任务完成率', '预警准确率'] },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: ['Week 1', 'Week 2', 'Week 3', 'Week 4']
      },
      yAxis: { type: 'value', max: 100 },
      series: [
        {
          name: '任务完成率',
          type: 'line',
          data: [92, 93, 94, 94.5],
          smooth: true,
          lineStyle: { color: '#3b82f6' }
        },
        {
          name: '预警准确率',
          type: 'line',
          data: [85, 86, 87.5, 88.2],
          smooth: true,
          lineStyle: { color: '#f97316' }
        }
      ]
    };
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">模型运行效果阶段性评估</h2>
        <p className="text-muted-foreground mt-1">
          按运行周期生成模型应用效果分析报告，评估核心指标与趋势
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Configuration Panel */}
        <Card className="xl:col-span-1 h-fit sticky top-6">
          <CardHeader>
            <CardTitle>评估参数配置</CardTitle>
            <CardDescription>选择评估对象与时间周期</CardDescription>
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
              </select>
            </div>

            <div className="space-y-2">
              <Label>时间段选择</Label>
              <div className="grid gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 w-10">开始:</span>
                  <Input 
                    type="date" 
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="bg-white flex-1"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 w-10">结束:</span>
                  <Input 
                    type="date" 
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="bg-white flex-1"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4">
              <Button 
                className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-sm" 
                onClick={handleAssessment}
                disabled={isAssessing || !startDate || !endDate}
                size="lg"
              >
                {isAssessing ? (
                  <><Activity className="mr-2 h-4 w-4 animate-spin" /> 正在生成报告...</>
                ) : (
                  <><BarChart2 className="mr-2 h-4 w-4" /> 开始评测</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results Panel */}
        <div className="xl:col-span-3 space-y-6">
          {!assessmentResult ? (
            <div className="min-h-[300px] flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <BarChart2 className="w-8 h-8 text-gray-400 opacity-50" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-1">准备就绪</h3>
              <p className="text-sm text-gray-500">请在左侧配置参数并开始评测</p>
            </div>
          ) : (
            <>
              {/* Key Metrics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-semibold text-blue-700 uppercase tracking-wider">任务完成率</span>
                      <div className="p-2 bg-blue-100 rounded-full text-blue-600">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-gray-900">{assessmentResult.completionRate}%</span>
                      <span className="text-sm text-blue-600 font-medium">Excellent</span>
                    </div>
                    <div className="w-full bg-blue-100 rounded-full h-1.5 mt-4">
                      <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${assessmentResult.completionRate}%` }}></div>
                    </div>
                    <p className="text-xs text-gray-500 mt-3 flex items-center gap-1">
                      <span className="font-medium text-gray-700">{assessmentResult.totalTasks}</span> 总任务数
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-orange-50 to-white border-orange-100 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-semibold text-orange-700 uppercase tracking-wider">预警准确率</span>
                      <div className="p-2 bg-orange-100 rounded-full text-orange-600">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-gray-900">{assessmentResult.warningAccuracy}%</span>
                      <span className="text-sm text-orange-600 font-medium">Good</span>
                    </div>
                    <div className="w-full bg-orange-100 rounded-full h-1.5 mt-4">
                      <div className="bg-orange-500 h-1.5 rounded-full" style={{ width: `${assessmentResult.warningAccuracy}%` }}></div>
                    </div>
                    <p className="text-xs text-gray-500 mt-3 flex items-center gap-1">
                      <span className="font-medium text-gray-700">{assessmentResult.validWarnings}</span> 有效预警数
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-white border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">平均响应时间</span>
                      <div className="p-2 bg-gray-100 rounded-full text-gray-600">
                        <Activity className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="text-4xl font-bold text-gray-900">45<span className="text-xl font-normal text-gray-500 ml-1">ms</span></div>
                    <p className="text-xs text-green-600 mt-4 flex items-center gap-1 font-medium">
                      ↓ 5% <span className="text-gray-400 font-normal">环比优化</span>
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-white border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">资源占用率</span>
                      <div className="p-2 bg-gray-100 rounded-full text-gray-600">
                        <Cpu className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="text-4xl font-bold text-gray-900">12<span className="text-xl font-normal text-gray-500 ml-1">%</span></div>
                    <p className="text-xs text-gray-500 mt-4">
                      平均 CPU 负载 (稳定)
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Removed Trend Chart */}
            </>
          )}

          {/* Assessment History */}
          <Card className="border-gray-200 shadow-sm">
            <CardHeader className="border-b bg-gray-50/50 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <div className="p-1.5 bg-blue-100 text-blue-600 rounded-md">
                      <Calendar className="w-4 h-4" />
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
                      <th className="px-6 py-4 font-semibold">评估样本时间段</th>
                      <th className="px-6 py-4 font-semibold">评估时间</th>
                      <th className="px-6 py-4 w-32 font-semibold">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {historyLogs.map((log, index) => (
                      <tr key={log.id} className="group hover:bg-blue-50/30 transition-colors">
                        <td className="px-6 py-4 text-gray-400 font-mono text-center group-hover:text-blue-500 transition-colors">
                          {String(index + 1).padStart(2, '0')}
                        </td>
                        <td className="px-6 py-4 font-medium text-gray-900">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500"></span>
                            {log.model}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-gray-600 font-mono text-xs bg-gray-50/50 rounded px-2 py-1 border border-gray-100 inline-block">
                            {log.period}
                          </span>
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

// Missing icon import shim
function Cpu({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect>
      <rect x="9" y="9" width="6" height="6"></rect>
      <line x1="9" y1="1" x2="9" y2="4"></line>
      <line x1="15" y1="1" x2="15" y2="4"></line>
      <line x1="9" y1="20" x2="9" y2="23"></line>
      <line x1="15" y1="20" x2="15" y2="23"></line>
      <line x1="20" y1="9" x2="23" y2="9"></line>
      <line x1="20" y1="14" x2="23" y2="14"></line>
      <line x1="1" y1="9" x2="4" y2="9"></line>
      <line x1="1" y1="14" x2="4" y2="14"></line>
    </svg>
  )
}

export default PeriodicEffectAssessment;
