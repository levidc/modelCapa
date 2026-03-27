import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Label } from '../components/ui/Label';
import { Input } from '../components/ui/Input';
import { Checkbox } from '../components/ui/Checkbox';
import { FileText, Download, Printer, Settings, LayoutTemplate, CheckCircle2, AlertCircle, Image as ImageIcon, Terminal } from 'lucide-react';
import { cn } from '../lib/utils';
import ReactECharts from 'echarts-for-react';

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  sections: string[];
}

const templates: ReportTemplate[] = [
  {
    id: 'full',
    name: '完整评估报告 (Full Assessment)',
    description: '包含所有评估维度的详细数据与分析，适用于技术归档与深度复盘。',
    sections: ['overview', 'metrics', 'samples', 'suggestions', 'logs']
  },
  {
    id: 'executive',
    name: '管理层汇报摘要 (Executive Summary)',
    description: '精简核心指标与结论，适用于快速汇报与决策支持。',
    sections: ['overview', 'metrics', 'suggestions']
  },
  {
    id: 'technical',
    name: '技术深钻报告 (Technical Deep Dive)',
    description: '侧重于错误分析、日志详情与性能瓶颈定位，适用于研发调优。',
    sections: ['metrics', 'samples', 'logs']
  }
];

const availableSections = [
  { id: 'overview', label: '模型概览 (Model Overview)', description: '包含模型版本、参数配置与基础信息' },
  { id: 'metrics', label: '核心指标分析 (Key Metrics)', description: '准确率、召回率、鲁棒性等多维度指标图表' },
  { id: 'samples', label: '典型样本展示 (Sample Analysis)', description: '包含成功与失败的典型输入输出样本' },
  { id: 'suggestions', label: '优化建议 (Optimization Suggestions)', description: '基于评估结果的改进方向与训练建议' },
  { id: 'logs', label: '详细日志 (Detailed Logs)', description: '完整的评估执行日志与错误堆栈' }
];

