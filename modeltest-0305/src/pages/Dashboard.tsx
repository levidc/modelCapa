import React from 'react';
import ReactECharts from 'echarts-for-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Activity, Database, Zap, Layers, ArrowUpRight } from 'lucide-react';

const Dashboard: React.FC = () => {
  // Mock Data for Trend Chart
  const trendOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      borderColor: '#eee',
      textStyle: {
        color: '#333'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
      show: true,
      borderColor: '#f0f0f0'
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['2024-03-01', '2024-03-02', '2024-03-03', '2024-03-04', '2024-03-05', '2024-03-06', '2024-03-07'],
      axisLine: {
        lineStyle: {
          color: '#ccc'
        }
      },
      axisLabel: {
        color: '#666'
      }
    },
    yAxis: {
      type: 'value',
      splitLine: {
        lineStyle: {
          type: 'dashed',
          color: '#eee'
        }
      },
      axisLine: {
        show: false
      },
      axisLabel: {
        color: '#666'
      }
    },
    series: [
      {
        name: '评测任务数',
        type: 'line',
        smooth: true,
        showSymbol: false,
        lineStyle: {
          width: 3,
          color: '#3b82f6' // Blue
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [{
              offset: 0, color: 'rgba(59, 130, 246, 0.3)' // Blue top
            }, {
              offset: 1, color: 'rgba(59, 130, 246, 0.01)' // Blue bottom
            }]
          }
        },
        data: [120, 132, 101, 134, 90, 230, 210]
      },
      {
        name: '新增样本数',
        type: 'line',
        smooth: true,
        showSymbol: false,
        lineStyle: {
          width: 3,
          color: '#8b5cf6' // Purple
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [{
              offset: 0, color: 'rgba(139, 92, 246, 0.3)' // Purple top
            }, {
              offset: 1, color: 'rgba(139, 92, 246, 0.01)' // Purple bottom
            }]
          }
        },
        data: [220, 182, 191, 234, 290, 330, 310]
      }
    ]
  };

  const stats = [
    {
      title: "总评测任务",
      value: "1,284",
      change: "+12.5%",
      icon: Activity,
      color: "text-blue-500",
      bg: "bg-blue-50"
    },
    {
      title: "数据集总量",
      value: "342",
      change: "+4.3%",
      icon: Database,
      color: "text-purple-500",
      bg: "bg-purple-50"
    },
    {
      title: "仿真样本数",
      value: "85.2k",
      change: "+24.1%",
      icon: Layers,
      color: "text-green-500",
      bg: "bg-green-50"
    },
    {
      title: "在线接入点",
      value: "16",
      change: "+2",
      icon: Zap,
      color: "text-orange-500",
      bg: "bg-orange-50"
    }
  ];

  const activities = [
    {
      id: 1,
      user: "张工程师",
      action: "创建了新的评测任务",
      target: "LLM-Safety-Eval-v2",
      time: "10分钟前",
      type: "task"
    },
    {
      id: 2,
      user: "系统自动",
      action: "完成了数据同步",
      target: "Edge-Node-03",
      time: "25分钟前",
      type: "sync"
    },
    {
      id: 3,
      user: "李研究员",
      action: "上传了新数据集",
      target: "Multimodal-Traffic-Data",
      time: "1小时前",
      type: "upload"
    },
    {
      id: 4,
      user: "仿真服务",
      action: "生成了样本批次",
      target: "Batch-20240307-A",
      time: "2小时前",
      type: "simulation"
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">概览 Dashboard</h1>
        <p className="text-gray-500">查看模型评测平台的关键指标与实时动态</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-full ${stat.bg}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              <p className="text-xs text-gray-500 flex items-center mt-1">
                <span className="text-green-600 font-medium flex items-center mr-1">
                  <ArrowUpRight className="h-3 w-3 mr-0.5" />
                  {stat.change}
                </span>
                较上周
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>评测任务趋势</CardTitle>
            <CardDescription>最近7天的任务执行与样本生成情况</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ReactECharts option={trendOption} style={{ height: '350px' }} />
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>最近活动</CardTitle>
            <CardDescription>系统内的实时操作记录</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              {activities.map((activity) => (
                <div key={activity.id} className="flex items-start">
                  <span className="relative flex h-2 w-2 translate-y-2 rounded-full bg-blue-500 mr-4" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none text-gray-900">
                      {activity.user} <span className="font-normal text-gray-500">{activity.action}</span>
                    </p>
                    <p className="text-xs text-gray-500">
                      {activity.target} · {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
