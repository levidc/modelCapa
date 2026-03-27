import React, { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs';
import { Upload, Play, BarChart2, Activity, Zap, Image as ImageIcon, CheckCircle2, AlertTriangle, Clock, ThumbsUp, ThumbsDown, GitBranch, Database, FileText, Video, Layers, LayoutTemplate, Printer, Download, Settings, Terminal, X, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

// Types for Image Task Evaluation
type TaskType = 'image-classification' | 'image-segmentation' | 'video-classification' | 'object-detection' | 'action-recognition';

interface EvaluationTask {
  id: string;
  name: string;
  type: TaskType;
  dataset: string;
  model: string;
  status: 'idle' | 'running' | 'completed' | 'failed';
  progress: number;
  result?: {
    accuracy: number;
    precision: number;
    recall: number;
    f1Score: number;
  };
  createdAt: string;
}

// Types for Stress Testing
interface StressTestConfig {
  model: string;
  concurrency: number;
  duration: number; // seconds
  inputType: 'image-classification' | 'action-recognition';
}

interface TestSample {
  id: string;
  imageUrl: string;
  inputDescription: string;
  prediction: string;
  groundTruth: string;
  isCorrect: boolean;
  latency: number;
}

interface StressTestResult {
  id: string;
  timestamp: string;
  config: StressTestConfig;
  status: 'running' | 'completed';
  metrics: {
    avgLatency: number;
    p95Latency: number;
    p99Latency: number;
    errorRate: number;
    qps: number;
  };
  samples: TestSample[];
}

// Types for Multimodal Evaluation
interface ManualReviewItem {
  id: string;
  type: 'image-text' | 'video-qa';
  input: string; // URL or text
  modelOutput: string;
  status: 'pending' | 'reviewed';
  scores?: {
    consistency: number;
    completeness: number;
    rationality: number;
  };
}

interface MultimodalHistoryItem {
  id: string;
  type: 'manual-understanding' | 'adaptability' | 'video-qa';
  taskName: string;
  model: string;
  version: string;
  modality: string;
  dataset?: string;
  score: number;
  date: string;
  status: 'completed' | 'failed';
  config: {
    temperature: number;
    maxTokens: number;
    topP: number;
  };
  inputSample?: string;
  outputSample?: string;
  metrics: {
    accuracy: number;
    robustness: number;
    alignment: number;
  };
  trainingSuggestion: string;
  description?: string;
  // Specific data for different types
  manualScores?: {
    consistency: number;
    completeness: number;
    rationality: number;
  };
  radarData?: {
    indicator: { name: string; max: number }[];
    value: number[];
  };
  videoQAResult?: {
    eventAccuracy: number;
    temporalSync: number;
    semanticFusion: number;
  };
}

// Report Types & Constants
interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  sections: string[];
}

const reportTemplates: ReportTemplate[] = [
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

const availableReportSections = [
  { id: 'overview', label: '模型概览 (Model Overview)', description: '包含模型版本、参数配置与基础信息' },
  { id: 'metrics', label: '核心指标分析 (Key Metrics)', description: '准确率、召回率、鲁棒性等多维度指标图表' },
  { id: 'samples', label: '典型样本展示 (Sample Analysis)', description: '包含成功与失败的典型输入输出样本' },
  { id: 'suggestions', label: '优化建议 (Optimization Suggestions)', description: '基于评估结果的改进方向与训练建议' },
  { id: 'logs', label: '详细日志 (Detailed Logs)', description: '完整的评估执行日志与错误堆栈' }
];

const ModelEvaluation: React.FC = () => {
  const [activeTab, setActiveTab] = useState('automated-eval');
  
  // State for Automated Evaluation
  const [selectedTaskType, setSelectedTaskType] = useState<TaskType>('image-classification');
  const [selectedModel, setSelectedModel] = useState<string>('Multimodal-LMM-Pro-v2.0');
  const [datasetSource, setDatasetSource] = useState<'existing' | 'upload'>('existing');
  const [selectedExistingDataset, setSelectedExistingDataset] = useState<string>('ImageNet-1K (Validation)');
  const [uploadedDataset, setUploadedDataset] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isRunningEval, setIsRunningEval] = useState(false);
  const [evalResult, setEvalResult] = useState<EvaluationTask | null>(null);

  // State for Visual Large Model Eval (Stress Testing)
  const [stressConfig, setStressConfig] = useState<StressTestConfig>({
    model: 'Multimodal-LMM-Pro-v2.0',
    concurrency: 10,
    duration: 60,
    inputType: 'image-classification'
  });
  const [isStressTesting, setIsStressTesting] = useState(false);
  const [stressResult, setStressResult] = useState<StressTestResult | null>(null);
  const [sampleFilter, setSampleFilter] = useState<'all' | 'error' | 'correct'>('all');

  // State for Multimodal Eval
  const [activeMultimodalSubTab, setActiveMultimodalSubTab] = useState<'manual' | 'adaptability' | 'history' | 'video-qa'>('manual');
  
  // Video QA & Temporal Eval State
  const [videoQAModel, setVideoQAModel] = useState<string>('Multimodal-LMM-Pro-v2.0');
  const [videoQADataset, setVideoQADataset] = useState<string>('MSR-VTT');
  const [isVideoQARunning, setIsVideoQARunning] = useState(false);
  const [videoQAResult, setVideoQAResult] = useState<any | null>(null);

  const startVideoQAEval = () => {
    setIsVideoQARunning(true);
    setTimeout(() => {
      setVideoQAResult({
        eventAccuracy: 85.4,
        temporalSync: 92.1,
        semanticFusion: 88.7,
      });
      setIsVideoQARunning(false);
    }, 2500);
  };
  
  // Manual Evaluation State
  const [manualEvalModel, setManualEvalModel] = useState<string>('Multimodal-LMM-Pro-v2.0');
  const [manualEvalInput, setManualEvalInput] = useState<string>(''); // For text/url
  const [manualEvalFile, setManualEvalFile] = useState<File | null>(null);
  const [isGeneratingManualOutput, setIsGeneratingManualOutput] = useState(false);
  
  // Adaptability Evaluation State
  const [adaptabilityModel, setAdaptabilityModel] = useState<string>('Multimodal-LMM-Pro-v2.0');
  
  const [manualReviews, setManualReviews] = useState<ManualReviewItem[]>([
    {
      id: 'MR-001',
      type: 'image-text',
      input: 'https://picsum.photos/seed/mr1/300/200',
      modelOutput: 'A cat sitting on a wooden fence during sunset.',
      status: 'pending'
    },
    {
      id: 'MR-002',
      type: 'video-qa',
      input: 'https://picsum.photos/seed/mr2/300/200', // Mock video thumb
      modelOutput: 'The person in the video is performing a jumping jack exercise.',
      status: 'pending'
    }
  ]);

  // Handlers for Manual Evaluation Generation
  const handleManualEvalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setManualEvalFile(e.target.files[0]);
    }
  };

  const generateManualEvalOutput = () => {
    setIsGeneratingManualOutput(true);
    // Simulate generation delay
    setTimeout(() => {
      const newItem: ManualReviewItem = {
        id: `MR-${Date.now()}`,
        type: 'image-text',
        input: 'https://picsum.photos/seed/mr-new/300/200', // Mock dataset sample
        modelOutput: 'This is a simulated output from the multimodal model based on the selected dataset sample.',
        status: 'pending'
      };
      setManualReviews([newItem, ...manualReviews]);
      setIsGeneratingManualOutput(false);
    }, 2000);
  };
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<MultimodalHistoryItem | null>(null);

  const [historyItems, setHistoryItems] = useState<MultimodalHistoryItem[]>([
    { 
      id: 'H-101', 
      type: 'video-qa',
      taskName: 'Video QA Assessment', 
      model: 'Visual-GPT-4', 
      version: 'v2.4.1',
      modality: 'Video+Text', 
      score: 92.5, 
      date: '2024-03-25', 
      status: 'completed',
      config: { temperature: 0.7, maxTokens: 2048, topP: 0.9 },
      metrics: { accuracy: 0.94, robustness: 0.88, alignment: 0.95 },
      trainingSuggestion: 'Suggest increasing diversity in action recognition training data to improve robustness against occlusions.',
      description: '针对复杂场景下的动作识别与时序问答评估，重点测试模型在遮挡情况下的表现。',
      videoQAResult: {
        eventAccuracy: 94.0,
        temporalSync: 88.0,
        semanticFusion: 95.0
      }
    },
    { 
      id: 'H-102', 
      type: 'manual-understanding',
      taskName: 'Image Captioning Test', 
      model: 'LLaVA-1.6', 
      version: 'v1.6-rc2',
      modality: 'Image+Text', 
      dataset: 'COCO 2017 Val',
      score: 88.3, 
      date: '2024-03-24', 
      status: 'completed',
      config: { temperature: 0.5, maxTokens: 512, topP: 0.85 },
      inputSample: 'https://picsum.photos/seed/h102/400/300',
      outputSample: 'A group of people sitting around a table in a modern office environment, discussing a project.',
      metrics: { accuracy: 0.89, robustness: 0.85, alignment: 0.91 },
      trainingSuggestion: 'Model shows slight hallucination on small objects; recommend fine-tuning on detailed object detection datasets.',
      description: '针对COCO 2017数据集的图像描述生成能力评估，重点关注小物体识别与场景描述准确性。',
      manualScores: {
        consistency: 4.5,
        completeness: 4.0,
        rationality: 4.5
      }
    },
    { 
      id: 'H-103', 
      type: 'adaptability',
      taskName: 'Audio-Visual Sync', 
      model: 'Gemini-Pro', 
      version: 'v1.0',
      modality: 'Video+Audio', 
      score: 95.0, 
      date: '2024-03-23', 
      status: 'completed',
      config: { temperature: 0.2, maxTokens: 1024, topP: 0.95 },
      metrics: { accuracy: 0.98, robustness: 0.92, alignment: 0.96 },
      trainingSuggestion: 'Performance is excellent; consider pruning model size for better inference latency without accuracy loss.',
      radarData: {
        indicator: [
          { name: '图像理解', max: 100 },
          { name: '文本逻辑', max: 100 },
          { name: '视频时序', max: 100 },
          { name: '跨模态对齐', max: 100 },
          { name: '音频识别', max: 100 }
        ],
        value: [95, 92, 98, 96, 90]
      }
    },
  ]);

  // Report Generation State
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [currentReportItem, setCurrentReportItem] = useState<MultimodalHistoryItem | null>(null);
  const [reportConfig, setReportConfig] = useState({
    templateId: 'full',
    sections: reportTemplates[0].sections,
    title: '',
    description: ''
  });
  const [showReportPreview, setShowReportPreview] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const openReportModal = (item: MultimodalHistoryItem) => {
    setCurrentReportItem(item);
    setReportConfig({
      templateId: 'full',
      sections: reportTemplates[0].sections,
      title: `${item.taskName} - 评估报告`,
      description: item.description || ''
    });
    setShowReportPreview(false);
    setIsReportModalOpen(true);
  };

  const handleReportTemplateChange = (templateId: string) => {
    const template = reportTemplates.find(t => t.id === templateId);
    if (template) {
      setReportConfig(prev => ({
        ...prev,
        templateId,
        sections: template.sections
      }));
    }
  };

  const toggleReportSection = (sectionId: string) => {
    setReportConfig(prev => ({
      ...prev,
      sections: prev.sections.includes(sectionId)
        ? prev.sections.filter(id => id !== sectionId)
        : [...prev.sections, sectionId]
    }));
  };

  const generateReportPreview = () => {
      setIsGeneratingReport(true);
      setTimeout(() => {
          setIsGeneratingReport(false);
          setShowReportPreview(true);
      }, 1000);
  };

  // Handlers for Automated Evaluation
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadProgress(0);
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 10;
        });
      }, 100);
      
      setTimeout(() => {
        setUploadedDataset(file.name);
        setUploadProgress(100);
      }, 1000);
    }
  };

  const clearUploadedFile = () => {
    setUploadedDataset(null);
    setUploadProgress(0);
  };

  const startEvaluation = () => {
    const dataset = datasetSource === 'existing' ? selectedExistingDataset : uploadedDataset;
    
    if (!dataset) {
      alert(datasetSource === 'existing' ? '请选择数据集' : '请先上传数据集');
      return;
    }
    
    setIsRunningEval(true);
    setTimeout(() => {
      setEvalResult({
        id: `E-${Date.now()}`,
        name: `${selectedTaskType} Evaluation`,
        type: selectedTaskType,
        dataset: dataset,
        model: selectedModel,
        status: 'completed',
        progress: 100,
        result: {
          accuracy: 0.945 + (Math.random() * 0.04 - 0.02),
          precision: 0.923 + (Math.random() * 0.04 - 0.02),
          recall: 0.961 + (Math.random() * 0.04 - 0.02),
          f1Score: 0.942 + (Math.random() * 0.04 - 0.02)
        },
        createdAt: new Date().toLocaleString()
      });
      setIsRunningEval(false);
    }, 3000);
  };

  // Handlers for Stress Testing
  const startStressTest = () => {
    setIsStressTesting(true);
    setTimeout(() => {
      const samples: TestSample[] = Array.from({ length: 12 }).map((_, i) => {
        const isCorrect = Math.random() > 0.3;
        return {
          id: `sample-${i}`,
          imageUrl: `https://picsum.photos/seed/${Date.now() + i}/400/300`,
          inputDescription: `Noise Level: ${(Math.random() * 0.5).toFixed(2)}`,
          prediction: isCorrect ? 'Cat' : 'Dog',
          groundTruth: 'Cat',
          isCorrect,
          latency: Math.floor(80 + Math.random() * 300)
        };
      });

      setStressResult({
        id: `S-${Date.now()}`,
        timestamp: new Date().toLocaleString(),
        config: stressConfig,
        status: 'completed',
        metrics: {
          avgLatency: 124,
          p95Latency: 342,
          p99Latency: 512,
          errorRate: 0.3,
          qps: 450
        },
        samples
      });
      setIsStressTesting(false);
    }, 3000);
  };

  const filteredSamples = stressResult?.samples.filter(s => {
    if (sampleFilter === 'error') return !s.isCorrect;
    if (sampleFilter === 'correct') return s.isCorrect;
    return true;
  });

  // Handlers for Manual Review
  const handleScoreUpdate = (id: string, field: keyof NonNullable<ManualReviewItem['scores']>, value: number) => {
    // In a real app, this would update state
    console.log(`Updating ${id} ${field} to ${value}`);
  };

  const submitReview = (id: string) => {
    setManualReviews(prev => prev.map(item => {
      if (item.id === id) {
        // Create a new history item from the reviewed manual item
        const newHistoryItem: MultimodalHistoryItem = {
          id: `H-${Date.now()}`,
          type: 'manual-understanding',
          taskName: item.type === 'image-text' ? '图文一致性评估 (Image-Text)' : '视频问答评估 (Video QA)',
          model: manualEvalModel,
          version: 'v2.4.1', // Mock version
          modality: item.type === 'image-text' ? 'Image+Text' : 'Video+Text',
          score: 94.5, // Mock score based on manual ratings
          date: new Date().toISOString().split('T')[0],
          status: 'completed',
          config: { temperature: 0.7, maxTokens: 1024, topP: 0.9 },
          inputSample: item.input,
          outputSample: item.modelOutput,
          metrics: { accuracy: 0.95, robustness: 0.90, alignment: 0.96 },
          trainingSuggestion: 'Automated entry from manual review.',
          manualScores: {
            consistency: 4.5,
            completeness: 4.0,
            rationality: 5.0
          }
        };
        
        // Add to history items
        setHistoryItems(prevHistory => [newHistoryItem, ...prevHistory]);

        return { ...item, status: 'reviewed', scores: { consistency: 5, completeness: 5, rationality: 5 } };
      }
      return item;
    }));
  };

  const saveAdaptabilityResult = () => {
    const newHistoryItem: MultimodalHistoryItem = {
      id: `H-${Date.now()}`,
      type: 'adaptability',
      taskName: '多模态模型适配性验证',
      model: adaptabilityModel,
      version: 'v2.0.1',
      modality: 'Multimodal-Mix',
      score: 92.8,
      date: new Date().toISOString().split('T')[0],
      status: 'completed',
      config: { temperature: 0.6, maxTokens: 2048, topP: 0.92 },
      metrics: { accuracy: 0.88, robustness: 0.95, alignment: 0.93 },
      trainingSuggestion: 'Adaptability verification completed. Cross-modal alignment is strong, but audio recognition needs improvement.',
      radarData: {
        indicator: [
          { name: '图像理解', max: 100 },
          { name: '文本逻辑', max: 100 },
          { name: '视频时序', max: 100 },
          { name: '跨模态对齐', max: 100 },
          { name: '音频识别', max: 100 }
        ],
        value: [85, 90, 88, 92, 80]
      }
    };
    setHistoryItems(prev => [newHistoryItem, ...prev]);
    alert('适配性验证结果已保存至评测数据闭环管理');
  };

  const saveVideoQAResult = () => {
    if (!videoQAResult) return;
    const newHistoryItem: MultimodalHistoryItem = {
      id: `H-${Date.now()}`,
      type: 'video-qa',
      taskName: '视频问答与时序评估',
      model: videoQAModel,
      version: 'v1.5.0',
      modality: 'Video+Text',
      score: (videoQAResult.eventAccuracy + videoQAResult.temporalSync + videoQAResult.semanticFusion) / 3,
      date: new Date().toISOString().split('T')[0],
      status: 'completed',
      config: { temperature: 0.5, maxTokens: 1024, topP: 0.85 },
      metrics: { accuracy: videoQAResult.eventAccuracy / 100, robustness: 0.85, alignment: videoQAResult.temporalSync / 100 },
      trainingSuggestion: 'Temporal synchronization is good, but event accuracy can be improved with more fine-grained training data.',
      videoQAResult: videoQAResult
    };
    setHistoryItems(prev => [newHistoryItem, ...prev]);
    alert('视频问答评估结果已保存至评测数据闭环管理');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">大模型在线评测</h1>
        <p className="text-muted-foreground mt-1">
          提供图像任务自动化评测、视觉大模型评测及多模态大模型评测功能，全面保障模型能力与稳定性
        </p>
      </div>

      <Tabs defaultValue="automated-eval" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="automated-eval" className="flex items-center gap-2">
            <Activity className="w-4 h-4" />
            图像任务自动化评测
          </TabsTrigger>
          <TabsTrigger value="visual-eval" className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            视觉大模型评测
          </TabsTrigger>
          <TabsTrigger value="multimodal-eval" className="flex items-center gap-2">
            <Layers className="w-4 h-4" />
            多模态大模型评测
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Automated Evaluation */}
        <TabsContent value="automated-eval" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <Card className="lg:col-span-1 h-fit sticky top-6">
              <CardHeader>
                <CardTitle>评测配置</CardTitle>
                <CardDescription>配置评测任务参数与数据</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>视觉大模型选择</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                  >
                    <option value="Multimodal-LMM-Pro-v2.0">Multimodal-LMM-Pro-v2.0 (推荐)</option>
                    <option value="Visual-GPT-4">Visual-GPT-4</option>
                    <option value="Gemini-Pro-Vision">Gemini-Pro-Vision</option>
                    <option value="LLaVA-1.6">LLaVA-1.6 (开源)</option>
                    <option value="Yi-VL-34B">Yi-VL-34B</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label>任务类型配置</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={selectedTaskType}
                    onChange={(e) => setSelectedTaskType(e.target.value as TaskType)}
                  >
                    <option value="image-classification">静态图像分类</option>
                    <option value="image-segmentation">静态图像分割</option>
                    <option value="video-classification">动态图像分类</option>
                    <option value="object-detection">目标检测</option>
                    <option value="action-recognition">行为识别</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label>评测数据集</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={selectedExistingDataset}
                    onChange={(e) => setSelectedExistingDataset(e.target.value)}
                  >
                    <option value="ImageNet-1K (Validation)">ImageNet-1K (Validation)</option>
                    <option value="COCO 2017 (Val)">COCO 2017 (Val)</option>
                    <option value="CIFAR-10">CIFAR-10</option>
                    <option value="Pascal VOC 2012">Pascal VOC 2012</option>
                    <option value="LFW">LFW (Labeled Faces in the Wild)</option>
                    <option value="COCO-Keypoints">COCO-Keypoints</option>
                    <option value="ICDAR 2015">ICDAR 2015 (OCR)</option>
                  </select>
                </div>

                <Button 
                  className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white shadow-sm" 
                  onClick={startEvaluation}
                  disabled={isRunningEval}
                >
                  {isRunningEval ? (
                    <>
                      <Activity className="mr-2 h-4 w-4 animate-spin" /> 评测执行中...
                    </>
                  ) : (
                    <>
                      <Play className="mr-2 h-4 w-4" /> 开始自动化评测
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card className="lg:col-span-3 flex flex-col min-h-[500px]">
              <CardHeader className="border-b bg-gray-50/40">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>评测结果看板</CardTitle>
                    <CardDescription>实时展示自动化评测样本可视化分析</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 p-6">
                {evalResult ? (
                  <div className="space-y-6 animate-in fade-in duration-500">
                    <div>
                      <h3 className="text-sm font-semibold mb-4 flex items-center gap-2 text-gray-700">
                        <div className="p-1 bg-blue-100 text-blue-600 rounded">
                           <ImageIcon className="w-4 h-4" />
                        </div>
                        样本可视化分析 
                        <span className="text-gray-400 font-normal ml-1">
                          — {selectedTaskType === 'image-classification' ? '静态图像分类' : 
                             selectedTaskType === 'image-segmentation' ? '静态图像分割' : 
                             selectedTaskType === 'video-classification' ? '动态图像分类' : 
                             selectedTaskType === 'object-detection' ? '目标检测' : '行为识别'}
                        </span>
                      </h3>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                         {/* Mock sample images - Increased count for better visual */}
                         {Array.from({ length: 15 }, (_, i) => i + 1).map((i) => (
                           <div key={i} className="group relative aspect-square bg-gray-100 rounded-lg overflow-hidden border border-gray-200 shadow-sm hover:shadow-md transition-all cursor-pointer">
                             <img 
                               src={`https://picsum.photos/seed/eval-${i + Date.now()}/400/400`} 
                               alt={`Sample ${i}`}
                               className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                               loading="lazy"
                             />
                             {/* Overlay Gradient */}
                             <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                             
                             {/* Bottom Info */}
                             <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                               <div className="text-white text-xs font-medium truncate">
                                 {selectedTaskType === 'image-classification' ? '预测: 猫 (0.98)' : 
                                  selectedTaskType === 'image-segmentation' ? '掩码: 物体 (0.95)' :
                                  selectedTaskType === 'video-classification' ? '动作: 奔跑 (0.92)' :
                                  selectedTaskType === 'object-detection' ? '边界框: [10,20,50,60]' : '行为: 跳跃'}
                               </div>
                               <div className="text-gray-300 text-[10px] mt-0.5">真实标签: 匹配</div>
                             </div>
                             
                             {/* Status Icon */}
                             <div className="absolute top-2 right-2 bg-white/90 rounded-full p-1 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-75">
                               <CheckCircle2 className="w-3 h-3 text-green-500" />
                             </div>
                           </div>
                         ))}
                      </div>
                      
                      <div className="mt-6 flex justify-center">
                        <Button variant="ghost" size="sm" className="text-gray-500 text-xs">
                          加载更多样本...
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-gray-400 min-h-[400px]">
                    <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6 animate-pulse">
                        <BarChart2 className="w-10 h-10 text-gray-300" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">等待评测启动</h3>
                    <p className="max-w-xs text-center text-sm text-gray-500">
                      请在左侧配置面板选择模型与数据集，点击“开始自动化评测”以获取实时分析结果
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab 2: Visual Large Model Evaluation (formerly Stress Test) */}
        <TabsContent value="visual-eval" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <Card className="lg:col-span-1 h-fit sticky top-6">
              <CardHeader>
                <CardTitle>压力测试配置</CardTitle>
                <CardDescription>设定高并发与极端输入场景</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>视觉大模型选择</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={stressConfig.model}
                    onChange={(e) => setStressConfig({...stressConfig, model: e.target.value})}
                  >
                    <option value="Multimodal-LMM-Pro-v2.0">Multimodal-LMM-Pro-v2.0 (推荐)</option>
                    <option value="Visual-GPT-4">Visual-GPT-4</option>
                    <option value="Gemini-Pro-Vision">Gemini-Pro-Vision</option>
                    <option value="LLaVA-1.6">LLaVA-1.6 (开源)</option>
                    <option value="Yi-VL-34B">Yi-VL-34B</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label>并发数 (Concurrency)</Label>
                  <div className="flex items-center gap-2">
                    <Input 
                      type="number" 
                      value={stressConfig.concurrency}
                      onChange={(e) => setStressConfig({...stressConfig, concurrency: parseInt(e.target.value)})}
                      min={1}
                      max={1000}
                    />
                    <span className="text-sm text-gray-500 w-12">线程</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>测试时长 (Duration)</Label>
                  <div className="flex items-center gap-2">
                    <Input 
                      type="number" 
                      value={stressConfig.duration}
                      onChange={(e) => setStressConfig({...stressConfig, duration: parseInt(e.target.value)})}
                      min={10}
                      max={3600}
                    />
                    <span className="text-sm text-gray-500 w-12">秒</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>任务类型配置</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={stressConfig.inputType}
                    onChange={(e) => setStressConfig({...stressConfig, inputType: e.target.value as any})}
                  >
                    <option value="image-classification">图像分类</option>
                    <option value="action-recognition">行为识别</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label>评测数据集</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">请选择评测数据集</option>
                    <option value="dataset-1">ImageNet-1K (Validation)</option>
                    <option value="dataset-2">COCO 2017 (Val)</option>
                    <option value="dataset-3">CIFAR-10</option>
                    <option value="dataset-4">Pascal VOC 2012</option>
                    <option value="dataset-5">LFW (Labeled Faces in the Wild)</option>
                    <option value="dataset-6">COCO-Keypoints</option>
                    <option value="dataset-7">ICDAR 2015 (OCR)</option>
                  </select>
                </div>

                <div className="p-3 bg-amber-50 rounded-md border border-amber-100 text-xs text-amber-700 flex gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <p>注意：高并发压测可能导致模型服务暂时不可用，请避开业务高峰期进行测试。</p>
                </div>

                <Button 
                  className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white" 
                  onClick={startStressTest}
                  disabled={isStressTesting}
                >
                  {isStressTesting ? (
                    <>
                      <Activity className="mr-2 h-4 w-4 animate-spin" /> 压测进行中...
                    </>
                  ) : (
                    <>
                      <Zap className="mr-2 h-4 w-4" /> 开始压力测试
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            <div className="lg:col-span-3 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>性能监控仪表盘</CardTitle>
                  <CardDescription>实时监控模型推理稳定性与响应延迟</CardDescription>
                </CardHeader>
                <CardContent>
                  {stressResult ? (
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-gray-50 rounded-lg border text-center">
                          <div className="text-xs text-gray-500 mb-1 flex items-center justify-center gap-1">
                            <Clock className="w-3 h-3" /> 平均延迟
                          </div>
                          <div className="text-2xl font-bold text-gray-900">{stressResult.metrics.avgLatency} ms</div>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-lg border text-center">
                          <div className="text-xs text-gray-500 mb-1">平均P99延迟</div>
                          <div className="text-2xl font-bold text-orange-600">{stressResult.metrics.p99Latency} ms</div>
                        </div>
                      </div>

                      <div className="h-[320px] bg-white rounded-lg border border-gray-100 p-4 shadow-sm">
                         <ReactECharts
                           option={{
                             title: {
                               text: '实时响应延迟趋势图',
                               left: 'left',
                               top: 0,
                               textStyle: {
                                 fontSize: 14,
                                 fontWeight: 600,
                                 color: '#333'
                               }
                             },
                             tooltip: {
                               trigger: 'axis',
                               axisPointer: {
                                 type: 'line',
                                 lineStyle: {
                                   color: '#6b7280',
                                   width: 1,
                                   type: 'dashed'
                                 }
                               }
                             },
                             grid: {
                               top: 60,
                               right: 20,
                               bottom: 40,
                               left: 50,
                               containLabel: true
                             },
                             xAxis: {
                               type: 'category',
                               boundaryGap: false,
                               data: Array.from({ length: 20 }, (_, i) => `${i * 3}s`),
                               axisLine: {
                                 lineStyle: { color: '#e5e7eb' }
                               },
                               axisLabel: {
                                 color: '#6b7280',
                                 fontSize: 10
                               }
                             },
                             yAxis: {
                               type: 'value',
                               name: '延迟 (ms)',
                               nameTextStyle: {
                                 color: '#6b7280',
                                 fontSize: 10,
                                 padding: [0, 0, 0, 10]
                               },
                               splitLine: {
                                 lineStyle: { color: '#f3f4f6' }
                               },
                               axisLabel: {
                                 color: '#6b7280',
                                 fontSize: 10
                               }
                             },
                             series: [
                               {
                                 name: '平均延迟',
                                 type: 'line',
                                 smooth: true,
                                 showSymbol: false,
                                 data: Array.from({ length: 20 }, () => 80 + Math.random() * 100),
                                 itemStyle: { color: '#3b82f6' },
                                 areaStyle: {
                                   color: {
                                     type: 'linear',
                                     x: 0, y: 0, x2: 0, y2: 1,
                                     colorStops: [
                                       { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
                                       { offset: 1, color: 'rgba(59, 130, 246, 0.0)' }
                                     ]
                                   }
                                 }
                               },
                               {
                                 name: 'P99 延迟',
                                 type: 'line',
                                 smooth: true,
                                 showSymbol: false,
                                 data: Array.from({ length: 20 }, () => 200 + Math.random() * 200),
                                 itemStyle: { color: '#f97316' },
                                 lineStyle: { type: 'dashed' }
                               }
                             ],
                             legend: {
                               data: ['平均延迟', 'P99 延迟'],
                               bottom: 0,
                               left: 'center',
                               textStyle: { fontSize: 11, color: '#6b7280' },
                               icon: 'circle'
                             }
                           }}
                           style={{ height: '100%', width: '100%' }}
                         />
                      </div>

                      {/* Success/Error Rate Removed */}
                    </div>
                  ) : (
                    <div className="h-[300px] flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-100 rounded-lg">
                      <Activity className="w-12 h-12 mb-3 opacity-20" />
                      <p>配置参数并启动压测以查看实时数据</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Detailed Analysis Section */}
              {stressResult && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>评测详情分析</CardTitle>
                        <CardDescription>错误样例定位与输入输出对比</CardDescription>
                      </div>
                      <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-md">
                        <button
                          onClick={() => setSampleFilter('all')}
                          className={cn(
                            "px-3 py-1.5 text-xs font-medium rounded-sm transition-all",
                            sampleFilter === 'all' ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-900"
                          )}
                        >
                          全部 ({stressResult.samples.length})
                        </button>
                        <button
                          onClick={() => setSampleFilter('error')}
                          className={cn(
                            "px-3 py-1.5 text-xs font-medium rounded-sm transition-all",
                            sampleFilter === 'error' ? "bg-white text-red-600 shadow-sm" : "text-gray-500 hover:text-gray-900"
                          )}
                        >
                          错误样例 ({stressResult.samples.filter(s => !s.isCorrect).length})
                        </button>
                        <button
                          onClick={() => setSampleFilter('correct')}
                          className={cn(
                            "px-3 py-1.5 text-xs font-medium rounded-sm transition-all",
                            sampleFilter === 'correct' ? "bg-white text-green-600 shadow-sm" : "text-gray-500 hover:text-gray-900"
                          )}
                        >
                          正确样例 ({stressResult.samples.filter(s => s.isCorrect).length})
                        </button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {filteredSamples?.map((sample) => (
                        <div key={sample.id} className={cn(
                          "border rounded-lg overflow-hidden group hover:shadow-lg transition-all duration-300 bg-white",
                          !sample.isCorrect && "border-red-500 ring-1 ring-red-500 shadow-red-50"
                        )}>
                            <div className="relative aspect-square bg-gray-100 overflow-hidden">
                              <img 
                                src={sample.imageUrl} 
                                alt={sample.id} 
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                onError={(e) => {
                                  e.currentTarget.src = `https://placehold.co/400x400?text=Image+Error`;
                                }}
                              />
                              <div className={cn(
                                "absolute top-2 right-2 px-2 py-1 rounded text-xs font-bold text-white shadow-sm backdrop-blur-md flex items-center gap-1",
                                sample.isCorrect ? "bg-green-500/90" : "bg-red-500/90"
                              )}>
                                {sample.isCorrect ? (
                                  <><CheckCircle2 className="w-3 h-3" /> 正确</>
                                ) : (
                                  <><AlertTriangle className="w-3 h-3" /> 错误</>
                                )}
                              </div>
                              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent pt-8 pb-2 px-2 text-white">
                                <div className="text-[10px] opacity-80 uppercase tracking-wider">真实标签: {sample.groundTruth}</div>
                                <div className={cn("text-xs font-medium truncate", !sample.isCorrect && "text-red-300")}>预测: {sample.prediction}</div>
                              </div>
                            </div>
                            <div className="p-3 space-y-3">
                              <div className="grid grid-cols-2 gap-2 text-xs">
                                <div className="bg-gray-50 p-2 rounded border border-gray-100">
                                  <span className="text-gray-500 block mb-1">模型预测</span>
                                  <span className={cn("font-bold text-sm", sample.isCorrect ? "text-green-600" : "text-red-600")}>
                                    {sample.prediction}
                                  </span>
                                </div>
                                <div className="bg-gray-50 p-2 rounded border border-gray-100">
                                  <span className="text-gray-500 block mb-1">真实标签</span>
                                  <span className="font-bold text-sm text-gray-900">{sample.groundTruth}</span>
                                </div>
                              </div>
                              
                              {/* Latency and ID info removed */}
                            </div>
                          </div>
                        ))}
                      {filteredSamples?.length === 0 && (
                        <div className="col-span-full py-12 text-center text-gray-400">
                          <CheckCircle2 className="w-12 h-12 mx-auto mb-2 opacity-20" />
                          <p>没有找到符合条件的样例</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Tab 3: Multimodal Large Model Evaluation */}
        <TabsContent value="multimodal-eval" className="space-y-6">
          {/* Sub Navigation */}
          <div className="flex items-center space-x-1 border-b">
            <button
              onClick={() => setActiveMultimodalSubTab('manual')}
              className={cn(
                "px-4 py-2 text-sm font-medium border-b-2 transition-colors",
                activeMultimodalSubTab === 'manual' 
                  ? "border-blue-600 text-blue-600" 
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              )}
            >
              多模态理解评估
            </button>
            <button
              onClick={() => setActiveMultimodalSubTab('adaptability')}
              className={cn(
                "px-4 py-2 text-sm font-medium border-b-2 transition-colors",
                activeMultimodalSubTab === 'adaptability' 
                  ? "border-blue-600 text-blue-600" 
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              )}
            >
              多模态模型适配性验证
            </button>
            <button
              onClick={() => setActiveMultimodalSubTab('video-qa')}
              className={cn(
                "px-4 py-2 text-sm font-medium border-b-2 transition-colors",
                activeMultimodalSubTab === 'video-qa' 
                  ? "border-blue-600 text-blue-600" 
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              )}
            >
              视频问答与时序多模态评估
            </button>
            <button
              onClick={() => setActiveMultimodalSubTab('history')}
              className={cn(
                "px-4 py-2 text-sm font-medium border-b-2 transition-colors",
                activeMultimodalSubTab === 'history' 
                  ? "border-blue-600 text-blue-600" 
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              )}
            >
              评测数据闭环管理
            </button>
          </div>

          {activeMultimodalSubTab === 'manual' && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Left Column: Configuration */}
              <Card className="lg:col-span-1 h-fit sticky top-6">
                <CardHeader>
                  <CardTitle>多模态理解评估配置</CardTitle>
                  <CardDescription>配置模型并上传多模态输入内容</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>选择多模态大模型</Label>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={manualEvalModel}
                      onChange={(e) => setManualEvalModel(e.target.value)}
                    >
                      <option value="Multimodal-LMM-Pro-v2.0">Multimodal-LMM-Pro-v2.0</option>
                      <option value="Visual-GPT-4">Visual-GPT-4</option>
                      <option value="Gemini-Pro-Vision">Gemini-Pro-Vision</option>
                      <option value="LLaVA-1.6">LLaVA-1.6</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label>选择评测数据集</Label>
                    <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                      <option value="MME">MME (Multimodal Evaluation)</option>
                      <option value="MMBench">MMBench</option>
                      <option value="Seed-Bench">Seed-Bench</option>
                    </select>
                  </div>

                  <Button 
                    className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white shadow-sm" 
                    onClick={generateManualEvalOutput}
                    disabled={isGeneratingManualOutput}
                  >
                    {isGeneratingManualOutput ? (
                      <><Activity className="mr-2 h-4 w-4 animate-spin" /> 评估结果生成中...</>
                    ) : (
                      <><Play className="mr-2 h-4 w-4" /> 开始多模态理解评估</>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Right Column: Results & Scoring */}
              <div className="lg:col-span-3 space-y-6">
                {manualReviews.length > 0 ? (
                  manualReviews.map((item, index) => (
                    // Only show the latest item expanded for scoring, others collapsed or in a list
                    <Card key={item.id} className={cn("flex flex-col transition-all", index !== 0 && "opacity-80 scale-95 origin-top hidden")}> 
                      <CardHeader>
                        <CardTitle className="text-base flex justify-between items-center">
                          <span>评估结果展示与人工评分</span>
                          <span className={cn("text-xs px-2 py-0.5 rounded", item.status === 'pending' ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700")}>
                            {item.status === 'pending' ? '待评估' : '已完成'}
                          </span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Input Preview */}
                          <div className="space-y-2">
                            <Label className="text-xs text-gray-500">输入预览</Label>
                            <div className="aspect-video bg-gray-100 rounded-md overflow-hidden relative border">
                              {item.input.startsWith('blob:') || item.input.startsWith('http') ? (
                                item.type === 'video-qa' ? (
                                  <div className="w-full h-full flex items-center justify-center bg-black">
                                    <Video className="w-12 h-12 text-white/50" />
                                    <Play className="absolute w-8 h-8 text-white/80" />
                                  </div>
                                ) : (
                                  <img src={item.input} alt="Input" className="w-full h-full object-contain" />
                                )
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gray-50 text-gray-400 p-4 text-center text-xs">
                                  {item.input || "无预览内容"}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Model Output */}
                          <div className="space-y-2">
                            <Label className="text-xs text-gray-500">模型输出结果</Label>
                            <div className="h-full min-h-[160px] bg-gray-50 p-4 rounded-md text-sm text-gray-800 border leading-relaxed">
                              {item.modelOutput}
                            </div>
                          </div>
                        </div>

                        {/* Scoring Section */}
                        <div className="bg-white border rounded-lg p-4 space-y-4 shadow-sm">
                          <h4 className="font-semibold text-sm flex items-center gap-2 border-b pb-2">
                            <Activity className="w-4 h-4 text-blue-500" /> 人工评分维度
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-2">
                              <Label className="text-xs">图文一致性</Label>
                              <select className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50">
                                <option value="yes">是</option>
                                <option value="no">否</option>
                              </select>
                              <p className="text-[10px] text-gray-400">生成内容与输入图像/视频的匹配程度</p>
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs">语义完整性</Label>
                              <select className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50">
                                <option value="yes">是</option>
                                <option value="no">否</option>
                              </select>
                              <p className="text-[10px] text-gray-400">回答是否完整覆盖了指令要求</p>
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs">视觉描述合理性</Label>
                              <select className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50">
                                <option value="yes">是</option>
                                <option value="no">否</option>
                              </select>
                              <p className="text-[10px] text-gray-400">对视觉细节的描述是否准确无幻觉</p>
                            </div>
                          </div>
                          
                          <div className="pt-2 flex justify-end">
                             {item.status === 'pending' ? (
                                <Button size="sm" onClick={() => submitReview(item.id)} className="bg-green-600 hover:bg-green-700 text-white">
                                  <Database className="w-4 h-4 mr-2" /> 确认结果至数据闭环
                                </Button>
                              ) : (
                                <Button variant="outline" size="sm" disabled className="text-green-600 border-green-200 bg-green-50">
                                  <CheckCircle2 className="w-4 h-4 mr-2" /> 已完成评分
                                </Button>
                              )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <Card className="h-full flex flex-col items-center justify-center p-12 text-gray-400 border-dashed bg-gray-50/50">
                    <Zap className="w-16 h-16 opacity-10 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-1">准备就绪</h3>
                    <p className="text-sm">请在左侧配置模型并输入内容，开始多模态理解评估</p>
                  </Card>
                )}
              </div>
            </div>
          )}

          {activeMultimodalSubTab === 'adaptability' && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Left Column: Configuration */}
              <Card className="lg:col-span-1 h-fit sticky top-6">
                <CardHeader>
                  <CardTitle>多模态适配性验证配置</CardTitle>
                  <CardDescription>配置不同模态组合与任务类型，验证模型在复杂场景下的适应能力</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>选择多模态大模型</Label>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={adaptabilityModel}
                      onChange={(e) => setAdaptabilityModel(e.target.value)}
                    >
                      <option value="Multimodal-LMM-Pro-v2.0">Multimodal-LMM-Pro-v2.0 (推荐)</option>
                      <option value="Visual-GPT-4">Visual-GPT-4</option>
                      <option value="Gemini-Pro-Vision">Gemini-Pro-Vision</option>
                      <option value="LLaVA-1.6">LLaVA-1.6 (开源)</option>
                      <option value="Yi-VL-34B">Yi-VL-34B</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label>输入模态组合</Label>
                    <div className="flex gap-2">
                      <label className="flex items-center space-x-2 border p-2 rounded cursor-pointer hover:bg-gray-50 flex-1 justify-center">
                        <input type="checkbox" className="rounded border-gray-300" defaultChecked />
                        <ImageIcon className="w-4 h-4 text-blue-500" />
                        <span className="text-xs">图像</span>
                      </label>
                      <label className="flex items-center space-x-2 border p-2 rounded cursor-pointer hover:bg-gray-50 flex-1 justify-center">
                        <input type="checkbox" className="rounded border-gray-300" defaultChecked />
                        <LayoutTemplate className="w-4 h-4 text-green-500" />
                        <span className="text-xs">图文</span>
                      </label>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>选择数据集</Label>
                    <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50">
                      <option value="">请选择数据集</option>
                      <option value="coco">COCO 2017</option>
                      <option value="flickr30k">Flickr30k</option>
                      <option value="vqa-v2">VQA v2.0</option>
                      <option value="textvqa">TextVQA</option>
                      <option value="gqa">GQA</option>
                    </select>
                  </div>

                  <Button className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white shadow-sm">
                    <Play className="w-4 h-4 mr-2" /> 启动适配性验证
                  </Button>
                  <Button variant="outline" className="w-full mt-2" onClick={saveAdaptabilityResult}>
                    <Database className="w-4 h-4 mr-2" /> 保存结果至数据闭环
                  </Button>
                </CardContent>
              </Card>

              {/* Right Column: Results Dashboard */}
              <div className="lg:col-span-3 h-full">
                <Card className="h-full flex flex-col">
                  <CardHeader className="border-b bg-gray-50/40">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-blue-100 text-blue-600 rounded-md">
                        <Activity className="w-4 h-4" />
                      </div>
                      <div>
                        <CardTitle>验证结果展示</CardTitle>
                        <CardDescription>多模态模型适配性与对齐能力综合评估</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="p-6 bg-white rounded-xl border shadow-sm hover:shadow-md transition-all border-l-4 border-l-green-500">
                        <div className="text-sm font-medium text-gray-500 mb-3">模态组合适配成功率</div>
                        <div className="flex items-center justify-between">
                          <div className="text-4xl font-bold text-gray-900">95.2%</div>
                          <div className="p-3 bg-green-50 text-green-600 rounded-full">
                            <CheckCircle2 className="w-6 h-6" />
                          </div>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2 mt-4">
                          <div className="bg-green-500 h-2 rounded-full" style={{ width: '95.2%' }}></div>
                        </div>
                      </div>

                      <div className="p-6 bg-white rounded-xl border shadow-sm hover:shadow-md transition-all border-l-4 border-l-blue-500">
                        <div className="text-sm font-medium text-gray-500 mb-3">任务类型适配通过率</div>
                        <div className="flex items-center justify-between">
                          <div className="text-4xl font-bold text-gray-900">98.5%</div>
                          <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
                            <LayoutTemplate className="w-6 h-6" />
                          </div>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2 mt-4">
                          <div className="bg-blue-500 h-2 rounded-full" style={{ width: '98.5%' }}></div>
                        </div>
                      </div>

                      <div className="p-6 bg-white rounded-xl border shadow-sm hover:shadow-md transition-all border-l-4 border-l-purple-500">
                        <div className="text-sm font-medium text-gray-500 mb-3">跨模态对齐准确率</div>
                        <div className="flex items-center justify-between">
                          <div className="text-4xl font-bold text-gray-900">89.7%</div>
                          <div className="p-3 bg-purple-50 text-purple-600 rounded-full">
                            <Layers className="w-6 h-6" />
                          </div>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2 mt-4">
                          <div className="bg-purple-500 h-2 rounded-full" style={{ width: '89.7%' }}></div>
                        </div>
                      </div>

                      <div className="p-6 bg-white rounded-xl border shadow-sm hover:shadow-md transition-all border-l-4 border-l-orange-500">
                        <div className="text-sm font-medium text-gray-500 mb-3">多模态融合得分</div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-end gap-1">
                            <span className="text-4xl font-bold text-gray-900">92.8</span>
                            <span className="text-sm text-gray-400 mb-1.5">/ 100</span>
                          </div>
                          <div className="p-3 bg-orange-50 text-orange-600 rounded-full">
                            <Zap className="w-6 h-6" />
                          </div>
                        </div>
                        <div className="mt-4 flex items-center gap-2">
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">基准分: 90.0</span>
                          <span className="text-xs text-green-600 font-medium">+2.8 提升</span>
                        </div>
                      </div>
                    </div>


                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeMultimodalSubTab === 'video-qa' && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Left Column: Configuration */}
              <Card className="lg:col-span-1 h-fit sticky top-6">
                <CardHeader>
                  <CardTitle>视频问答与时序评估配置</CardTitle>
                  <CardDescription>配置视频问答数据集与时序评估参数</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>选择多模态大模型</Label>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={videoQAModel}
                      onChange={(e) => setVideoQAModel(e.target.value)}
                    >
                      <option value="Multimodal-LMM-Pro-v2.0">Multimodal-LMM-Pro-v2.0</option>
                      <option value="Visual-GPT-4">Visual-GPT-4</option>
                      <option value="Gemini-Pro-Vision">Gemini-Pro-Vision</option>
                      <option value="Video-LLaMA">Video-LLaMA</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label>视频问答数据集</Label>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={videoQADataset}
                      onChange={(e) => setVideoQADataset(e.target.value)}
                    >
                      <option value="MSR-VTT">MSR-VTT (视频转文本)</option>
                      <option value="MSVD">MSVD (微软视频描述)</option>
                      <option value="ActivityNet-QA">ActivityNet-QA</option>
                      <option value="TGIF-QA">TGIF-QA (GIF 问答)</option>
                    </select>
                  </div>

                   <div className="space-y-2">
                    <Label>评估任务类型</Label>
                    <div className="flex flex-col gap-2 border rounded-md p-3 bg-gray-50">
                        <div className="flex items-center space-x-2 text-sm text-gray-700">
                            <CheckCircle2 className="w-4 h-4 text-blue-600" />
                            <span>事件提取与准确率评估</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-700">
                            <CheckCircle2 className="w-4 h-4 text-blue-600" />
                            <span>时序同步性检测</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-700">
                            <CheckCircle2 className="w-4 h-4 text-blue-600" />
                            <span>多帧语义融合能力</span>
                        </div>
                    </div>
                  </div>

                  <Button 
                    className="w-full mt-4" 
                    onClick={startVideoQAEval}
                    disabled={isVideoQARunning}
                  >
                    {isVideoQARunning ? (
                      <><Activity className="mr-2 h-4 w-4 animate-spin" /> 评估执行中...</>
                    ) : (
                      <><Play className="mr-2 h-4 w-4" /> 开始视频时序评估</>
                    )}
                  </Button>
                  <Button variant="outline" className="w-full mt-2" onClick={saveVideoQAResult} disabled={!videoQAResult}>
                    <Database className="w-4 h-4 mr-2" /> 保存结果至数据闭环
                  </Button>
                </CardContent>
              </Card>

              {/* Right Column: Results */}
              <div className="lg:col-span-3 space-y-6">
                <Card className="h-full flex flex-col">
                  <CardHeader className="border-b bg-gray-50/40">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-blue-100 text-blue-600 rounded-md">
                        <Activity className="w-4 h-4" />
                      </div>
                      <div>
                        <CardTitle>验证结果展示</CardTitle>
                        <CardDescription>视频问答与时序评估综合结果看板</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    {!videoQAResult ? (
                      <div className="h-full flex flex-col items-center justify-center p-12 text-gray-400 border-dashed border-2 rounded-lg bg-gray-50/50 min-h-[400px]">
                        <Zap className="w-16 h-16 opacity-10 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-1">准备就绪</h3>
                        <p className="text-sm">请在左侧配置视频问答参数，开始时序评估</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="p-6 bg-white rounded-xl border shadow-sm hover:shadow-md transition-all border-l-4 border-l-green-500">
                            <div className="text-sm font-medium text-gray-500 mb-3">事件准确率</div>
                            <div className="flex items-center justify-between">
                              <div className="text-4xl font-bold text-gray-900">{videoQAResult.eventAccuracy}%</div>
                              <div className="p-3 bg-green-50 text-green-600 rounded-full">
                                <CheckCircle2 className="w-6 h-6" />
                              </div>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2 mt-4">
                              <div className="bg-green-500 h-2 rounded-full" style={{ width: `${videoQAResult.eventAccuracy}%` }}></div>
                            </div>
                          </div>

                          <div className="p-6 bg-white rounded-xl border shadow-sm hover:shadow-md transition-all border-l-4 border-l-blue-500">
                            <div className="text-sm font-medium text-gray-500 mb-3">时间同步性</div>
                            <div className="flex items-center justify-between">
                              <div className="text-4xl font-bold text-gray-900">{videoQAResult.temporalSync}</div>
                              <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
                                <Clock className="w-6 h-6" />
                              </div>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2 mt-4">
                              <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${Math.min(videoQAResult.temporalSync * 100, 100)}%` }}></div>
                            </div>
                          </div>

                          <div className="p-6 bg-white rounded-xl border shadow-sm hover:shadow-md transition-all border-l-4 border-l-purple-500">
                            <div className="text-sm font-medium text-gray-500 mb-3">多帧语义融合</div>
                            <div className="flex items-center justify-between">
                              <div className="text-4xl font-bold text-gray-900">{videoQAResult.semanticFusion}</div>
                              <div className="p-3 bg-purple-50 text-purple-600 rounded-full">
                                <Layers className="w-6 h-6" />
                              </div>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2 mt-4">
                              <div className="bg-purple-500 h-2 rounded-full" style={{ width: `${Math.min(videoQAResult.semanticFusion * 100, 100)}%` }}></div>
                            </div>
                          </div>

                          <div className="p-6 bg-white rounded-xl border shadow-sm hover:shadow-md transition-all border-l-4 border-l-orange-500">
                            <div className="text-sm font-medium text-gray-500 mb-3">综合得分</div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-end gap-1">
                                <span className="text-4xl font-bold text-gray-900">
                                  {((videoQAResult.eventAccuracy + videoQAResult.temporalSync + videoQAResult.semanticFusion) / 3).toFixed(1)}
                                </span>
                                <span className="text-sm text-gray-400 mb-1.5">/ 100</span>
                              </div>
                              <div className="p-3 bg-orange-50 text-orange-600 rounded-full">
                                <Zap className="w-6 h-6" />
                              </div>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2 mt-4">
                              <div className="bg-orange-500 h-2 rounded-full" style={{ width: `${((videoQAResult.eventAccuracy + videoQAResult.temporalSync + videoQAResult.semanticFusion) / 3).toFixed(1)}%` }}></div>
                            </div>
                          </div>
                        </div>

                        {/* Visualization details can be added here if needed, or kept separate */}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeMultimodalSubTab === 'history' && (
            <div className="space-y-6">
              {!selectedHistoryItem ? (
                <Card>
                  <CardHeader>
                    <CardTitle>评测数据闭环管理</CardTitle>
                    <CardDescription>多模态任务评测历史记录与归档，支持跨版本对比回溯</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-500 font-medium">
                          <tr>
                            <th className="px-4 py-3">任务 ID</th>
                            <th className="px-4 py-3">评估类型</th>
                            <th className="px-4 py-3">评估模型</th>
                            <th className="px-4 py-3">评估时间</th>
                            <th className="px-4 py-3 text-center">操作</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {historyItems.map(item => (
                            <tr key={item.id} className="hover:bg-gray-50">
                              <td className="px-4 py-3 font-mono text-gray-500">{item.id}</td>
                              <td className="px-4 py-3">
                                <span className={cn(
                                  "text-xs px-2 py-1 rounded border",
                                  item.type === 'manual-understanding' ? "bg-blue-50 text-blue-700 border-blue-200" :
                                  item.type === 'adaptability' ? "bg-purple-50 text-purple-700 border-purple-200" :
                                  "bg-orange-50 text-orange-700 border-orange-200"
                                )}>
                                  {item.type === 'manual-understanding' ? '理解评估' :
                                   item.type === 'adaptability' ? '适配性验证' : '视频问答'}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs border border-blue-100">
                                  {item.model}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-gray-500">{item.date}</td>
                              <td className="px-4 py-3">
                                <div className="flex justify-center gap-2">
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="h-8 text-blue-600 hover:text-blue-800 px-2"
                                    onClick={() => setSelectedHistoryItem(item)}
                                  >
                                    查看详情
                                  </Button>
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="h-8 text-purple-600 hover:text-purple-800 px-2"
                                    onClick={() => openReportModal(item)}
                                  >
                                    生成报告
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-6">
                  {/* Header Area */}
                  <div className="flex items-center justify-between pb-4 border-b">
                    <div className="flex items-center gap-4">
                      <Button variant="ghost" size="sm" onClick={() => setSelectedHistoryItem(null)} className="text-gray-500 hover:text-gray-900">
                        <ChevronRight className="w-5 h-5 rotate-180" />
                      </Button>
                      <div>
                        <div className="flex items-center gap-3">
                          <h2 className="text-xl font-bold text-gray-900">{selectedHistoryItem.taskName}</h2>
                          <span className={cn(
                            "px-2.5 py-0.5 rounded-full text-xs font-medium border",
                            selectedHistoryItem.status === 'completed' ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-700 border-red-200"
                          )}>
                            {selectedHistoryItem.status === 'completed' ? '已完成' : '失败'}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                          <span className="font-mono bg-gray-100 px-2 py-0.5 rounded text-xs">ID: {selectedHistoryItem.id}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {selectedHistoryItem.date}</span>
                        </div>
                      </div>
                    </div>
                    <Button onClick={() => openReportModal(selectedHistoryItem)} className="shadow-sm">
                      <FileText className="w-4 h-4 mr-2" /> 生成报告
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Column 1: Config & Model Info */}
                    <Card className={cn("md:col-span-1 shadow-sm hover:shadow-md transition-all duration-200 border-gray-200", selectedHistoryItem.type === 'manual-understanding' && "h-fit")}>
                      <CardHeader className="bg-gray-50/50 border-b pb-4">
                        <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                          <Settings className="w-4 h-4 text-blue-600" />
                          模型与配置
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-5 pt-6">
                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium text-gray-500 uppercase tracking-wider">模型名称</Label>
                          <div className="font-medium text-gray-900 bg-gray-50 p-2.5 rounded border border-gray-100 flex items-center gap-2">
                            <Zap className="w-4 h-4 text-amber-500" />
                            {selectedHistoryItem.model}
                          </div>
                        </div>
                        
                        {selectedHistoryItem.type !== 'manual-understanding' && selectedHistoryItem.type !== 'video-qa' && selectedHistoryItem.type !== 'adaptability' && (
                          <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-gray-500 uppercase tracking-wider">模型版本</Label>
                            <div className="flex items-center gap-2 bg-purple-50 p-2.5 rounded border border-purple-100">
                              <GitBranch className="w-4 h-4 text-purple-600" />
                              <span className="font-mono font-medium text-purple-700 text-sm">
                                {selectedHistoryItem.version}
                              </span>
                            </div>
                          </div>
                        )}

                        {selectedHistoryItem.type === 'adaptability' && (
                          <>
                             <div className="space-y-1.5">
                               <Label className="text-xs font-medium text-gray-500 uppercase tracking-wider">评测数据集</Label>
                               <div className="flex items-center gap-2 bg-blue-50 p-2.5 rounded border border-blue-100">
                                 <Database className="w-4 h-4 text-blue-600" />
                                 <span className="font-medium text-blue-700 text-sm">
                                   COCO 2017
                                 </span>
                               </div>
                             </div>
                             <div className="space-y-1.5">
                               <Label className="text-xs font-medium text-gray-500 uppercase tracking-wider">评估任务类型</Label>
                               <div className="flex flex-col gap-1">
                                 <span className="bg-gray-50 text-gray-700 px-2 py-1 rounded text-xs border border-gray-100 flex items-center gap-1">
                                   <CheckCircle2 className="w-3 h-3 text-green-600" /> 事件提取与准确率评估
                                 </span>
                                 <span className="bg-gray-50 text-gray-700 px-2 py-1 rounded text-xs border border-gray-100 flex items-center gap-1">
                                   <CheckCircle2 className="w-3 h-3 text-green-600" /> 时序同步性检测
                                 </span>
                                 <span className="bg-gray-50 text-gray-700 px-2 py-1 rounded text-xs border border-gray-100 flex items-center gap-1">
                                   <CheckCircle2 className="w-3 h-3 text-green-600" /> 多帧语义融合能力
                                 </span>
                               </div>
                             </div>
                          </>
                        )}

                        {selectedHistoryItem.type === 'video-qa' && (
                          <>
                            <div className="space-y-1.5">
                              <Label className="text-xs font-medium text-gray-500 uppercase tracking-wider">输入模态组合</Label>
                              <div className="flex items-center gap-2">
                                <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-medium border border-blue-100">图像</span>
                                <span className="bg-green-50 text-green-700 px-2 py-1 rounded text-xs font-medium border border-green-100">图文</span>
                              </div>
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs font-medium text-gray-500 uppercase tracking-wider">评测数据集</Label>
                              <div className="flex items-center gap-2 bg-blue-50 p-2.5 rounded border border-blue-100">
                                <Database className="w-4 h-4 text-blue-600" />
                                <span className="font-medium text-blue-700 text-sm">
                                  MSR-VTT
                                </span>
                              </div>
                            </div>
                          </>
                        )}

                        {selectedHistoryItem.type === 'manual-understanding' && selectedHistoryItem.dataset && (
                          <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-gray-500 uppercase tracking-wider">评测数据集</Label>
                            <div className="flex items-center gap-2 bg-blue-50 p-2.5 rounded border border-blue-100">
                              <Database className="w-4 h-4 text-blue-600" />
                              <span className="font-medium text-blue-700 text-sm">
                                {selectedHistoryItem.dataset}
                              </span>
                            </div>
                          </div>
                        )}

                        {selectedHistoryItem.type === 'manual-understanding' && selectedHistoryItem.description && selectedHistoryItem.id !== 'H-102' && (
                          <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-gray-500 uppercase tracking-wider">描述</Label>
                            <div className="p-2.5 rounded border border-gray-100 bg-gray-50 text-sm text-gray-700 leading-relaxed italic">
                              {selectedHistoryItem.description}
                            </div>
                          </div>
                        )}

                        {selectedHistoryItem.type !== 'manual-understanding' && selectedHistoryItem.type !== 'video-qa' && selectedHistoryItem.type !== 'adaptability' && (
                          <div className="pt-4 border-t border-dashed space-y-3">
                            <div className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                              <Settings className="w-3.5 h-3.5" /> 参数配置
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="bg-gray-50 p-2.5 rounded border border-gray-100 text-center">
                                <span className="text-gray-400 text-[10px] uppercase block mb-0.5">Temp</span>
                                <span className="font-mono font-medium text-sm">{selectedHistoryItem.config.temperature}</span>
                              </div>
                              <div className="bg-gray-50 p-2.5 rounded border border-gray-100 text-center">
                                <span className="text-gray-400 text-[10px] uppercase block mb-0.5">Tokens</span>
                                <span className="font-mono font-medium text-sm">{selectedHistoryItem.config.maxTokens}</span>
                              </div>
                              <div className="bg-gray-50 p-2.5 rounded border border-gray-100 text-center col-span-2">
                                <span className="text-gray-400 text-[10px] uppercase block mb-0.5">Top P</span>
                                <span className="font-mono font-medium text-sm">{selectedHistoryItem.config.topP}</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Column 2: Metrics Analysis (Hidden for manual-understanding and video-qa and adaptability) */}
                    {selectedHistoryItem.type !== 'manual-understanding' && selectedHistoryItem.type !== 'video-qa' && selectedHistoryItem.type !== 'adaptability' && (
                      <Card className="md:col-span-2 shadow-sm hover:shadow-md transition-all duration-200 border-gray-200">
                        <CardHeader className="bg-gray-50/50 border-b pb-4">
                          <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                            <BarChart2 className="w-4 h-4 text-green-600" />
                            多维度指标分析
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                          {selectedHistoryItem.type === 'adaptability' && selectedHistoryItem.radarData && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
                              <div className="h-[250px] relative">
                                <ReactECharts
                                  option={{
                                    radar: { 
                                      indicator: selectedHistoryItem.radarData.indicator,
                                      splitArea: { areaStyle: { color: ['#f8f9fa', '#fff'] } }
                                    },
                                    series: [{
                                      type: 'radar',
                                      data: [{
                                        value: selectedHistoryItem.radarData.value,
                                        name: '模型表现',
                                        areaStyle: { color: 'rgba(139, 92, 246, 0.2)' },
                                        lineStyle: { color: '#8b5cf6', width: 2 },
                                        symbol: 'circle',
                                        symbolSize: 6
                                      }]
                                    }]
                                  }}
                                  style={{ height: '100%', width: '100%' }}
                                />
                              </div>
                              <div className="space-y-6 flex flex-col justify-center">
                                <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 flex items-center justify-between">
                                  <div className="text-sm text-purple-700 font-medium">综合适配性得分</div>
                                  <div className="text-3xl font-bold text-purple-700">{selectedHistoryItem.score}</div>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                  <div className="p-3 border rounded-lg text-center hover:bg-gray-50 transition-colors">
                                    <div className="text-xs text-gray-500 mb-1">图像理解能力</div>
                                    <div className="font-bold text-lg text-gray-800">{selectedHistoryItem.radarData.value[0]}</div>
                                  </div>
                                  <div className="p-3 border rounded-lg text-center hover:bg-gray-50 transition-colors">
                                    <div className="text-xs text-gray-500 mb-1">视频时序感知</div>
                                    <div className="font-bold text-lg text-gray-800">{selectedHistoryItem.radarData.value[2]}</div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                          
                          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-100 rounded-xl p-5">
                            <h4 className="font-semibold text-amber-800 mb-2 flex items-center gap-2 text-sm">
                              <div className="p-1 bg-amber-100 rounded text-amber-600"><Zap className="w-3.5 h-3.5" /></div>
                              评估与训练联动建议
                            </h4>
                            <p className="text-sm text-amber-800/80 leading-relaxed pl-7">
                              {selectedHistoryItem.trainingSuggestion}
                            </p>
                            <div className="pl-7 mt-3">
                              <Button variant="outline" size="sm" className="bg-white/80 border-amber-200 text-amber-700 hover:bg-white hover:text-amber-800 text-xs">
                                应用建议并创建训练任务
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Column 2: Validation Results Display (Visible for video-qa) */}
                    {selectedHistoryItem.type === 'video-qa' && (
                      <Card className="md:col-span-2 shadow-sm hover:shadow-md transition-all duration-200 border-gray-200">
                        <CardHeader className="bg-gray-50/50 border-b pb-4">
                          <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                            <Activity className="w-4 h-4 text-blue-600" />
                            验证结果展示
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                          <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="p-4 bg-white border rounded-xl shadow-sm hover:border-blue-300 transition-all group">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">模态组合适配成功率</span>
                                <div className="p-1.5 bg-blue-50 text-blue-600 rounded-full group-hover:bg-blue-100 transition-colors">
                                  <Layers className="w-4 h-4" />
                                </div>
                              </div>
                              <div className="text-2xl font-bold text-gray-900">92.5%</div>
                              <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3">
                                <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: '92.5%' }}></div>
                              </div>
                            </div>

                            <div className="p-4 bg-white border rounded-xl shadow-sm hover:border-green-300 transition-all group">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">任务类型适配通过率</span>
                                <div className="p-1.5 bg-green-50 text-green-600 rounded-full group-hover:bg-green-100 transition-colors">
                                  <CheckCircle2 className="w-4 h-4" />
                                </div>
                              </div>
                              <div className="text-2xl font-bold text-gray-900">95.0%</div>
                              <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3">
                                <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '95%' }}></div>
                              </div>
                            </div>

                            <div className="p-4 bg-white border rounded-xl shadow-sm hover:border-purple-300 transition-all group">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">跨模态对齐准确率</span>
                                <div className="p-1.5 bg-purple-50 text-purple-600 rounded-full group-hover:bg-purple-100 transition-colors">
                                  <Activity className="w-4 h-4" />
                                </div>
                              </div>
                              <div className="text-2xl font-bold text-gray-900">88.7%</div>
                              <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3">
                                <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: '88.7%' }}></div>
                              </div>
                            </div>

                            <div className="p-4 bg-white border rounded-xl shadow-sm hover:border-orange-300 transition-all group">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">多模态融合得分</span>
                                <div className="p-1.5 bg-orange-50 text-orange-600 rounded-full group-hover:bg-orange-100 transition-colors">
                                  <Zap className="w-4 h-4" />
                                </div>
                              </div>
                              <div className="text-2xl font-bold text-gray-900">91.2</div>
                              <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3">
                                <div className="bg-orange-500 h-1.5 rounded-full" style={{ width: '91.2%' }}></div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Column 2: Validation Results Display (Visible for adaptability) */}
                    {selectedHistoryItem.type === 'adaptability' && (
                      <Card className="md:col-span-2 shadow-sm hover:shadow-md transition-all duration-200 border-gray-200">
                        <CardHeader className="bg-gray-50/50 border-b pb-4">
                          <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                            <Activity className="w-4 h-4 text-blue-600" />
                            验证结果展示
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                          <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="p-4 bg-white border rounded-xl shadow-sm hover:border-green-300 transition-all group">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">事件准确率</span>
                                <div className="p-1.5 bg-green-50 text-green-600 rounded-full group-hover:bg-green-100 transition-colors">
                                  <CheckCircle2 className="w-4 h-4" />
                                </div>
                              </div>
                              <div className="text-2xl font-bold text-gray-900">94.5%</div>
                              <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3">
                                <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '94.5%' }}></div>
                              </div>
                            </div>

                            <div className="p-4 bg-white border rounded-xl shadow-sm hover:border-blue-300 transition-all group">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">时间同步性</span>
                                <div className="p-1.5 bg-blue-50 text-blue-600 rounded-full group-hover:bg-blue-100 transition-colors">
                                  <Clock className="w-4 h-4" />
                                </div>
                              </div>
                              <div className="text-2xl font-bold text-gray-900">0.85</div>
                              <div className="text-xs text-gray-400 mt-1">IoU &gt; 0.5</div>
                            </div>

                            <div className="p-4 bg-white border rounded-xl shadow-sm hover:border-purple-300 transition-all group">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">多帧语义融合</span>
                                <div className="p-1.5 bg-purple-50 text-purple-600 rounded-full group-hover:bg-purple-100 transition-colors">
                                  <Layers className="w-4 h-4" />
                                </div>
                              </div>
                              <div className="text-2xl font-bold text-gray-900">0.92</div>
                              <div className="text-xs text-gray-400 mt-1">Semantic Score</div>
                            </div>

                            <div className="p-4 bg-white border rounded-xl shadow-sm hover:border-orange-300 transition-all group">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">综合得分</span>
                                <div className="p-1.5 bg-orange-50 text-orange-600 rounded-full group-hover:bg-orange-100 transition-colors">
                                  <Zap className="w-4 h-4" />
                                </div>
                              </div>
                              <div className="text-2xl font-bold text-gray-900">92.1</div>
                              <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3">
                                <div className="bg-orange-500 h-1.5 rounded-full" style={{ width: '92.1%' }}></div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Full Width: Input/Output Samples (Hidden for video-qa and adaptability) */}
                    {selectedHistoryItem.type !== 'video-qa' && selectedHistoryItem.type !== 'adaptability' && (
                      <Card className={cn("shadow-sm hover:shadow-md transition-all duration-200 border-gray-200", selectedHistoryItem.type === 'manual-understanding' ? "md:col-span-2" : "md:col-span-3")}>
                        <CardHeader className="bg-gray-50/50 border-b pb-4">
                          <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
                            <LayoutTemplate className="w-4 h-4 text-gray-600" />
                            评测样本归档
                          </CardTitle>
                          <CardDescription>输入输出样本与 Ground Truth 对比分析</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-6">
                          {selectedHistoryItem.inputSample && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                              <div className="space-y-3">
                                <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                  <ImageIcon className="w-4 h-4 text-gray-400" /> 输入样本
                                </Label>
                                <div className="aspect-video bg-gray-100 rounded-xl overflow-hidden border shadow-inner group relative">
                                  <img src={selectedHistoryItem.inputSample} alt="Input" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors pointer-events-none" />
                                </div>
                              </div>
                              <div className="space-y-3">
                                <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                  <Terminal className="w-4 h-4 text-gray-400" /> 模型输出
                                </Label>
                                <div className="h-[280px] p-5 bg-slate-50 rounded-xl border border-slate-200 text-sm leading-relaxed font-mono text-slate-700 overflow-y-auto shadow-inner">
                                  {selectedHistoryItem.outputSample}
                                </div>
                              </div>
                            </div>
                          )}
                          
                          {/* Manual Scoring Details for Understanding Eval */}
                          {selectedHistoryItem.type === 'manual-understanding' && (
                            <div className="mt-8 pt-8 border-t border-dashed">
                              <h4 className="text-sm font-semibold mb-4 flex items-center gap-2 text-gray-800">
                                <div className="p-1 bg-green-100 rounded-full text-green-600"><CheckCircle2 className="w-3.5 h-3.5" /></div>
                                人工评分详情
                              </h4>
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {[
                                  { label: '图文一致性', value: '是' },
                                  { label: '语义完整性', value: '是' },
                                  { label: '视觉描述合理性', value: '是' }
                                ].map((item, idx) => (
                                  <div key={idx} className="p-4 bg-gradient-to-br from-green-50 to-emerald-50/30 rounded-xl border border-green-100 flex items-center justify-between shadow-sm">
                                    <span className="text-sm font-medium text-gray-700">{item.label}</span>
                                    <span className="flex items-center gap-1.5 text-sm font-bold text-green-700 bg-white px-3 py-1 rounded-full border border-green-200 shadow-sm">
                                      <CheckCircle2 className="w-3.5 h-3.5" /> {item.value}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {!selectedHistoryItem.inputSample && selectedHistoryItem.type !== 'manual-understanding' && (
                             <div className="text-center py-12 text-gray-400 border-2 border-dashed rounded-xl bg-gray-50/50">
                               <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                                 <Database className="w-8 h-8 opacity-40" />
                               </div>
                               <p className="font-medium">该评估类型无单一输入样本展示</p>
                               <p className="text-xs mt-1 text-gray-400">已展示聚合评估结果图表</p>
                             </div>
                          )}
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Report Generation Modal */}
      {isReportModalOpen && currentReportItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b bg-gray-50/50">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {showReportPreview ? '评估报告预览' : '生成评估报告'}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {showReportPreview ? '预览报告内容与排版效果' : '配置报告模板与包含内容'}
                </p>
              </div>
              <button 
                onClick={() => setIsReportModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
              {!showReportPreview ? (
                <div className="max-w-3xl mx-auto space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">基础信息</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label>报告标题</Label>
                        <Input 
                          value={reportConfig.title}
                          onChange={(e) => setReportConfig({...reportConfig, title: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>评估任务源</Label>
                        <div className="p-3 bg-gray-50 rounded border text-sm text-gray-600 flex justify-between items-center">
                          <span>{currentReportItem.taskName}</span>
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">{currentReportItem.id}</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>评估模型</Label>
                        <div className="p-3 bg-gray-50 rounded border text-sm text-gray-600">
                          {currentReportItem.model}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>描述</Label>
                        <textarea 
                          className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                          placeholder="请输入报告描述..."
                        />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                /* Report Preview Content */
                <div className="bg-white shadow-sm border rounded-lg max-w-4xl mx-auto min-h-[800px] p-8 md:p-12 print:shadow-none print:border-none">
                  <div className="border-b pb-6 mb-8 text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">{reportConfig.title}</h1>
                    <div className="flex justify-center gap-4 text-sm text-gray-500">
                       <span>生成时间: {new Date().toLocaleString()}</span>
                       <span>任务ID: {currentReportItem.id}</span>
                    </div>
                  </div>

                  {/* Sections Rendering */}
                  <div className="space-y-8">
                     {/* 1. Model & Configuration (Replaces Overview for Understanding Eval) */}
                     {currentReportItem.id === 'H-101' ? (
                        <div>
                          <h3 className="text-lg font-bold text-gray-800 mb-4 border-l-4 border-blue-600 pl-3">1. 模型与配置</h3>
                          <div className="bg-gray-50 rounded-lg p-5 border border-gray-100">
                            <div className="grid grid-cols-2 gap-6 text-sm mb-4">
                              <div className="space-y-1">
                                <span className="text-gray-500 block text-xs uppercase tracking-wider">多模态模型名称</span>
                                <span className="font-semibold text-gray-900 text-base">{currentReportItem.model}</span>
                              </div>
                              <div className="space-y-1">
                                <span className="text-gray-500 block text-xs uppercase tracking-wider">模态组合</span>
                                <span className="font-semibold text-gray-900 text-base flex items-center gap-2">
                                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">图像</span>
                                  <span className="text-gray-400">+</span>
                                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">图文</span>
                                </span>
                              </div>
                              <div className="space-y-1">
                                <span className="text-gray-500 block text-xs uppercase tracking-wider">评测数据集</span>
                                <span className="font-semibold text-gray-900 text-base">COCO-Caption-Test-2017</span>
                              </div>
                            </div>
                            <div className="pt-4 border-t border-gray-200">
                              <span className="text-gray-500 block text-xs uppercase tracking-wider mb-2">任务描述</span>
                              <p className="text-gray-700 leading-relaxed text-sm bg-white p-3 rounded border border-gray-100">
                                评估模型在处理复杂场景图像时的语义理解能力，重点考察对图像主体、关系及背景信息的文字描述准确性。
                              </p>
                            </div>
                          </div>
                        </div>
                     ) : currentReportItem.id === 'H-103' ? (
                        <div>
                          <h3 className="text-lg font-bold text-gray-800 mb-4 border-l-4 border-blue-600 pl-3">1. 模型与配置</h3>
                          <div className="bg-gray-50 rounded-lg p-5 border border-gray-100">
                            <div className="grid grid-cols-2 gap-6 text-sm mb-4">
                              <div className="space-y-1">
                                <span className="text-gray-500 block text-xs uppercase tracking-wider">多模态模型名称</span>
                                <span className="font-semibold text-gray-900 text-base">{currentReportItem.model}</span>
                              </div>
                              <div className="space-y-1">
                                <span className="text-gray-500 block text-xs uppercase tracking-wider">评测数据集</span>
                                <span className="font-semibold text-gray-900 text-base">ActivityNet-v1.3</span>
                              </div>
                              <div className="col-span-2 space-y-2 mt-2">
                                <span className="text-gray-500 block text-xs uppercase tracking-wider">评估任务类型</span>
                                <div className="flex gap-2 flex-wrap">
                                  <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs border border-purple-200">事件提取与准确率</span>
                                  <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs border border-purple-200">评估时序同步性检测</span>
                                  <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs border border-purple-200">多帧语义融合能力</span>
                                </div>
                              </div>
                            </div>
                            <div className="pt-4 border-t border-gray-200">
                              <span className="text-gray-500 block text-xs uppercase tracking-wider mb-2">任务描述</span>
                              <p className="text-gray-700 leading-relaxed text-sm bg-white p-3 rounded border border-gray-100">
                                考察模型对长视频内容的理解能力，包括关键事件的时间定位准确性、事件描述的正确性以及跨时间片段的语义连贯性。
                              </p>
                            </div>
                          </div>
                        </div>
                     ) : currentReportItem.type === 'manual-understanding' ? (
                        <div>
                          <h3 className="text-lg font-bold text-gray-800 mb-4 border-l-4 border-blue-600 pl-3">1. 模型与配置</h3>
                          <div className="bg-gray-50 rounded p-4 grid grid-cols-2 gap-4 text-sm">
                            <div><span className="text-gray-500">模型名称:</span> <span className="font-medium">{currentReportItem.model}</span></div>
                            <div><span className="text-gray-500">评测数据集:</span> <span className="font-medium">{currentReportItem.dataset || 'N/A'}</span></div>
                            <div className="col-span-2 mt-2 border-t pt-2">
                              <span className="text-gray-500 block mb-1">报告描述:</span>
                              <p className="text-gray-700 leading-relaxed italic">
                                {reportConfig.description || currentReportItem.description || '无描述'}
                              </p>
                            </div>
                          </div>
                        </div>
                     ) : (
                       reportConfig.sections.includes('overview') && currentReportItem.id !== 'H-101' && currentReportItem.id !== 'H-103' && (
                         <div>
                           <h3 className="text-lg font-bold text-gray-800 mb-4 border-l-4 border-blue-600 pl-3">1. 模型概览</h3>
                           <div className="bg-gray-50 rounded p-4 grid grid-cols-2 gap-4 text-sm">
                              <div><span className="text-gray-500">模型:</span> <span className="font-medium">{currentReportItem.model}</span></div>
                              <div><span className="text-gray-500">版本:</span> <span className="font-medium">{currentReportItem.version}</span></div>
                              <div><span className="text-gray-500">模态:</span> <span className="font-medium">{currentReportItem.modality}</span></div>
                              <div><span className="text-gray-500">得分:</span> <span className="font-bold text-blue-600">{currentReportItem.score.toFixed(1)}</span></div>
                           </div>
                         </div>
                       )
                     )}

                     {/* 2. Sample Archive (Replaces Metrics for Understanding Eval) */}
                     {currentReportItem.type === 'manual-understanding' ? (
                       <div>
                         <h3 className="text-lg font-bold text-gray-800 mb-4 border-l-4 border-blue-600 pl-3">2. 评测样本归档</h3>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <div className="space-y-2">
                              <div className="text-sm font-medium text-gray-500">输入样本</div>
                              <div className="aspect-video bg-gray-100 rounded overflow-hidden border">
                                {currentReportItem.inputSample ? (
                                  <img src={currentReportItem.inputSample} alt="Input" className="w-full h-full object-cover" />
                                ) : (
                                  <div className="flex items-center justify-center h-full text-gray-400">无图片</div>
                                )}
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="text-sm font-medium text-gray-500">模型输出</div>
                              <div className="h-full min-h-[150px] p-3 bg-gray-50 rounded border text-sm font-mono text-gray-700">
                                {currentReportItem.outputSample || '无输出'}
                              </div>
                            </div>
                         </div>
                         
                         {/* Manual Scoring Details */}
                         <h3 className="text-lg font-bold text-gray-800 mb-4 border-l-4 border-green-600 pl-3">3. 人工评分详情</h3>
                         <div className="grid grid-cols-3 gap-4">
                            <div className="p-3 bg-green-50 rounded border border-green-100 text-center">
                              <div className="text-sm text-gray-500 mb-1">图文一致性</div>
                              <div className="text-base font-bold text-green-700">是</div>
                            </div>
                            <div className="p-3 bg-green-50 rounded border border-green-100 text-center">
                              <div className="text-sm text-gray-500 mb-1">语义完整性</div>
                              <div className="text-base font-bold text-green-700">是</div>
                            </div>
                            <div className="p-3 bg-green-50 rounded border border-green-100 text-center">
                              <div className="text-sm text-gray-500 mb-1">视觉描述合理性</div>
                              <div className="text-base font-bold text-green-700">是</div>
                            </div>
                         </div>
                       </div>
                     ) : currentReportItem.type === 'video-qa' ? (
                       /* Video QA Report View */
                       <div>
                         {/* 1. Validation Results Display */}
                         <div>
                           <h3 className="text-lg font-bold text-gray-800 mb-4 border-l-4 border-green-600 pl-3">1. 验证结果展示</h3>
                           <div className="grid grid-cols-2 gap-4">
                             <div className="p-4 bg-white border rounded-xl shadow-sm">
                               <div className="flex items-center justify-between mb-2">
                                 <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">模态组合适配成功率</span>
                                 <div className="p-1.5 bg-blue-50 text-blue-600 rounded-full">
                                   <Layers className="w-4 h-4" />
                                 </div>
                               </div>
                               <div className="text-2xl font-bold text-gray-900">92.5%</div>
                               <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3">
                                 <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: '92.5%' }}></div>
                               </div>
                             </div>

                             <div className="p-4 bg-white border rounded-xl shadow-sm">
                               <div className="flex items-center justify-between mb-2">
                                 <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">任务类型适配通过率</span>
                                 <div className="p-1.5 bg-green-50 text-green-600 rounded-full">
                                   <CheckCircle2 className="w-4 h-4" />
                                 </div>
                               </div>
                               <div className="text-2xl font-bold text-gray-900">95.0%</div>
                               <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3">
                                 <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '95%' }}></div>
                               </div>
                             </div>

                             <div className="p-4 bg-white border rounded-xl shadow-sm">
                               <div className="flex items-center justify-between mb-2">
                                 <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">跨模态对齐准确率</span>
                                 <div className="p-1.5 bg-purple-50 text-purple-600 rounded-full">
                                   <Activity className="w-4 h-4" />
                                 </div>
                               </div>
                               <div className="text-2xl font-bold text-gray-900">88.7%</div>
                               <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3">
                                 <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: '88.7%' }}></div>
                               </div>
                             </div>

                             <div className="p-4 bg-white border rounded-xl shadow-sm">
                               <div className="flex items-center justify-between mb-2">
                                 <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">多模态融合得分</span>
                                 <div className="p-1.5 bg-orange-50 text-orange-600 rounded-full">
                                   <Zap className="w-4 h-4" />
                                 </div>
                               </div>
                               <div className="text-2xl font-bold text-gray-900">91.2</div>
                               <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3">
                                 <div className="bg-orange-500 h-1.5 rounded-full" style={{ width: '91.2%' }}></div>
                               </div>
                             </div>
                           </div>
                         </div>
                       </div>
                     ) : currentReportItem.type === 'adaptability' ? (
                       /* Adaptability Verification Report View */
                       <div>
                         {/* 1. Validation Results Display */}
                         <div>
                           <h3 className="text-lg font-bold text-gray-800 mb-4 border-l-4 border-green-600 pl-3">1. 验证结果展示</h3>
                           <div className="grid grid-cols-2 gap-4">
                             <div className="p-4 bg-white border rounded-xl shadow-sm">
                               <div className="flex items-center justify-between mb-2">
                                 <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">事件准确率</span>
                                 <div className="p-1.5 bg-green-50 text-green-600 rounded-full">
                                   <CheckCircle2 className="w-4 h-4" />
                                 </div>
                               </div>
                               <div className="text-2xl font-bold text-gray-900">94.5%</div>
                               <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3">
                                 <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '94.5%' }}></div>
                               </div>
                             </div>

                             <div className="p-4 bg-white border rounded-xl shadow-sm">
                               <div className="flex items-center justify-between mb-2">
                                 <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">时间同步性</span>
                                 <div className="p-1.5 bg-blue-50 text-blue-600 rounded-full">
                                   <Clock className="w-4 h-4" />
                                 </div>
                               </div>
                               <div className="text-2xl font-bold text-gray-900">0.85</div>
                               <div className="text-xs text-gray-400 mt-1">IoU &gt; 0.5</div>
                             </div>

                             <div className="p-4 bg-white border rounded-xl shadow-sm">
                               <div className="flex items-center justify-between mb-2">
                                 <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">多帧语义融合</span>
                                 <div className="p-1.5 bg-purple-50 text-purple-600 rounded-full">
                                   <Layers className="w-4 h-4" />
                                 </div>
                               </div>
                               <div className="text-2xl font-bold text-gray-900">0.92</div>
                               <div className="text-xs text-gray-400 mt-1">Semantic Score</div>
                             </div>

                             <div className="p-4 bg-white border rounded-xl shadow-sm">
                               <div className="flex items-center justify-between mb-2">
                                 <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">综合得分</span>
                                 <div className="p-1.5 bg-orange-50 text-orange-600 rounded-full">
                                   <Zap className="w-4 h-4" />
                                 </div>
                               </div>
                               <div className="text-2xl font-bold text-gray-900">92.1</div>
                               <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3">
                                 <div className="bg-orange-500 h-1.5 rounded-full" style={{ width: '92.1%' }}></div>
                               </div>
                             </div>
                           </div>
                         </div>
                       </div>
                     ) : (
                       /* Standard Metrics & Suggestions for other types */
                       <>
                         {reportConfig.sections.includes('metrics') && (
                           <div>
                             <h3 className="text-lg font-bold text-gray-800 mb-4 border-l-4 border-blue-600 pl-3">2. 核心指标</h3>
                             <div className="grid grid-cols-3 gap-4 mb-4">
                                <div className="p-3 border rounded text-center">
                                  <div className="text-xs text-gray-500">Accuracy</div>
                                  <div className="text-xl font-bold">{(currentReportItem.metrics.accuracy * 100).toFixed(1)}%</div>
                                </div>
                                <div className="p-3 border rounded text-center">
                                  <div className="text-xs text-gray-500">Robustness</div>
                                  <div className="text-xl font-bold">{(currentReportItem.metrics.robustness * 100).toFixed(1)}%</div>
                                </div>
                                <div className="p-3 border rounded text-center">
                                  <div className="text-xs text-gray-500">Alignment</div>
                                  <div className="text-xl font-bold">{(currentReportItem.metrics.alignment * 100).toFixed(1)}%</div>
                                </div>
                             </div>
                             {currentReportItem.radarData && (
                               <div className="h-[300px] border rounded p-4">
                                  <ReactECharts option={{
                                    radar: { indicator: currentReportItem.radarData.indicator },
                                    series: [{ type: 'radar', data: [{ value: currentReportItem.radarData.value, name: 'Model Performance', areaStyle: { color: 'rgba(59, 130, 246, 0.2)' }, lineStyle: { color: '#3b82f6' } }] }]
                                  }} style={{ height: '100%', width: '100%' }} />
                               </div>
                             )}
                           </div>
                         )}

                         {reportConfig.sections.includes('suggestions') && (
                            <div>
                              <h3 className="text-lg font-bold text-gray-800 mb-4 border-l-4 border-blue-600 pl-3">3. 优化建议</h3>
                              <div className="bg-amber-50 border border-amber-100 rounded p-4 text-sm text-amber-800">
                                 {currentReportItem.trainingSuggestion}
                              </div>
                            </div>
                         )}
                         
                         {reportConfig.sections.includes('samples') && (
                           <div className="text-center p-8 border-2 border-dashed rounded text-gray-400 bg-gray-50">
                             <div className="flex justify-center gap-4 mb-4">
                                {currentReportItem.inputSample ? (
                                    <img src={currentReportItem.inputSample} className="h-24 object-cover rounded shadow-sm" alt="Sample" />
                                ) : (
                                    <ImageIcon className="w-12 h-12 opacity-20" />
                                )}
                             </div>
                             <p className="text-sm">样本分析区域已预留 (根据具体任务类型动态渲染)</p>
                           </div>
                         )}
                       </>
                     )}


                  </div>
                  
                  {/* Footer in Preview */}
                  <div className="mt-12 pt-6 border-t text-center text-xs text-gray-400">
                    Generated by ModelTest Platform • {new Date().getFullYear()}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer (Actions) */}
            <div className="p-6 border-t bg-white flex justify-between items-center z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
              {!showReportPreview ? (
                <div className="flex gap-2 ml-auto">
                  <Button variant="ghost" onClick={() => setIsReportModalOpen(false)}>取消</Button>
                  <Button onClick={generateReportPreview} disabled={isGeneratingReport} className="min-w-[120px]">
                    {isGeneratingReport ? <><Activity className="mr-2 h-4 w-4 animate-spin"/> 生成中...</> : <><FileText className="mr-2 h-4 w-4"/> 生成预览</>}
                  </Button>
                </div>
              ) : (
                <>
                  <Button variant="outline" onClick={() => setShowReportPreview(false)}>
                    <ChevronRight className="w-4 h-4 mr-2 rotate-180" /> 返回配置
                  </Button>
                  <div className="flex gap-3">
                    <Button variant="outline">
                      <Printer className="w-4 h-4 mr-2" /> 打印
                    </Button>
                    <Button>
                      <Download className="w-4 h-4 mr-2" /> 导出 PDF
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModelEvaluation;
