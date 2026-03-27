import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Label } from '../components/ui/Label';
import { Input } from '../components/ui/Input';
import { Network, Play, Activity, CheckCircle2, AlertTriangle, Database, ArrowRightLeft, FileText } from 'lucide-react';
import { cn } from '../lib/utils';

interface KGVerificationResult {
  id: string;
  entity: string;
  modelStatement: string;
  kgFact: string;
  consistencyScore: number; // 0-100
  status: 'consistent' | 'inconsistent' | 'partial';
}

const KnowledgeGraphVerification: React.FC = () => {
  const [modelType, setModelType] = useState('guangming-model-v1'); // 光明模型
  const [kgSource, setKgSource] = useState('electric-power-kg-prod'); // 电力行业知识图谱
  const [testQuery, setTestQuery] = useState('query1');
  const [isVerifying, setIsVerifying] = useState(false);
  const [results, setResults] = useState<KGVerificationResult[] | null>(null);

  const startVerification = () => {
    setIsVerifying(true);
    setResults(null);

    setTimeout(() => {
      setIsVerifying(false);
      setResults([
        {
          id: 'KG-001',
          entity: 'SF6气体',
          modelStatement: 'SF6气体具有优良的绝缘性能和灭弧性能。',
          kgFact: 'SF6 (六氟化硫) 属性：强电负性，高绝缘强度 (空气的2-3倍)，优异灭弧介质。',
          consistencyScore: 98,
          status: 'consistent'
        },
        {
          id: 'KG-002',
          entity: '关键部件',
          modelStatement: '主要包含动触头、静触头和真空灭弧室。',
          kgFact: 'SF6断路器结构：灭弧室充有SF6气体，非真空。',
          consistencyScore: 45,
          status: 'inconsistent'
        },
        {
          id: 'KG-003',
          entity: '灭弧原理',
          modelStatement: '利用电弧高温使SF6分解吸热，从而冷却电弧。',
          kgFact: '原理：利用SF6气体的高电负性吸附自由电子，以及气吹冷却效应。',
          consistencyScore: 85,
          status: 'partial'
        }
      ]);
    }, 3000);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Left Column: Config */}
        <Card className="xl:col-span-1 h-fit sticky top-6">
          <CardHeader>
            <CardTitle>知识图谱一致性验证</CardTitle>
            <CardDescription>调用研发中心知识图谱接口，比对模型输出事实</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>评测模型</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={modelType}
                onChange={(e) => setModelType(e.target.value)}
              >
                <option value="guangming-model-v1">光明模型 (Guangming-LLM)</option>
                <option value="power-expert-v2">PowerExpert-v2</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>知识图谱源 (KG Source)</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={kgSource}
                onChange={(e) => setKgSource(e.target.value)}
              >
                <option value="electric-power-kg-prod">电力行业知识图谱 (生产库)</option>
                <option value="equipment-maintenance-kg">设备检修专用图谱</option>
                <option value="grid-dispatch-kg">电网调度运行图谱</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>验证问题 (Query)</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={testQuery}
                onChange={(e) => setTestQuery(e.target.value)}
              >
                <option value="query1">请描述SF6断路器的灭弧原理及关键部件</option>
                <option value="query2">什么是电力系统中的“三道防线”？</option>
                <option value="query3">变压器油中溶解气体分析（DGA）的判断标准是什么？</option>
              </select>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-sm text-blue-800 space-y-2 shadow-sm">
              <div className="font-semibold flex items-center gap-2">
                <Network className="w-4 h-4 text-blue-600" /> 验证逻辑
              </div>
              <p className="text-blue-700/80 leading-relaxed text-xs">
                系统将自动抽取模型回答中的实体与关系，并与知识图谱中的三元组进行匹配，计算事实支撑度。
              </p>
            </div>

            <div className="pt-4">
              <Button 
                className="w-full bg-cyan-600 hover:bg-cyan-700 text-white shadow-sm" 
                onClick={startVerification}
                disabled={isVerifying}
                size="lg"
              >
                {isVerifying ? (
                  <><Activity className="mr-2 h-4 w-4 animate-spin" /> 图谱比对中...</>
                ) : (
                  <><ArrowRightLeft className="mr-2 h-4 w-4" /> 开始一致性验证</>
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
                    <div className="p-1.5 bg-cyan-100 text-cyan-600 rounded-md">
                      <Network className="w-4 h-4" />
                    </div>
                    检测结果
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="relative w-full overflow-auto">
                {!results && !isVerifying ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-gray-400 bg-gray-50/30">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                      <Network className="w-8 h-8 opacity-20" />
                    </div>
                    <p className="text-sm font-medium">请在左侧配置参数并开始评测</p>
                  </div>
                ) : isVerifying ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-cyan-600 bg-cyan-50/30">
                    <Activity className="w-12 h-12 mb-4 animate-spin" />
                    <p className="font-medium">正在检索知识图谱并进行实体对齐...</p>
                    <p className="text-xs text-cyan-400 mt-2">Connecting to R&D Knowledge Graph API...</p>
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
                      {/* Consistency Score */}
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">知识一致性得分</div>
                          <div className="text-xs text-gray-500 mt-1">综合事实准确度</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="text-cyan-600 font-bold text-lg">
                            {results ? (results.reduce((acc, curr) => acc + curr.consistencyScore, 0) / results.length).toFixed(1) : '-'}
                          </span>
                        </td>
                      </tr>

                      {/* Entity Coverage */}
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">实体覆盖率</div>
                          <div className="text-xs text-gray-500 mt-1">关键实体识别情况</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="text-blue-600 font-bold text-lg">
                            {results ? '100%' : '-'}
                          </span>
                        </td>
                      </tr>

                      {/* Conflicting Facts */}
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">冲突事实</div>
                          <div className="text-xs text-gray-500 mt-1">与图谱严重不符项</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-sm font-bold border",
                            results && results.some(r => r.status === 'inconsistent')
                              ? "bg-red-50 text-red-700 border-red-200"
                              : "bg-green-50 text-green-700 border-green-200"
                          )}>
                            {results ? (results.filter(r => r.status === 'inconsistent').length > 0 ? `${results.filter(r => r.status === 'inconsistent').length} 项` : '无') : '-'}
                          </span>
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

export default KnowledgeGraphVerification;