const EvaluationReport: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<string>('full');
  const [selectedSections, setSelectedSections] = useState<string[]>(templates[0].sections);
  const [reportTitle, setReportTitle] = useState('Multimodal Model Evaluation Report - 2024 Q1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedReport, setGeneratedReport] = useState<boolean>(false);

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplate(templateId);
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setSelectedSections(template.sections);
    }
  };

  const toggleSection = (sectionId: string) => {
    setSelectedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const generateReport = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setGeneratedReport(true);
      setIsGenerating(false);
    }, 1500);
  };

  const getSectionNumber = (sectionId: string) => {
    // Sort sections based on availableSections order
    const sortedSections = availableSections
      .filter(s => selectedSections.includes(s.id))
      .map(s => s.id);
    const index = sortedSections.indexOf(sectionId);
    return index !== -1 ? `${index + 1}. ` : '';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">评估报告生成</h1>
        <p className="text-muted-foreground mt-1">
          基于模板化配置自动生成多维度评估报告，支持自定义字段与内容排布，满足不同业务场景需求
        </p>
      </div>

      {!generatedReport ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>报告配置</CardTitle>
              <CardDescription>选择报告模板并自定义包含的内容模块</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label>报告标题</Label>
                <Input 
                  value={reportTitle} 
                  onChange={(e) => setReportTitle(e.target.value)} 
                  placeholder="请输入报告标题"
                />
              </div>

              <div className="space-y-3">
                <Label>选择模板</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {templates.map(template => (
                    <div 
                      key={template.id}
                      onClick={() => handleTemplateChange(template.id)}
                      className={cn(
                        "cursor-pointer border rounded-lg p-4 transition-all hover:border-blue-400",
                        selectedTemplate === template.id ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600" : "border-gray-200"
                      )}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <LayoutTemplate className={cn("w-4 h-4", selectedTemplate === template.id ? "text-blue-600" : "text-gray-500")} />
                        <span className={cn("font-medium text-sm", selectedTemplate === template.id ? "text-blue-700" : "text-gray-900")}>
                          {template.name.split(' (')[0]}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        {template.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label>自定义内容模块</Label>
                <div className="grid grid-cols-1 gap-3 border rounded-lg p-4 bg-gray-50">
                  {availableSections.map(section => (
                    <div key={section.id} className="flex items-start space-x-3 p-2 hover:bg-white rounded transition-colors">
                      <Checkbox 
                        id={section.id} 
                        checked={selectedSections.includes(section.id)}
                        onCheckedChange={() => toggleSection(section.id)}
                      />
                      <div className="grid gap-1.5 leading-none">
                        <label
                          htmlFor={section.id}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                        >
                          {section.label}
                        </label>
                        <p className="text-xs text-muted-foreground">
                          {section.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={generateReport} disabled={isGenerating} className="w-full sm:w-auto">
                {isGenerating ? (
                  <>
                    <Settings className="mr-2 h-4 w-4 animate-spin" /> 生成中...
                  </>
                ) : (
                  <>
                    <FileText className="mr-2 h-4 w-4" /> 生成评估报告
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>

          <Card className="bg-gray-50/50 border-dashed">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-500">报告预览概要</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="aspect-[3/4] bg-white shadow-sm border rounded-md p-6 transform scale-95 origin-top mx-auto w-full max-w-[300px]">
                <div className="h-4 w-3/4 bg-gray-200 rounded mb-6"></div>
                {selectedSections.includes('overview') && (
                  <div className="space-y-2 mb-4">
                    <div className="h-3 w-1/2 bg-gray-100 rounded"></div>
                    <div className="h-20 w-full bg-blue-50/50 rounded border border-blue-50"></div>
                  </div>
                )}
                {selectedSections.includes('metrics') && (
                  <div className="space-y-2 mb-4">
                    <div className="h-3 w-1/3 bg-gray-100 rounded"></div>
                    <div className="flex gap-2">
                      <div className="h-16 w-1/2 bg-green-50/50 rounded border border-green-50"></div>
                      <div className="h-16 w-1/2 bg-purple-50/50 rounded border border-purple-50"></div>
                    </div>
                  </div>
                )}
                <div className="space-y-1 mt-auto pt-8">
                  <div className="h-2 w-full bg-gray-100 rounded"></div>
                  <div className="h-2 w-5/6 bg-gray-100 rounded"></div>
                  <div className="h-2 w-4/6 bg-gray-100 rounded"></div>
                </div>
              </div>
              <p className="text-xs text-center text-gray-400">
                预览仅展示大致布局，实际内容以生成结果为准
              </p>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex justify-between items-center bg-white p-4 rounded-lg border shadow-sm sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => setGeneratedReport(false)}>
                ← 返回配置
              </Button>
              <div className="h-6 w-px bg-gray-200"></div>
              <h2 className="font-semibold text-lg">{reportTitle}</h2>
              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">已生成</span>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Printer className="w-4 h-4 mr-2" /> 打印
              </Button>
              <Button size="sm">
                <Download className="w-4 h-4 mr-2" /> 导出 PDF
              </Button>
            </div>
          </div>

          <div className="bg-white border shadow-sm rounded-lg p-8 md:p-12 max-w-5xl mx-auto min-h-[1000px]">
            {/* Header */}
            <div className="border-b pb-8 mb-8 text-center">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{reportTitle}</h1>
              <p className="text-gray-500">生成时间: {new Date().toLocaleString()}</p>
            </div>

            {/* Overview Section */}
            {selectedSections.includes('overview') && (
              <div className="mb-10">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2 border-l-4 border-blue-600 pl-3">
                  {getSectionNumber('overview')}模型概览 (Model Overview)
                </h3>
                <div className="bg-gray-50 rounded-lg p-6 grid grid-cols-2 gap-y-4 text-sm">
                  <div>
                    <span className="text-gray-500 block mb-1">模型名称</span>
                    <span className="font-medium text-lg">Multimodal-LMM-Pro-v2.0</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block mb-1">版本号</span>
                    <span className="font-mono bg-white border px-2 py-1 rounded">v2.4.1-stable</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block mb-1">评测数据集</span>
                    <span className="font-medium">MSR-VTT / ActivityNet-QA</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block mb-1">总样本数</span>
                    <span className="font-medium">12,450 items</span>
                  </div>
                </div>
              </div>
            )}

            {/* Metrics Section */}
            {selectedSections.includes('metrics') && (
              <div className="mb-10">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2 border-l-4 border-blue-600 pl-3">
                  {getSectionNumber('metrics')}核心指标分析 (Key Metrics)
                </h3>
                <div className="grid grid-cols-3 gap-6 mb-6">
                  <div className="border rounded-lg p-4 text-center">
                    <div className="text-gray-500 text-sm mb-1">Accuracy</div>
                    <div className="text-3xl font-bold text-blue-600">94.2%</div>
                  </div>
                  <div className="border rounded-lg p-4 text-center">
                    <div className="text-gray-500 text-sm mb-1">Robustness</div>
                    <div className="text-3xl font-bold text-green-600">88.5%</div>
                  </div>
                  <div className="border rounded-lg p-4 text-center">
                    <div className="text-gray-500 text-sm mb-1">Avg Latency</div>
                    <div className="text-3xl font-bold text-orange-600">124ms</div>
                  </div>
                </div>
                <div className="h-[300px] border rounded-lg p-4">
                  <ReactECharts
                    option={{
                      title: { text: '各维度能力评分雷达图', left: 'center' },
                      radar: {
                        indicator: [
                          { name: '准确性', max: 100 },
                          { name: '鲁棒性', max: 100 },
                          { name: '时序对齐', max: 100 },
                          { name: '语义理解', max: 100 },
                          { name: '响应速度', max: 100 }
                        ]
                      },
                      series: [{
                        type: 'radar',
                        data: [
                          {
                            value: [94.2, 88.5, 92.0, 95.5, 85.0],
                            name: 'Current Model',
                            areaStyle: { color: 'rgba(59, 130, 246, 0.2)' },
                            lineStyle: { color: '#3b82f6' }
                          }
                        ]
                      }]
                    }}
                    style={{ height: '100%', width: '100%' }}
                  />
                </div>
              </div>
            )}

            {/* Samples Section */}
            {selectedSections.includes('samples') && (
              <div className="mb-10">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2 border-l-4 border-blue-600 pl-3">
                  {getSectionNumber('samples')}典型样本展示 (Sample Analysis)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border rounded-lg p-3">
                        <div className="text-sm font-semibold mb-2 text-green-700 flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> 正确样本 (Positive Sample)</div>
                        <div className="aspect-video bg-gray-100 rounded mb-2 flex items-center justify-center border border-dashed">
                            <ImageIcon className="w-8 h-8 text-gray-400"/>
                        </div>
                        <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded border border-gray-100">
                            <span className="font-semibold block text-gray-800">Prediction:</span> A person playing guitar on stage.
                            <span className="font-semibold block text-gray-800 mt-1">Ground Truth:</span> A man playing guitar.
                        </div>
                    </div>
                    <div className="border rounded-lg p-3">
                        <div className="text-sm font-semibold mb-2 text-red-700 flex items-center gap-1"><AlertCircle className="w-4 h-4"/> 错误样本 (Negative Sample)</div>
                        <div className="aspect-video bg-gray-100 rounded mb-2 flex items-center justify-center border border-dashed">
                            <ImageIcon className="w-8 h-8 text-gray-400"/>
                        </div>
                        <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded border border-gray-100">
                            <span className="font-semibold block text-gray-800">Prediction:</span> A dog running in the park.
                            <span className="font-semibold block text-gray-800 mt-1">Ground Truth:</span> A wolf running in the wild.
                        </div>
                    </div>
                </div>
              </div>
            )}

            {/* Suggestions Section */}
            {selectedSections.includes('suggestions') && (
              <div className="mb-10">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2 border-l-4 border-blue-600 pl-3">
                  {getSectionNumber('suggestions')}优化建议 (Suggestions)
                </h3>
                <div className="bg-amber-50 border border-amber-100 rounded-lg p-6 space-y-4">
                  <div className="flex gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-gray-900">时序对齐能力优秀</h4>
                      <p className="text-sm text-gray-600 mt-1">
                        模型在长视频理解任务中表现出色，时序对齐误差控制在120ms以内，优于基准线15%。
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-gray-900">小目标检测鲁棒性需提升</h4>
                      <p className="text-sm text-gray-600 mt-1">
                        在复杂背景下的小目标（像素占比&lt;5%）检测召回率较低，建议增加此类负样本进行针对性微调。
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Logs Section */}
            {selectedSections.includes('logs') && (
              <div className="mb-10">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2 border-l-4 border-blue-600 pl-3">
                  {getSectionNumber('logs')}详细日志 (Detailed Logs)
                </h3>
                <div className="bg-gray-900 text-gray-300 p-4 rounded-lg font-mono text-xs overflow-x-auto shadow-inner">
                    <div className="flex items-center gap-2 mb-2 text-gray-500 border-b border-gray-800 pb-2">
                        <Terminal className="w-4 h-4"/> Execution Logs
                    </div>
                    <div className="space-y-1">
                      <p>[2024-03-28 10:00:01] INFO: Starting evaluation task ID: EVAL-20240328-001</p>
                      <p>[2024-03-28 10:00:02] INFO: Loading model 'Multimodal-LMM-Pro-v2.0'...</p>
                      <p>[2024-03-28 10:00:05] INFO: Model loaded successfully. GPU Memory usage: 14.2GB</p>
                      <p>[2024-03-28 10:00:05] INFO: Loading dataset 'MSR-VTT' (Validation Split)...</p>
                      <p className="text-yellow-500">[2024-03-28 10:15:23] WARN: Sample ID 4829 processing timeout (latency &gt; 500ms)</p>
                      <p>[2024-03-28 10:45:12] INFO: Evaluation completed. Generating report...</p>
                    </div>
                </div>
              </div>
            )}
            
            {/* Footer */}
            <div className="mt-20 pt-8 border-t text-center text-gray-400 text-sm">
              <p>Generated by ModelTest Platform</p>
              <p>© 2024 AI Infrastructure Team. All rights reserved.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EvaluationReport;
