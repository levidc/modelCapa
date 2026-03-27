import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs';
import { Cpu, TrendingUp, FileText, BarChart2, Zap } from 'lucide-react';
import LightweightJudgeModel from './LightweightJudgeModel';
import JudgeModelOptimization from './JudgeModelOptimization';
import MultimodalReportGeneration from './MultimodalReportGeneration';

import PeriodicEffectAssessment from './PeriodicEffectAssessment';

import ModelEfficiencyEvaluation from './ModelEfficiencyEvaluation';

const ModelAppEvaluation: React.FC = () => {
  const [activeTab, setActiveTab] = useState('lightweight-dev');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">模型应用评测管理</h1>
        <p className="text-muted-foreground mt-1">
          构建与优化轻量级裁判模型，实现高效、专业的自动化评测裁决
        </p>
      </div>

      <Tabs defaultValue="lightweight-dev" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4 mb-6">
          <TabsTrigger value="lightweight-dev" className="flex items-center gap-2">
            <Cpu className="w-4 h-4" />
            轻量级裁判模型开发
          </TabsTrigger>
          <TabsTrigger value="continuous-optimization" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            裁判模型持续优化
          </TabsTrigger>
          <TabsTrigger value="periodic-assessment" className="flex items-center gap-2">
            <BarChart2 className="w-4 h-4" />
            模型运行效果阶段性评估
          </TabsTrigger>
          <TabsTrigger value="efficiency-evaluation" className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            模型运行效率性评估
          </TabsTrigger>
        </TabsList>

        <TabsContent value="lightweight-dev">
          <LightweightJudgeModel />
        </TabsContent>

        <TabsContent value="continuous-optimization">
          <JudgeModelOptimization />
        </TabsContent>

        <TabsContent value="periodic-assessment">
          <PeriodicEffectAssessment />
        </TabsContent>

        <TabsContent value="efficiency-evaluation">
          <ModelEfficiencyEvaluation />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ModelAppEvaluation;
