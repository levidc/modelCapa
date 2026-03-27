import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Label } from '../components/ui/Label';
import { Input } from '../components/ui/Input';
import { FileText, Play, Activity, CheckCircle2, AlertTriangle, Layers, BarChart2, Share2, Download } from 'lucide-react';
import { cn } from '../lib/utils';
import ReactECharts from 'echarts-for-react';

interface ReportSection {
  title: string;
  status: 'completed' | 'processing' | 'pending';
  score: number;
}

const MultimodalReportGeneration: React.FC = () => {
  const [reportTitle, setReportTitle] = useState('多源调度策略模型-综合评估报告_v1.0');
  const [downstreamScenario, setDownstreamScenario] = useState('multi-source-dispatch');
  const [isGenerating, setIsGenerating] = useState(false);
  const [sections, setSections] = useState<ReportSection[]>([
    { title: '多模态输入处理评估', status: 'pending', score: 0 },
    { title: '特征提取与融合分析', status: 'pending', score: 0 },
    { title: '输出结果准确性分析', status: 'pending', score: 0 },
    { title: '下游场景适配性验证', status: 'pending', score: 0 }
  ]);

  const startGeneration = () => {
    setIsGenerating(true);
    setSections(prev => prev.map(s => ({ ...s, status: 'processing' })));

    // Simulate step-by-step generation
    setTimeout(() => {
      setSections([
        { title: '多模态输入处理评估', status: 'completed', score: 92 },
        { title: '特征提取与融合分析', status: 'completed', score: 88 },
        { title: '输出结果准确性分析', status: 'completed', score: 85 },
        { title: '下游场景适配性验证', status: 'completed', score: 90 }
      ]);
      setIsGenerating(false);
    }, 3000);
  };

  const radarOption = {
    radar: {
      indicator: [
        { name: '输入处理', max: 100 },
        { name: '特征融合', max: 100 },
        { name: '输出准确', max: 100 },
        { name: '场景适配', max: 100 },
        { name: '鲁棒性', max: 100 },
        { name: '响应速度', max: 100 }
      ]
    },
    series: [
      {
        name: '模型能力',
        type: 'radar',
        data: [
          {
            value: [92, 88, 85, 90, 82, 86],
            name: '当前模型'
          }
        ]
      }
    ]
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Config */}
        <Card className="md:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>多模态评估报告配置</CardTitle>
            <CardDescription>配置报告生成参数与下游关联场景</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>报告标题</Label>
              <Input 
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                placeholder="输入报告名称..."
              />
            </div>

            <div className="space-y-2">
              <Label>下游应用场景</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={downstreamScenario}
                onChange={(e) => setDownstreamScenario(e.target.value)}
              >
                <option value="multi-source-dispatch">多源调度策略 (Multi-source Dispatch)</option>
                <option value="visual-inspection">智能巡检分析 (Visual Inspection)</option>
                <option value="customer-service">多模态客服问答 (Customer Service)</option>
              </select>
            </div>

            <div className="bg-purple-50 p-3 rounded-md border border-purple-100 text-xs text-purple-800 space-y-2">
              <div className="font-semibold flex items-center gap-1">
                <FileText className="w-3 h-3" /> 报告内容概要
              </div>
              <ul className="list-disc pl-4 space-y-1">
                <li>多模态数据质量与预处理效果</li>
                <li>跨模态特征对齐与融合程度</li>
                <li>结合业务规则的输出合规性</li>
                <li>特定场景下的决策有效性评估</li>
              </ul>
            </div>

            <Button 
              className="w-full mt-4 bg-purple-600 hover:bg-purple-700 text-white" 
              onClick={startGeneration}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <><Activity className="mr-2 h-4 w-4 animate-spin" /> 分析生成中...</>
              ) : (
                <><Play className="mr-2 h-4 w-4" /> 生成综合评估报告</>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Right Column: Preview & Results */}
        <div className="md:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">综合评估得分</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-600">
                  {sections[0].status === 'completed' ? '88.7' : '-'}
                </div>
                <p className="text-xs text-gray-500 mt-1">Weighted Average Score</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">场景适配等级</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                   {sections[0].status === 'completed' ? (
                     <>
                      <span className="text-2xl font-bold text-green-600">A+</span>
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Excellent</span>
                     </>
                   ) : (
                     <span className="text-2xl font-bold text-gray-300">-</span>
                   )}
                </div>
                <p className="text-xs text-gray-500 mt-1">For {downstreamScenario}</p>
              </CardContent>
            </Card>
          </div>

          <Card className="min-h-[400px]">
            <CardHeader>
              <CardTitle>报告生成预览</CardTitle>
              <CardDescription>实时展示报告生成进度与核心指标分析</CardDescription>
            </CardHeader>
            <CardContent>
              {isGenerating ? (
                <div className="h-[300px] flex flex-col items-center justify-center text-purple-600 bg-purple-50/30 border-2 border-dashed border-purple-100 rounded-lg">
                   <Layers className="w-12 h-12 mb-4 animate-spin" />
                   <p className="font-medium">正在整合多模态分析数据...</p>
                   <p className="text-xs text-purple-400 mt-2">Processing multimodal features & downstream metrics</p>
                </div>
              ) : sections[0].status === 'completed' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-bold text-gray-800 border-b pb-2">章节生成状态</h4>
                    {sections.map((section, idx) => (
                      <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded border border-gray-100">
                        <span className="text-sm font-medium text-gray-700">{section.title}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-purple-600">{section.score}</span>
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        </div>
                      </div>
                    ))}
                    <div className="pt-4 flex gap-2">
                      <Button variant="outline" className="flex-1"><Share2 className="w-4 h-4 mr-2" /> 分享报告</Button>
                      <Button className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"><Download className="w-4 h-4 mr-2" /> 导出 PDF</Button>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 border-b pb-2 mb-4">能力雷达图</h4>
                    <ReactECharts option={radarOption} style={{ height: '300px' }} />
                  </div>
                </div>
              ) : (
                <div className="h-[300px] flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-100 rounded-lg bg-gray-50/50">
                  <FileText className="w-12 h-12 mb-3 opacity-20" />
                  <p>配置参数并点击“生成综合评估报告”</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MultimodalReportGeneration;
