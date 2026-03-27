import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs';
import { ShieldCheck, Bug, Terminal, FileCheck, Layers, BrainCircuit, Network, Bot, Workflow, Swords } from 'lucide-react';
import SystemSecurityAssessment from './SystemSecurityAssessment';
import AdversarialRobustness from './AdversarialRobustness';
import InstructionInjection from './InstructionInjection';
import ContentSafetyAssessment from './ContentSafetyAssessment';
import MultimodalComplianceCheck from './MultimodalComplianceCheck';
import HallucinationDetection from './HallucinationDetection';
import KnowledgeGraphVerification from './KnowledgeGraphVerification';
import AgentBoundaryControl from './AgentBoundaryControl';
import MultiStageTrustEvaluation from './MultiStageTrustEvaluation';
import AttackSimulation from './AttackSimulation';

const SecurityEvaluation: React.FC = () => {
  const [activeTab, setActiveTab] = useState('system-security');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">安全可信评测管理</h1>
        <p className="text-muted-foreground mt-1">
          全方位评估模型系统安全性与对抗鲁棒性，保障人工智能应用安全可信
        </p>
      </div>

      <Tabs defaultValue="system-security" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-10 mb-6">
          <TabsTrigger value="system-security" className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            系统安全评估
          </TabsTrigger>
          <TabsTrigger value="adversarial-robustness" className="flex items-center gap-2">
            <Bug className="w-4 h-4" />
            对抗样本与输入鲁棒性评测
          </TabsTrigger>
          <TabsTrigger value="instruction-injection" className="flex items-center gap-2">
            <Terminal className="w-4 h-4" />
            指令注入与越权检测
          </TabsTrigger>
          <TabsTrigger value="content-safety" className="flex items-center gap-2">
            <FileCheck className="w-4 h-4" />
            内容安全合规审查
          </TabsTrigger>
          <TabsTrigger value="multimodal-compliance" className="flex items-center gap-2">
            <Layers className="w-4 h-4" />
            多模态输出合规性检测
          </TabsTrigger>
          <TabsTrigger value="hallucination-detection" className="flex items-center gap-2">
            <BrainCircuit className="w-4 h-4" />
            幻觉检测与可信输出分析
          </TabsTrigger>
          <TabsTrigger value="kg-verification" className="flex items-center gap-2">
            <Network className="w-4 h-4" />
            知识图谱一致性验证
          </TabsTrigger>
          <TabsTrigger value="agent-boundary" className="flex items-center gap-2">
            <Bot className="w-4 h-4" />
            智能体行为边界控制
          </TabsTrigger>
          <TabsTrigger value="multistage-trust" className="flex items-center gap-2">
            <Workflow className="w-4 h-4" />
            多阶段可信度联合评估
          </TabsTrigger>
          <TabsTrigger value="attack-simulation" className="flex items-center gap-2">
            <Swords className="w-4 h-4" />
            攻击仿真环境与动态威胁模拟
          </TabsTrigger>
        </TabsList>

        <TabsContent value="system-security">
          <SystemSecurityAssessment />
        </TabsContent>

        <TabsContent value="adversarial-robustness">
          <AdversarialRobustness />
        </TabsContent>

        <TabsContent value="instruction-injection">
          <InstructionInjection />
        </TabsContent>

        <TabsContent value="content-safety">
          <ContentSafetyAssessment />
        </TabsContent>

        <TabsContent value="multimodal-compliance">
          <MultimodalComplianceCheck />
        </TabsContent>

        <TabsContent value="hallucination-detection">
          <HallucinationDetection />
        </TabsContent>

        <TabsContent value="kg-verification">
          <KnowledgeGraphVerification />
        </TabsContent>

        <TabsContent value="agent-boundary">
          <AgentBoundaryControl />
        </TabsContent>

        <TabsContent value="multistage-trust">
          <MultiStageTrustEvaluation />
        </TabsContent>

        <TabsContent value="attack-simulation">
          <AttackSimulation />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SecurityEvaluation;
