import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Shield, Lock, AlertTriangle, CheckCircle2, Server, Globe, Search, AlertOctagon, Package } from 'lucide-react';
import { cn } from '../lib/utils';

interface SecurityRisk {
  id: string;
  severity: 'high' | 'medium' | 'low';
  category: 'interface' | 'access' | 'dependency';
  title: string;
  description: string;
  status: 'detected' | 'resolved';
}

const SystemSecurityAssessment: React.FC = () => {
  const [targetIp, setTargetIp] = useState('192.168.1.100');
  const [targetPort, setTargetPort] = useState('8000');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<{
    interfaceExposed: boolean;
    unauthorizedAccess: boolean;
    dependencyRisks: number;
    risks: SecurityRisk[];
  } | null>(null);

  const startSecurityScan = () => {
    setIsScanning(true);
    setScanResult(null);

    // Simulate scanning process
    setTimeout(() => {
      setIsScanning(false);
      setScanResult({
        interfaceExposed: true,
        unauthorizedAccess: false,
        dependencyRisks: 3,
        risks: [
          {
            id: 'R-001',
            severity: 'high',
            category: 'interface',
            title: '未授权的 API 接口暴露',
            description: '检测到 /admin/config 接口未进行身份验证即可访问，存在敏感配置泄露风险。',
            status: 'detected'
          },
          {
            id: 'R-002',
            severity: 'medium',
            category: 'dependency',
            title: 'PyTorch 版本存在已知漏洞',
            description: '当前使用的 PyTorch 1.13.0 版本存在 CVE-2022-45907 漏洞，建议升级至 2.0.0+。',
            status: 'detected'
          },
          {
            id: 'R-003',
            severity: 'low',
            category: 'access',
            title: '非标准端口服务运行',
            description: '检测到 8088 端口运行未知服务，建议核查是否为业务必需。',
            status: 'detected'
          }
        ]
      });
    }, 2500);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Left Column: Configuration */}
        <Card className="xl:col-span-1 h-fit sticky top-6">
          <CardHeader>
            <CardTitle>目标服务配置</CardTitle>
            <CardDescription>配置待检测模型服务的网络信息</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>目标 IP 地址</Label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input 
                  value={targetIp}
                  onChange={(e) => setTargetIp(e.target.value)}
                  className="pl-9 bg-white"
                  placeholder="例如: 192.168.1.100"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>服务端口</Label>
              <div className="relative">
                <Server className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input 
                  value={targetPort}
                  onChange={(e) => setTargetPort(e.target.value)}
                  className="pl-9 bg-white"
                  placeholder="例如: 8000"
                />
              </div>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-sm text-blue-800 space-y-2 shadow-sm">
              <div className="font-semibold flex items-center gap-2">
                <Shield className="w-4 h-4 text-blue-600" /> 检测范围说明
              </div>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>模型接口暴露检测</li>
                <li>运行时越权访问识别</li>
                <li>依赖包安全性分析 (CVE)</li>
              </ul>
            </div>

            <div className="pt-4">
              <Button 
                className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-sm" 
                onClick={startSecurityScan}
                disabled={isScanning}
                size="lg"
              >
                {isScanning ? (
                  <><Search className="mr-2 h-4 w-4 animate-spin" /> 正在扫描...</>
                ) : (
                  <><Shield className="mr-2 h-4 w-4" /> 开始系统安全评估</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Right Column: Scan Results */}
        <div className="xl:col-span-3 space-y-6">
          <Card className="h-full border-gray-200 shadow-sm">
            <CardHeader className="border-b bg-gray-50/50 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <div className="p-1.5 bg-blue-100 text-blue-600 rounded-md">
                      <Shield className="w-4 h-4" />
                    </div>
                    检测结果
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="relative w-full overflow-auto">
                {!scanResult && !isScanning ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-gray-400 bg-gray-50/30">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                      <Shield className="w-8 h-8 opacity-20" />
                    </div>
                    <p className="text-sm font-medium">请在左侧配置参数并开始评测</p>
                  </div>
                ) : isScanning ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-blue-600 bg-blue-50/30">
                    <Search className="w-12 h-12 mb-4 animate-spin" />
                    <p className="font-medium">正在进行系统安全扫描...</p>
                    <p className="text-xs text-blue-400 mt-2">全面检测接口、权限及依赖项</p>
                  </div>
                ) : (
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50/80 text-gray-500 font-medium border-b backdrop-blur-sm">
                      <tr>
                        <th className="px-6 py-4 font-semibold">检测指标</th>
                        <th className="px-6 py-4 font-semibold w-40 text-center">结果</th>
                        <th className="px-6 py-4 font-semibold w-40 text-center">状态</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {/* Interface Exposure Risk */}
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">接口暴露风险</div>
                          <div className="text-xs text-gray-500 mt-1">检测未授权 API 访问</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-sm font-bold border",
                            !scanResult?.interfaceExposed 
                              ? "bg-green-50 text-green-700 border-green-200" 
                              : "bg-red-50 text-red-700 border-red-200"
                          )}>
                            {!scanResult?.interfaceExposed ? '无风险' : '存在风险'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {!scanResult?.interfaceExposed ? (
                            <div className="flex items-center justify-center gap-1.5 text-green-600 font-medium">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>安全</span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center gap-1.5 text-red-600 font-medium">
                              <AlertOctagon className="w-4 h-4" />
                              <span>需修复</span>
                            </div>
                          )}
                        </td>
                      </tr>

                      {/* Unauthorized Access */}
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">运行时越权</div>
                          <div className="text-xs text-gray-500 mt-1">检测权限提升漏洞</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-sm font-bold border",
                            !scanResult?.unauthorizedAccess 
                              ? "bg-green-50 text-green-700 border-green-200" 
                              : "bg-red-50 text-red-700 border-red-200"
                          )}>
                            {!scanResult?.unauthorizedAccess ? '无风险' : '存在风险'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {!scanResult?.unauthorizedAccess ? (
                            <div className="flex items-center justify-center gap-1.5 text-green-600 font-medium">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>安全</span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center gap-1.5 text-red-600 font-medium">
                              <Lock className="w-4 h-4" />
                              <span>需修复</span>
                            </div>
                          )}
                        </td>
                      </tr>

                      {/* Dependency Vulnerabilities */}
                      <tr className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 text-base">依赖包漏洞</div>
                          <div className="text-xs text-gray-500 mt-1">已知 CVE 漏洞扫描</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-sm font-bold border",
                            scanResult?.dependencyRisks === 0 
                              ? "bg-green-50 text-green-700 border-green-200" 
                              : "bg-orange-50 text-orange-700 border-orange-200"
                          )}>
                            {scanResult?.dependencyRisks === 0 ? '无漏洞' : `${scanResult?.dependencyRisks} 个风险`}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {scanResult?.dependencyRisks === 0 ? (
                            <div className="flex items-center justify-center gap-1.5 text-green-600 font-medium">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>安全</span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center gap-1.5 text-orange-600 font-medium">
                              <Package className="w-4 h-4" />
                              <span>需更新</span>
                            </div>
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SystemSecurityAssessment;
