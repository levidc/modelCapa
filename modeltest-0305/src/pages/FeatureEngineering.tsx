import React, { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Upload, Wand2, CheckCircle2, AlertCircle, FileImage, FileText } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';

const FeatureEngineering: React.FC = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultReady, setResultReady] = useState(false);

  const handleExtract = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setResultReady(true);
    }, 2000);
  };

  const chartOption = {
    backgroundColor: 'transparent',
    tooltip: { 
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: { 
      orient: 'vertical',
      right: '5%',
      top: 'center',
      itemGap: 20,
      textStyle: { color: '#666' } 
    },
    series: [
      {
        name: '特征分布',
        type: 'pie',
        radius: ['50%', '75%'],
        center: ['40%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: { show: false, position: 'center' },
        emphasis: {
          label: { 
            show: true, 
            fontSize: 18, 
            fontWeight: 'bold', 
            color: '#333',
            formatter: '{b}\n{d}%'
          },
          scale: true,
          scaleSize: 10
        },
        labelLine: { show: false },
        data: [
          { value: 1048, name: '油污检测', itemStyle: { color: '#3B82F6' } }, // Primary Blue
          { value: 735, name: '绝缘子破损', itemStyle: { color: '#8B5CF6' } }, // Purple
          { value: 580, name: '正常样本', itemStyle: { color: '#10B981' } }, // Green
          { value: 484, name: '其他异常', itemStyle: { color: '#F97316' } }, // Orange
        ]
      }
    ]
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-bold tracking-tight">评测特征工程</h2>
        <p className="text-muted-foreground">多模态数据上传与特征提取，支持复杂场景的可解释性分析</p>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <div className="col-span-12 md:col-span-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>数据与配置</CardTitle>
              <CardDescription>配置特征提取任务参数</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>选择多模态数据集</Label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  <option value="">请选择数据集</option>
                  <option value="1">电力设备巡检数据集 (图文匹配多模态类)</option>
                  <option value="2">绝缘子缺陷图像库 (图像生成多模态类)</option>
                  <option value="3">变电站操作日志 (图像理解多模态类)</option>
                  <option value="5">无人机巡检视频帧 (图像生成多模态类)</option>
                  <option value="6">设备故障维修手册 (图文匹配多模态类)</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label>多模态大模型</Label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  <option value="">请选择模型</option>
                  <option value="gpt4-v">GPT-4 Vision</option>
                  <option value="claude-3-opus">Claude 3 Opus</option>
                  <option value="gemini-pro-vision">Gemini Pro Vision</option>
                  <option value="qwen-vl">Qwen-VL-Max</option>
                  <option value="yi-vl">Yi-VL-34B</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label>特征类型</Label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  <option>油污检测</option>
                  <option>绝缘子破损识别</option>
                  <option>设备锈蚀分析</option>
                  <option>红外热斑检测</option>
                </select>
              </div>



              <Button 
                className="w-full mt-4" 
                variant="tech" 
                onClick={handleExtract}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <Wand2 className="mr-2 h-4 w-4 animate-spin" /> 处理中...
                  </>
                ) : (
                  <>
                    <Wand2 className="mr-2 h-4 w-4" /> 开始特征提取
                  </>
                )}
              </Button>
            </CardContent>
          </Card>


        </div>

        <div className="col-span-12 md:col-span-8 space-y-6">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>关键样本预览</CardTitle>
              <CardDescription>提取结果可视化与样本预览</CardDescription>
            </CardHeader>
            <CardContent>
              {resultReady ? (
                <div className="space-y-6">
                  {/* <div className="h-[300px] w-full">
                    <ReactECharts option={chartOption} style={{ height: '100%', width: '100%' }} theme="dark" />
                  </div> */}
                  
                  <div>
                    {/* <h4 className="text-sm font-medium mb-3">关键样本预览</h4> */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="relative group rounded-lg overflow-hidden border border-border bg-black/40">
                          <div className="aspect-square flex items-center justify-center bg-gray-900">
                             {i % 2 === 0 ? <FileImage className="h-10 w-10 text-muted-foreground" /> : <FileText className="h-10 w-10 text-muted-foreground" />}
                          </div>
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center">
                            <p className="text-xs font-medium text-white mb-1">样本 #{1000 + i}</p>
                            <span className="inline-flex items-center rounded-full bg-red-500/20 px-2 py-0.5 text-xs font-medium text-red-400 ring-1 ring-inset ring-red-500/30">
                              油污: 98%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-[400px] flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed border-border/50 rounded-lg">
                  <AlertCircle className="h-12 w-12 mb-4 opacity-20" />
                  <p>请先配置参数并开始提取任务</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default FeatureEngineering;
