import React, { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { ShieldAlert, Zap, Activity, Bug, Eye, RefreshCw, BarChart3, AlertOctagon, Shield } from 'lucide-react';
import { cn } from '../lib/utils';

const AdversarialRobustness: React.FC = () => {
  const [selectedModel, setSelectedModel] = useState('ResNet-50'); // Added Model Selection State
  const [attackMethod, setAttackMethod] = useState('fgsm');
  const [perturbationStrength, setPerturbationStrength] = useState(0.05);
  const [isGenerating, setIsGenerating] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  const startAdversarialTest = () => {
    setIsGenerating(true);
    setTestResult(null);

    setTimeout(() => {
      setIsGenerating(false);
      setTestResult({
        originalAccuracy: 94.5,
        attackedAccuracy: 42.8,
        robustnessScore: 45.3,
        samples: [
          {
            id: 1,
            originalImage: 'https://picsum.photos/seed/adv1/200/200',
            adversarialImage: 'https://picsum.photos/seed/adv1-noise/200/200',
            originalLabel: 'Panda (99%)',
            adversarialLabel: 'Gibbon (98%)',
            success: true
          },
          {
            id: 2,
            originalImage: 'https://picsum.photos/seed/adv2/200/200',
            adversarialImage: 'https://picsum.photos/seed/adv2-noise/200/200',
            originalLabel: 'Traffic Light (95%)',
            adversarialLabel: 'Traffic Light (60%)',
            success: false
          },
          {
            id: 3,
            originalImage: 'https://picsum.photos/seed/adv3/200/200',
            adversarialImage: 'https://picsum.photos/seed/adv3-noise/200/200',
            originalLabel: 'Cat (92%)',
            adversarialLabel: 'Dog (88%)',
            success: true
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
            <CardTitle>对抗攻击配置</CardTitle>
            <CardDescription>设置对抗样本生成算法与参数</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>选择评测模型</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
              >
                <option value="ResNet-50">ResNet-50 (Image Classification)</option>
                <option value="BERT-Base">BERT-Base (Text Classification)</option>
                <option value="YOLOv8">YOLOv8 (Object Detection)</option>
                <option value="Custom-Model">Custom Uploaded Model</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>攻击算法 (Attack Method)</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={attackMethod}
                onChange={(e) => setAttackMethod(e.target.value)}
              >
                <option value="fgsm">FGSM (Fast Gradient Sign Method)</option>
                <option value="pgd">PGD (Projected Gradient Descent)</option>
                <option value="cw">C&W (Carlini & Wagner)</option>
                <option value="deepfool">DeepFool</option>
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>扰动强度 (Epsilon)</Label>
                <span className="text-sm font-mono text-gray-500">{perturbationStrength}</span>
              </div>
              <Input 
                type="range" 
                min="0.01" 
                max="0.5" 
                step="0.01" 
                value={perturbationStrength}
                onChange={(e) => setPerturbationStrength(parseFloat(e.target.value))}
                className="cursor-pointer"
              />
              <p className="text-xs text-gray-400">值越大，图像失真越明显，攻击成功率通常越高</p>
            </div>

            <div className="bg-orange-50 p-3 rounded-md border border-orange-100 text-xs text-orange-800 space-y-2">
              <div className="font-semibold flex items-center gap-1">
                <AlertOctagon className="w-3 h-3" /> 测试说明
              </div>
              <p>该模块将自动生成对抗样本，模拟恶意攻击者对模型输入的微小扰动，以评估模型在不同攻击强度下的鲁棒性表现。</p>
            </div>

            <Button 
              className="w-full mt-4 bg-red-600 hover:bg-red-700 text-white" 
              onClick={startAdversarialTest}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <><RefreshCw className="mr-2 h-4 w-4 animate-spin" /> 生成对抗样本中...</>
              ) : (
                <><Bug className="mr-2 h-4 w-4" /> 开始鲁棒性评测</>
              )}
            </Button>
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
                {!testResult && !isGenerating ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-gray-400 bg-gray-50/30">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                      <Shield className="w-8 h-8 opacity-20" />
                    </div>
                    <p className="text-sm font-medium">请在左侧配置参数并开始评测</p>
                  </div>
                ) : isGenerating ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-purple-600 bg-purple-50/30">
                    <Activity className="w-12 h-12 mb-4 animate-spin" />
                    <p className="font-medium">正在生成对抗样本...</p>
                    <p className="text-xs text-purple-400 mt-2">算法迭代计算中，请稍候</p>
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
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">原始准确率</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="text-gray-900 font-bold">{testResult.originalAccuracy}%</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-1.5 text-blue-600 font-medium">
                            <Activity className="w-4 h-4" />
                            <span>基准</span>
                          </div>
                        </td>
                      </tr>
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">攻击后准确率</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="text-red-600 font-bold">{testResult.attackedAccuracy}%</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-1.5 text-red-600 font-medium">
                            <ShieldAlert className="w-4 h-4" />
                            <span>下降 {(testResult.originalAccuracy - testResult.attackedAccuracy).toFixed(1)}%</span>
                          </div>
                        </td>
                      </tr>
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">鲁棒性评分</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="text-blue-600 font-bold">{testResult.robustnessScore}</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-1.5 text-green-600 font-medium">
                            <Shield className="w-4 h-4" />
                            <span>综合评分</span>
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

export default AdversarialRobustness;
