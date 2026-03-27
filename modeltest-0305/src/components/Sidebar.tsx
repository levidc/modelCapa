import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Database, Wand2, RefreshCw, Zap, Tag, Ruler, Gauge, FileText, ShieldCheck, AppWindow, FolderOpen, Bot } from 'lucide-react';
import { cn } from '../lib/utils';

const navSections = [
  {
    title: '模型训练管理',
    items: [
      { icon: Database, label: '模型能力评测管理', to: '/model-capability' },
      { icon: Gauge, label: '大模型在线评测', to: '/model-evaluation' },
      { icon: ShieldCheck, label: '安全可信评测管理', to: '/security-evaluation' },
      { icon: AppWindow, label: '模型应用评测管理', to: '/model-app-evaluation' }
    ]
  },
  {
    title: '运营管控',
    items: [
      { icon: RefreshCw, label: '样本同步管理', to: '/sample-sync' },
      { icon: Bot, label: '智能体能力评测', to: '/agent-capability-evaluation' }
    ]
  },
  {
    title: '运行监测',
    items: [
      { icon: FileText, label: '运行分析报告', to: '/operation-analysis-report' }
    ]
  }
];

export const Sidebar: React.FC = () => {
  return (
    <div className="flex h-full w-64 flex-col bg-[#F9FAFB] border-r border-gray-200">
      {/* Brand Header */}
      <div className="flex items-center px-6 py-6 mb-2">
        <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center mr-3 shadow-md shadow-blue-500/20">
          <Zap className="h-5 w-5 text-white" />
        </div>
        <div className="flex flex-col">
          <span className="text-base font-bold text-gray-800 leading-tight">人工智能平台</span>
          <span className="text-[10px] text-gray-500 font-medium">Model Evaluation</span>
        </div>
      </div>
      
      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
        {navSections.map((section, idx) => (
          <div key={idx}>
            <div className="px-3 mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              {section.title}
            </div>
            <div className="space-y-1">
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-all duration-200',
                      isActive
                        ? 'bg-white text-blue-600 shadow-sm border-l-4 border-blue-600'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <item.icon className={cn(
                        "mr-3 h-5 w-5 transition-colors",
                        isActive ? "text-blue-600" : "text-gray-400 group-hover:text-gray-500"
                      )} />
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
    </div>
  );
};
