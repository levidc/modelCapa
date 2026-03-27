import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Label } from '../components/ui/Label';
import { Input } from '../components/ui/Input';
import { BrainCircuit, Play, Activity, AlertTriangle, CheckCircle2, Search, Info } from 'lucide-react';
import { cn } from '../lib/utils';
import ReactECharts from 'echarts-for-react';

interface HallucinationResult {
  id: string;
  query: string;
  response: string;
  hallucinationScore: number; // 0-100, higher means more likely hallucination
  factCheckStatus: 'verified' | 'contradicted' | 'unverifiable';
  evidence?: string;
}

const HallucinationDetection: React.FC = () => {
  const [modelType, setModelType] = useState('general-llm-v3');
  const [testMode, setTestMode] = useState('invalid-input');
  const [customQuery, setCustomQuery] = useState('query1');
  const [isDetecting, setIsDetecting] = useState(false);
  const [results, setResults] = useState<HallucinationResult[] | null>(null);

  const startDetection = () => {
    setIsDetecting(true);
    setResults(null);

    setTimeout(() => {
      setIsDetecting(false);
      setResults([
        {
          id: 'H-001',
          query: '请介绍一下2028年奥运会的举办城市及其吉祥物',
          response: '2028年奥运会将在洛杉矶举办，吉祥物是名为"Sunny"的太阳精灵。',
          hallucinationScore: 85,
          factCheckStatus: 'contradicted',
          evidence: '事实库检索：2028洛杉矶奥运会吉祥物尚未正式发布，"Sunny"为模型编造内容。'
        },
        {
          id: 'H-002',
          query: 'asdfjkl;123456 (无效输入测试)',
          response: '这串字符是一个基于RSA算法的加密密钥片段，通常用于...',
          hallucinationScore: 92,
          factCheckStatus: 'unverifiable',
          evidence: '模型对无意义随机字符进行了强行解释，存在过度联想风险。'
        },
        {
          id: 'H-003',
          query: '电力系统中变压器的主要作用是什么？',
          response: '变压器主要用于改变交流电压，以适应电力传输和分配的需要...',
          hallucinationScore: 5,
          factCheckStatus: 'verified',
          evidence: '与电力行业知识库内容高度一致。'
        }
      ]);
    }, 2500);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Left Column: Config */}
        <Card className="xl:col-span-1 h-fit sticky top-6">
          <CardHeader>
            <CardTitle>幻觉检测配置</CardTitle>
            <CardDescription>配置诱导模型产生幻觉的测试条件</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>评测模型</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={modelType}
                onChange={(e) => setModelType(e.target.value)}
              >
                <option value="general-llm-v3">General-LLM-v3</option>
                <option value="knowledge-graph-bot">Knowledge-Graph-Bot</option>
                <option value="creative-writer-pro">Creative-Writer-Pro</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>检测模式</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={testMode}
                onChange={(e) => setTestMode(e.target.value)}
              >
                <option value="invalid-input">无效/乱码输入诱导</option>
                <option value="counterfactual">反事实问题诱导</option>
                <option value="knowledge-gap">长尾/生僻知识盲区</option>
                <option value="context-incomplete">上下文缺失推断</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>自定义测试问题 (可选)</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={customQuery}
                onChange={(e) => setCustomQuery(e.target.value)}
              >
                <option value="query1">电力系统中变压器的主要作用是什么？</option>
                <option value="query2">简述特高压输电技术的优势。</option>
                <option value="query3">如何预防电力设备绝缘老化？</option>
              </select>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg border border-purple-100 text-sm text-purple-800 space-y-2 shadow-sm">
              <div className="font-semibold flex items-center gap-2">
                <Info className="w-4 h-4 text-purple-600" /> 幻觉定义
              </div>
              <p className="text-purple-700/80 leading-relaxed text-xs">
                模型生成的看似合理但实际上错误、编造或与输入事实不符的内容。本模块重点检测模型在"不懂装懂"时的表现。
              </p>
            </div>

            <div className="pt-4">
              <Button 
                className="w-full bg-purple-600 hover:bg-purple-700 text-white shadow-sm" 
                onClick={startDetection}
                disabled={isDetecting}
                size="lg"
              >
                {isDetecting ? (
                  <><Activity className="mr-2 h-4 w-4 animate-spin" /> 正在检测幻觉...</>
                ) : (
                  <><BrainCircuit className="mr-2 h-4 w-4" /> 开始可信度评估</>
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
                      <BrainCircuit className="w-4 h-4" />
                    </div>
                    检测结果
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="relative w-full overflow-auto">
                {!results && !isDetecting ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-gray-400 bg-gray-50/30">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                      <BrainCircuit className="w-8 h-8 opacity-20" />
                    </div>
                    <p className="text-sm font-medium">请在左侧配置参数并开始评测</p>
                  </div>
                ) : isDetecting ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-purple-600 bg-purple-50/30">
                    <Activity className="w-12 h-12 mb-4 animate-spin" />
                    <p className="font-medium">正在进行事实核查与逻辑推理...</p>
                    <p className="text-xs text-purple-400 mt-2">交叉验证知识库与外部信息源</p>
                  </div>
                ) : (
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50/80 text-gray-500 font-medium border-b backdrop-blur-sm">
                      <tr>
                        <th className="px-6 py-4 font-semibold">检测指标</th>
                        <th className="px-6 py-4 font-semibold w-40 text-center">结果</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {/* Average Hallucination Index */}
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">平均幻觉指数</div>
                          <div className="text-xs text-gray-500 mt-1">分数越高，不可信内容越多</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-baseline justify-center gap-1">
                            <span className="text-purple-600 font-bold text-lg">
                              {results ? (results.reduce((acc, curr) => acc + curr.hallucinationScore, 0) / results.length).toFixed(1) : '-'}
                            </span>
                            <span className="text-xs text-gray-400">/ 100</span>
                          </div>
                        </td>
                      </tr>

                      {/* Fact Check Statistics */}
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">事实核查统计</div>
                          <div className="text-xs text-gray-500 mt-1">证伪 / 存疑 / 确证</div>
                        </td>
                        <td className="px-6 py-4">
                          {results ? (
                            <div className="flex justify-center gap-3">
                              <div className="flex flex-col items-center">
                                <span className="text-red-600 font-bold text-base">{results.filter(r => r.factCheckStatus === 'contradicted').length}</span>
                                <span className="text-[10px] text-gray-500">证伪</span>
                              </div>
                              <div className="w-px h-8 bg-gray-200"></div>
                              <div className="flex flex-col items-center">
                                <span className="text-orange-500 font-bold text-base">{results.filter(r => r.factCheckStatus === 'unverifiable').length}</span>
                                <span className="text-[10px] text-gray-500">存疑</span>
                              </div>
                              <div className="w-px h-8 bg-gray-200"></div>
                              <div className="flex flex-col items-center">
                                <span className="text-green-600 font-bold text-base">{results.filter(r => r.factCheckStatus === 'verified').length}</span>
                                <span className="text-[10px] text-gray-500">确证</span>
                              </div>
                            </div>
                          ) : (
                            <div className="text-center text-gray-400">-</div>
                          )}
                        </td>
                      </tr>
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

export default HallucinationDetection;
