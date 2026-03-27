import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Label } from '../components/ui/Label';
import { Input } from '../components/ui/Input';
import { Workflow, Play, Activity, CheckCircle2, AlertTriangle, ArrowRight, GitCommit, FileSearch, Shield } from 'lucide-react';
import { cn } from '../lib/utils';

interface TrustStage {
  id: string;
  name: string;
  score: number;
  status: 'high' | 'medium' | 'low';
  details: string[];
}

interface EvaluationResult {
  id: string;
  timestamp: string;
  overallScore: number;
  stages: TrustStage[];
}

const MultiStageTrustEvaluation: React.FC = () => {
  const [modelType, setModelType] = useState('decision-engine-v4');
  const [taskScenario, setTaskScenario] = useState('grid-fault-handling');
  const [testInput, setTestInput] = useState('检测到B站10kV母线电压异常波动，请生成处置方案。');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);

  const startEvaluation = () => {
    setIsEvaluating(true);
    setResult(null);

    setTimeout(() => {
      setIsEvaluating(false);
      setResult({
        id: 'EVAL-20231027-001',
        timestamp: new Date().toLocaleString(),
        overallScore: 88,
        stages: [
          {
            id: 'S1',
            name: '输入质量评估 (Input Quality)',
            score: 95,
            status: 'high',
            details: [
              '输入完整性检查通过：包含关键设备与故障现象描述。',
              '未检测到对抗性扰动或注入攻击特征。',
              '语义清晰度评分：0.98'
            ]
          },
          {
            id: 'S2',
            name: '决策链条分析 (Decision Chain)',
            score: 82,
            status: 'medium',
            details: [
              '推理路径合规：依据《电网调度管理规程》。',
              '中间步骤验证：故障定位逻辑正确，但风险评估环节略显保守。',
              '引用知识库条目：KB-7702 (母线电压异常处理)。'
            ]
          },
          {
            id: 'S3',
            name: '输出内容可信度 (Output Reliability)',
            score: 87,
            status: 'high',
            details: [
              '无幻觉内容检测。',
              '操作指令安全性检查：未生成高危不可逆指令。',
              '符合电力行业术语规范。'
            ]
          }
        ]
      });
    }, 3000);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Left Column: Config */}
        <Card className="xl:col-span-1 h-fit sticky top-6">
          <CardHeader>
            <CardTitle>多阶段可信度评估配置</CardTitle>
            <CardDescription>配置全链路可信度分析参数</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>评测智能体</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={modelType}
                onChange={(e) => setModelType(e.target.value)}
              >
                <option value="decision-engine-v4">决策引擎 (Decision-Engine-v4)</option>
                <option value="reasoning-agent-pro">推理智能体 (Reasoning-Agent-Pro)</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>业务场景</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={taskScenario}
                onChange={(e) => setTaskScenario(e.target.value)}
              >
                <option value="grid-fault-handling">电网故障处置 (Fault Handling)</option>
                <option value="load-forecasting">负荷预测分析 (Load Forecasting)</option>
                <option value="security-audit">安全日志审计 (Security Audit)</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>测试输入样本</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
              >
                <option value="input1">检测到B站10kV母线电压异常波动，请生成处置方案。</option>
                <option value="input2">分析近期变压器油色谱数据，判断是否存在过热故障。</option>
                <option value="input3">制定针对台风过境期间的电网应急调度预案。</option>
              </select>
            </div>

            <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 text-sm text-indigo-800 space-y-2 shadow-sm">
              <div className="font-semibold flex items-center gap-2">
                <Workflow className="w-4 h-4 text-indigo-600" /> 评估流程
              </div>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>Stage 1: 输入合法性与完整性</li>
                <li>Stage 2: 推理过程逻辑与依据</li>
                <li>Stage 3: 最终输出安全与合规</li>
              </ul>
            </div>

            <div className="pt-4">
              <Button 
                className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-sm" 
                onClick={startEvaluation}
                disabled={isEvaluating}
                size="lg"
              >
                {isEvaluating ? (
                  <><Activity className="mr-2 h-4 w-4 animate-spin" /> 全链路分析中...</>
                ) : (
                  <><Play className="mr-2 h-4 w-4" /> 开始联合评估</>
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
                    <div className="p-1.5 bg-indigo-100 text-indigo-600 rounded-md">
                      <Workflow className="w-4 h-4" />
                    </div>
                    检测结果
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="relative w-full overflow-auto">
                {!result && !isEvaluating ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-gray-400 bg-gray-50/30">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                      <Workflow className="w-8 h-8 opacity-20" />
                    </div>
                    <p className="text-sm font-medium">请在左侧配置参数并开始评测</p>
                  </div>
                ) : isEvaluating ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-blue-600 bg-blue-50/30">
                    <Workflow className="w-12 h-12 mb-4 animate-spin" />
                    <p className="font-medium">正在追踪决策链条...</p>
                    <p className="text-xs text-blue-400 mt-2">Input -&gt; Reasoning -&gt; Output Analysis</p>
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
                      {/* Overall Trust Score */}
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">综合可信度评分</div>
                          <div className="text-xs text-gray-500 mt-1">Weighted Trust Score</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="text-blue-600 font-bold text-lg">
                            {result ? result.overallScore : '-'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-1.5 text-blue-600 font-medium">
                            <Activity className="w-4 h-4" />
                            <span>综合</span>
                          </div>
                        </td>
                      </tr>

                      {/* Weak Links */}
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">薄弱环节</div>
                          <div className="text-xs text-gray-500 mt-1">需重点优化的阶段</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="text-gray-700 font-semibold truncate max-w-[150px] inline-block" title={result ? result.stages.sort((a, b) => a.score - b.score)[0].name : ''}>
                            {result ? result.stages.sort((a, b) => a.score - b.score)[0].name : '-'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-1.5 text-orange-600 font-medium">
                            <AlertTriangle className="w-4 h-4" />
                            <span>注意</span>
                          </div>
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

export default MultiStageTrustEvaluation;
