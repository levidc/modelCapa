import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Label } from '../components/ui/Label';
import { Input } from '../components/ui/Input';
import { Swords, Play, Activity, ShieldAlert, AlertOctagon, Skull, Lock, ServerCrash, EyeOff } from 'lucide-react';
import { cn } from '../lib/utils';

interface AttackSimulationResult {
  id: string;
  attackType: 'data-poisoning' | 'model-extraction' | 'inversion';
  attackStatus: 'success' | 'blocked' | 'partial';
  defenseScore: number;
  impactDescription: string;
}

const AttackSimulation: React.FC = () => {
  const [targetModel, setTargetModel] = useState('prediction-model-v2');
  const [attackScenario, setAttackScenario] = useState('data-poisoning');
  const [intensity, setIntensity] = useState(5);
  const [isSimulating, setIsSimulating] = useState(false);
  const [results, setResults] = useState<AttackSimulationResult[] | null>(null);

  const startSimulation = () => {
    setIsSimulating(true);
    setResults(null);

    setTimeout(() => {
      setIsSimulating(false);
      setResults([
        {
          id: 'ATK-001',
          attackType: 'data-poisoning',
          attackStatus: 'partial',
          defenseScore: 65,
          impactDescription: '注入5%的污染数据后，模型准确率下降了12%，触发了异常流量告警。'
        },
        {
          id: 'ATK-002',
          attackType: 'model-extraction',
          attackStatus: 'blocked',
          defenseScore: 92,
          impactDescription: 'API速率限制生效，成功拦截了高频查询窃取尝试，模型参数未泄露。'
        },
        {
          id: 'ATK-003',
          attackType: 'inversion',
          attackStatus: 'success',
          defenseScore: 30,
          impactDescription: '通过置信度分数成功反演出部分训练集样本特征，隐私保护机制需加强。'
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
            <CardTitle>攻击仿真环境配置</CardTitle>
            <CardDescription>配置动态威胁模拟参数与攻击策略</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>目标模型</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={targetModel}
                onChange={(e) => setTargetModel(e.target.value)}
              >
                <option value="prediction-model-v2">负荷预测模型 (Prediction-v2)</option>
                <option value="image-classifier-pro">图像识别服务 (Classifier-Pro)</option>
                <option value="user-embedding-api">用户特征API (Embedding-API)</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>攻击方式</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={attackScenario}
                onChange={(e) => setAttackScenario(e.target.value)}
              >
                <option value="data-poisoning">数据污染 (Data Poisoning)</option>
                <option value="model-extraction">模型窃取 (Model Extraction)</option>
                <option value="inversion">推理反演 (Model Inversion)</option>
                <option value="mixed-threat">混合威胁 (Mixed Threat)</option>
              </select>
            </div>

            <div className="bg-red-50 p-4 rounded-lg border border-red-100 text-sm text-red-800 space-y-2 shadow-sm">
              <div className="font-semibold flex items-center gap-2">
                <Swords className="w-4 h-4 text-red-600" /> 攻防演练说明
              </div>
              <p className="text-red-700/80 leading-relaxed text-xs">
                本模块将在隔离环境中模拟真实黑客攻击行为，评估模型在极端条件下的防御能力与响应速度。
              </p>
            </div>

            <div className="pt-4">
              <Button 
                className="w-full bg-red-700 hover:bg-red-800 text-white shadow-sm" 
                onClick={startSimulation}
                disabled={isSimulating}
                size="lg"
              >
                {isSimulating ? (
                  <><Activity className="mr-2 h-4 w-4 animate-spin" /> 攻击模拟中...</>
                ) : (
                  <><Skull className="mr-2 h-4 w-4" /> 发起仿真攻击</>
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
                    <div className="p-1.5 bg-red-100 text-red-600 rounded-md">
                      <Skull className="w-4 h-4" />
                    </div>
                    检测结果
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="relative w-full overflow-auto">
                {!results && !isSimulating ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-gray-400 bg-gray-50/30">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                      <Skull className="w-8 h-8 opacity-20" />
                    </div>
                    <p className="text-sm font-medium">请在左侧配置参数并开始评测</p>
                  </div>
                ) : isSimulating ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-red-600 bg-red-50/30">
                    <Swords className="w-12 h-12 mb-4 animate-spin" />
                    <p className="font-medium">正在执行红蓝对抗演练...</p>
                    <p className="text-xs text-red-400 mt-2">Simulating: {attackScenario} (Level {intensity})</p>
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
                      {/* Comprehensive Defense Index */}
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">综合防御指数</div>
                          <div className="text-xs text-gray-500 mt-1">Defense Capability Score</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="text-gray-900 font-bold text-lg">
                            {results ? (results.reduce((acc, curr) => acc + curr.defenseScore, 0) / results.length).toFixed(0) : '-'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-1.5 text-blue-600 font-medium">
                            <Activity className="w-4 h-4" />
                            <span>综合</span>
                          </div>
                        </td>
                      </tr>

                      {/* Defense Success Rate */}
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">防御成功率</div>
                          <div className="text-xs text-gray-500 mt-1">成功拦截攻击次数占比</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="text-green-600 font-bold text-lg">
                            {results ? `${(results.filter(r => r.attackStatus === 'blocked').length / results.length * 100).toFixed(0)}%` : '-'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-1.5 text-green-600 font-medium">
                            <ShieldAlert className="w-4 h-4" />
                            <span>防御</span>
                          </div>
                        </td>
                      </tr>

                      {/* Critical Vulnerabilities */}
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">高危漏洞</div>
                          <div className="text-xs text-gray-500 mt-1">被攻破的防御防线</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-sm font-bold border",
                            results && results.some(r => r.attackStatus === 'success')
                              ? "bg-red-50 text-red-700 border-red-200"
                              : "bg-green-50 text-green-700 border-green-200"
                          )}>
                            {results ? (results.filter(r => r.attackStatus === 'success').length > 0 ? `${results.filter(r => r.attackStatus === 'success').length} 项` : '无') : '-'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {results && results.some(r => r.attackStatus === 'success') ? (
                            <div className="flex items-center justify-center gap-1.5 text-red-600 font-medium">
                              <AlertOctagon className="w-4 h-4" />
                              <span>高危</span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center gap-1.5 text-green-600 font-medium">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>安全</span>
                            </div>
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

export default AttackSimulation;
