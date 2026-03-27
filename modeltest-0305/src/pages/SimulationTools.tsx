import React, { useState } from 'react';
import { Settings, Play, Download, RefreshCw, Image as ImageIcon, FileType, Activity, Network } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';

interface Sample {
  id: number;
  type: string;
  name: string;
  status: string;
  preview: string;
}

const SimulationTools: React.FC = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedType, setSelectedType] = useState<'image' | 'text'>('image');
  const [generateCount, setGenerateCount] = useState<number>(4);
  const [selectedModel, setSelectedModel] = useState<string>('Stable-Diffusion-XL');
  const [selectedScenario, setSelectedScenario] = useState<string>('');
  const [generatedSamples, setGeneratedSamples] = useState<Sample[]>([]);

  const handleGenerate = () => {
    setIsGenerating(true);
    // Simulate generation delay
    setTimeout(() => {
      const newSamples = Array(generateCount).fill(null).map((_, i) => ({
        id: i,
        type: selectedType,
        name: `Simulated_${selectedType === 'image' ? 'Img' : 'Txt'}_${Date.now()}_${i}.${selectedType === 'image' ? 'png' : 'txt'}`,
        status: 'completed',
        preview: selectedType === 'image' ? 'https://via.placeholder.com/150' : '这是模拟生成的文本内容，描述了变压器油温异常升高的详细情况...'
      }));
      setGeneratedSamples(newSamples);
      setIsGenerating(false);
    }, 2500);
  };

  const renderConfigFields = () => {
    switch (selectedType) {
      case 'text':
        return (
          <>
          </>
        );
      default: // image
        return (
          <div className="space-y-2">
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-bold tracking-tight">仿真样本工具链</h2>
        <p className="text-muted-foreground">基于真实设备状态自动生成多模态训练与评测样本</p>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <div className="col-span-12 lg:col-span-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                生成参数配置
              </CardTitle>
              <CardDescription>设置仿真样本的生成条件</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>样本类型</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Button 
                    variant={selectedType === 'image' ? 'outline' : 'ghost'} 
                    className={`flex flex-col h-20 gap-2 ${selectedType === 'image' ? 'border-primary bg-primary/10 text-primary' : 'border border-input'}`}
                    onClick={() => setSelectedType('image')}
                  >
                    <ImageIcon className="h-6 w-6" />
                    <span className="text-xs">图像</span>
                  </Button>
                  <Button 
                    variant={selectedType === 'text' ? 'outline' : 'ghost'}
                    className={`flex flex-col h-20 gap-2 ${selectedType === 'text' ? 'border-primary bg-primary/10 text-primary' : 'border border-input'}`}
                    onClick={() => setSelectedType('text')}
                  >
                    <FileType className="h-6 w-6" />
                    <span className="text-xs">文本</span>
                  </Button>

                </div>
              </div>

              <div className="space-y-2">
                <Label>模型选择</Label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                >
                  <option value="Stable-Diffusion-XL">Stable Diffusion XL (Image)</option>
                  <option value="DALL-E-3">DALL-E 3 (Image)</option>
                  <option value="GPT-4-Turbo">GPT-4 Turbo (Text)</option>
                  <option value="Claude-3-Opus">Claude 3 Opus (Text)</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label>生成数量</Label>
                <select 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  value={generateCount}
                  onChange={(e) => setGenerateCount(Number(e.target.value))}
                >
                  <option value={4}>4</option>
                  <option value={8}>8</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label>场景描述 (Prompt)</Label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  value={selectedScenario}
                  onChange={(e) => setSelectedScenario(e.target.value)}
                >
                  <option value="">请选择场景...</option>
                  <option value="scenario1">变电站绝缘子雨天环境</option>
                  <option value="scenario2">变压器油温异常升高</option>
                  <option value="scenario3">输电线路覆冰监测</option>
                  <option value="scenario4">光伏板表面积尘检测</option>
                </select>
              </div>

              {renderConfigFields()}

              <Button 
                className="w-full mt-2" 
                variant="tech" 
                size="lg"
                onClick={handleGenerate}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> 生成中...
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" /> 开始生成
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="col-span-12 lg:col-span-8">
          <Card className="h-full flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>生成结果预览</CardTitle>
                <CardDescription>
                  {generatedSamples.length > 0 ? `已生成 ${generatedSamples.length} 个样本` : '暂无生成结果'}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              {generatedSamples.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {generatedSamples.map((sample) => (
                    <div key={sample.id} className="group relative aspect-square rounded-lg overflow-hidden bg-muted border border-border">
                      <div className="absolute inset-0 flex items-center justify-center bg-gray-50 text-muted-foreground p-4">
                        {sample.type === 'image' ? (
                           <ImageIcon className="h-8 w-8 text-gray-400" />
                        ) : sample.type === 'text' ? (
                          <div className="text-[10px] text-left w-full h-full overflow-hidden text-gray-500 font-mono leading-relaxed p-1">
                            {"[INFO] 2024-03-20 10:23:45 Device_01 Status: Normal\n[WARN] 2024-03-20 10:24:12 Temp Warning > 85C\n..."}
                          </div>
                        ) : sample.type === 'topology' ? (
                          <Network className="h-8 w-8 text-purple-500" />
                        ) : (
                          <Activity className="h-8 w-8 text-blue-500" />
                        )}
                      </div>
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                         <Button size="icon" variant="secondary" className="h-8 w-8">
                           <Download className="h-4 w-4" />
                         </Button>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 p-2 bg-black/80 text-[10px] text-white truncate">
                        {sample.name}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed border-border/50 rounded-lg">
                  <div className="bg-muted/50 p-4 rounded-full mb-4">
                    <Play className="h-8 w-8 opacity-50" />
                  </div>
                  <p>配置参数并点击生成以查看结果</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SimulationTools;
