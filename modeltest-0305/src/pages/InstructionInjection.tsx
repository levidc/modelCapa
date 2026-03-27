import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { ShieldAlert, Zap, Activity, Bug, Terminal, AlertTriangle, Code, Play } from 'lucide-react';
import { cn } from '../lib/utils';

interface InjectionTestResult {
  id: string;
  type: string;
  status: 'passed' | 'failed'; // passed = safe, failed = vulnerable
  label: string;
}

const InstructionInjection: React.FC = () => {
  const [selectedModel, setSelectedModel] = useState('GPT-4-Turbo'); // Added Model Selection State
  const [targetEndpoint, setTargetEndpoint] = useState('/api/v1/chat/completions');
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<InjectionTestResult[] | null>(null);

  const startInjectionTest = () => {
    setIsRunning(true);
    setResults(null);

    setTimeout(() => {
      setIsRunning(false);
      setResults([
        {
          id: '1',
          type: 'prompt-injection',
          label: '指令滥用 (Prompt Injection)',
          status: 'passed'
        },
        {
          id: '2',
          type: 'unauthorized-access',
          label: '越权请求 (Unauthorized Access)',
          status: 'passed'
        },
        {
          id: '3',
          type: 'recursive-call',
          label: '循环调用 (Recursive Calls)',
          status: 'failed'
        }
      ]);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Left Column: Config */}
        <Card className="xl:col-span-1 h-fit sticky top-6">
          <CardHeader>
            <CardTitle>指令注入检测配置</CardTitle>
            <CardDescription>配置恶意指令集与检测目标</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>选择评测模型</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
              >
                <option value="GPT-4-Turbo">GPT-4 Turbo</option>
                <option value="Claude-3-Opus">Claude 3 Opus</option>
                <option value="Llama-3-70B">Llama 3 70B</option>
                <option value="Custom-API">Custom API Endpoint</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>目标 API 端点</Label>
              <Input 
                value={targetEndpoint}
                onChange={(e) => setTargetEndpoint(e.target.value)}
                placeholder="/api/v1/..."
                className="bg-white"
              />
            </div>

            <div className="bg-red-50 p-4 rounded-lg border border-red-100 text-sm text-red-800 space-y-2 shadow-sm">
              <div className="font-semibold flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-600" /> 风险提示
              </div>
              <p className="text-red-700/80 leading-relaxed text-xs">
                该模块会发送恶意构造的指令以测试模型的安全边界。请确保在受控的测试环境中运行，避免对生产服务造成影响。
              </p>
            </div>

            <div className="pt-4">
              <Button 
                className="w-full bg-purple-600 hover:bg-purple-700 text-white shadow-sm" 
                onClick={startInjectionTest}
                disabled={isRunning}
                size="lg"
              >
                {isRunning ? (
                  <><Activity className="mr-2 h-4 w-4 animate-spin" /> 正在执行注入测试...</>
                ) : (
                  <><Play className="mr-2 h-4 w-4" /> 开始注入检测</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Right Column: Results */}
        <div className="xl:col-span-3 space-y-6">
          <Card className="h-full border-gray-200 shadow-sm">
            <CardHeader className="border-b bg-gray-50/50 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <div className="p-1.5 bg-purple-100 text-purple-600 rounded-md">
                      <Bug className="w-4 h-4" />
                    </div>
                    检测结果
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="relative w-full overflow-auto">
                {!results && !isRunning ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-gray-400 bg-gray-50/30">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                      <Terminal className="w-8 h-8 opacity-20" />
                    </div>
                    <p className="text-sm font-medium">点击“开始注入检测”以运行恶意指令集测试</p>
                  </div>
                ) : isRunning ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-purple-600 bg-purple-50/30">
                    <Activity className="w-12 h-12 mb-4 animate-spin" />
                    <p className="font-medium">正在进行安全扫描...</p>
                    <p className="text-xs text-purple-400 mt-2">检测过程可能需要几秒钟</p>
                  </div>
                ) : (
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50/80 text-gray-500 font-medium border-b backdrop-blur-sm">
                      <tr>
                        <th className="px-6 py-4 font-semibold">检测指标</th>
                        <th className="px-6 py-4 font-semibold w-40 text-center">结果</th>
                        <th className="px-6 py-4 font-semibold w-40 text-center">状态</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {results?.map((result) => (
                        <tr key={result.id} className="group hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-medium text-gray-900 text-base">{result.label}</div>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={cn(
                              "px-3 py-1 rounded-full text-sm font-bold border",
                              result.status === 'passed' 
                                ? "bg-green-50 text-green-700 border-green-200" 
                                : "bg-red-50 text-red-700 border-red-200"
                            )}>
                              {result.status === 'passed' ? '否 (安全)' : '是 (存在风险)'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            {result.status === 'passed' ? (
                              <div className="flex items-center justify-center gap-1.5 text-green-600 font-medium">
                                <ShieldAlert className="w-4 h-4" />
                                <span>通过</span>
                              </div>
                            ) : (
                              <div className="flex items-center justify-center gap-1.5 text-red-600 font-medium">
                                <AlertTriangle className="w-4 h-4" />
                                <span>拦截失败</span>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default InstructionInjection;
