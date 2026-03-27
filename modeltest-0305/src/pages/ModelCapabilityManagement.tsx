import React, { useState } from 'react';
import Datasets from './Datasets';
import FeatureEngineering from './FeatureEngineering';
import SimulationTools from './SimulationTools';
import OnlineData from './OnlineData';
import UseCaseManagement from './UseCaseManagement';
import MetricsManagement from './MetricsManagement';
import { cn } from '../lib/utils';
import { Database, Wand2, RefreshCw, Zap, Tag, Ruler } from 'lucide-react';

type TabType = 'datasets' | 'features' | 'simulation' | 'online-data' | 'use-cases' | 'metrics';

const ModelCapabilityManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('datasets');

  const tabs = [
    { id: 'datasets', label: '测评数据集管理', icon: Database, component: Datasets },
    { id: 'features', label: '评测特征工程', icon: Wand2, component: FeatureEngineering },
    { id: 'simulation', label: '仿真样本工具链', icon: RefreshCw, component: SimulationTools },
    { id: 'online-data', label: '在线数据接入', icon: Zap, component: OnlineData },
    { id: 'use-cases', label: '用例动态更新与标签', icon: Tag, component: UseCaseManagement },
    { id: 'metrics', label: '评估指标体系管理', icon: Ruler, component: MetricsManagement },
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || Datasets;

  return (
    <div className="flex flex-col h-full space-y-6">
      {/* Page Header */}
      <div className="flex flex-col space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">模型能力评测管理</h1>
        <p className="text-gray-500">
          集中管理评测相关的数据集、特征、仿真工具、在线数据、测试用例及指标体系。
        </p>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8 overflow-x-auto" aria-label="Tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={cn(
                  "group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors",
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                )}
              >
                <Icon className={cn(
                  "mr-2 h-5 w-5",
                  activeTab === tab.id ? "text-blue-500" : "text-gray-400 group-hover:text-gray-500"
                )} />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content Area */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {/* We use a key to force re-mounting if needed, or just let React handle diffing. 
            Given these are heavy page components, keeping them mounted but hidden might be better for state preservation, 
            but for now simple conditional rendering is cleaner and ensures lifecycle hooks run if any. 
            However, user might want to keep state (like form inputs) when switching tabs.
            Let's try direct rendering first. If state preservation is needed, we can use hidden divs.
        */}
        <div className="h-full overflow-y-auto pr-2 pb-10">
           <ActiveComponent />
        </div>
      </div>
    </div>
  );
};

export default ModelCapabilityManagement;
