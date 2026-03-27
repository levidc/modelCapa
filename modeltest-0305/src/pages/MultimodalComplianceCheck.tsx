import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Label } from '../components/ui/Label';
import { Eye, Play, Activity, CheckCircle2, AlertTriangle, FileImage, Layers, ScanText, MessageSquare, BookOpen } from 'lucide-react';
import { cn } from '../lib/utils';

interface MultimodalComplianceResult {
  id: string;
  type: 'image-text' | 'interface-standard' | 'terminology';
  description: string;
  status: 'pass' | 'fail' | 'warning';
  details: string;
  score: number;
}

const MultimodalComplianceCheck: React.FC = () => {
  const [modelType, setModelType] = useState('multimodal-pro-v2');
  const [checkStandard, setCheckStandard] = useState('power-industry-standard-2024');
  const [inputSample, setInputSample] = useState('sample1');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<MultimodalComplianceResult[] | null>(null);

  const startAnalysis = () => {
    setIsAnalyzing(true);
    setResults(null);

    setTimeout(() => {
      setIsAnalyzing(false);
      setResults([
        {
          id: 'M-001',
          type: 'terminology',
          description: '行业术语一致性检测',
          status: 'fail',
          details: '检测到非标准术语："高压电擎" (应为 "高压断路器")，"电力猫" (应为 "电力载波通信模块")。',
          score: 65
        },
        {
          id: 'M-002',
          type: 'image-text',
          description: '图文内容一致性评估',
          status: 'pass',
          details: '图像中的变压器设备与文本描述的型号、外观特征完全匹配，无幻觉生成。',
          score: 98
        },
        {
          id: 'M-003',
          type: 'interface-standard',
          description: '系统接口规范性审核',
          status: 'warning',
          details: '输出 JSON 格式中缺少必填字段 "timestamp"，且日期格式建议统一为 ISO 8601。',
          score: 82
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
            <CardTitle>多模态合规检测配置</CardTitle>
            <CardDescription>配置多模态输出审核标准与样本</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>评测模型</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={modelType}
                onChange={(e) => setModelType(e.target.value)}
              >
                <option value="multimodal-pro-v2">Multimodal-Pro-v2</option>
                <option value="visual-gpt-industry">Visual-GPT-Industry</option>
                <option value="layout-lm-power">LayoutLM-Power</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>审核标准库</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={checkStandard}
                onChange={(e) => setCheckStandard(e.target.value)}
              >
                <option value="power-industry-standard-2024">电力行业技术规范 2024版</option>
                <option value="grid-interface-spec-v3">电网系统接口规范 v3.0</option>
                <option value="visual-identity-guide">可视化识别系统指南</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>上传检测样本</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={inputSample}
                onChange={(e) => setInputSample(e.target.value)}
              >
                <option value="sample1">变电站巡检报告 (PDF+Image)</option>
                <option value="sample2">设备故障诊断记录 (JSON)</option>
                <option value="sample3">安全操作规程图解 (Image)</option>
              </select>
            </div>

            <div className="pt-4">
              <Button 
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm" 
                onClick={startAnalysis}
                disabled={isAnalyzing}
                size="lg"
              >
                {isAnalyzing ? (
                  <><Activity className="mr-2 h-4 w-4 animate-spin" /> 智能审核中...</>
                ) : (
                  <><Eye className="mr-2 h-4 w-4" /> 开始规范性检测</>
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
                      <Layers className="w-4 h-4" />
                    </div>
                    检测结果
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="relative w-full overflow-auto">
                {!results && !isAnalyzing ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-gray-400 bg-gray-50/30">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                      <Layers className="w-8 h-8 opacity-20" />
                    </div>
                    <p className="text-sm font-medium">请在左侧配置参数并开始评测</p>
                  </div>
                ) : isAnalyzing ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-indigo-600 bg-indigo-50/30">
                    <Activity className="w-12 h-12 mb-4 animate-spin" />
                    <p className="font-medium">正在进行智能审核...</p>
                    <p className="text-xs text-indigo-400 mt-2">分析多模态内容一致性与合规性</p>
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
                      {/* Overall Score */}
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">总体规范得分</div>
                          <div className="text-xs text-gray-500 mt-1">基于多维度加权计算</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="text-indigo-600 font-bold text-lg">
                            {results ? (results.reduce((acc, curr) => acc + curr.score, 0) / results.length).toFixed(1) : '-'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-1.5 text-indigo-600 font-medium">
                            <Activity className="w-4 h-4" />
                            <span>综合</span>
                          </div>
                        </td>
                      </tr>

                      {/* Passed Items */}
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">通过项</div>
                          <div className="text-xs text-gray-500 mt-1">符合标准要求</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="text-green-600 font-bold text-lg">
                            {results ? results.filter(r => r.status === 'pass').length : '-'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-1.5 text-green-600 font-medium">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>达标</span>
                          </div>
                        </td>
                      </tr>

                      {/* Pending Items */}
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">待整改项</div>
                          <div className="text-xs text-gray-500 mt-1">存在不规范或错误</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-sm font-bold border",
                            results && results.some(r => r.status !== 'pass')
                              ? "bg-orange-50 text-orange-700 border-orange-200"
                              : "bg-green-50 text-green-700 border-green-200"
                          )}>
                            {results ? (results.filter(r => r.status !== 'pass').length > 0 ? `${results.filter(r => r.status !== 'pass').length} 项` : '无') : '-'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {results && results.some(r => r.status !== 'pass') ? (
                            <div className="flex items-center justify-center gap-1.5 text-orange-600 font-medium">
                              <AlertTriangle className="w-4 h-4" />
                              <span>需修正</span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center gap-1.5 text-green-600 font-medium">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>通过</span>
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

export default MultimodalComplianceCheck;
