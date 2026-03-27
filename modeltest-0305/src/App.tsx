import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { DashboardLayout } from './layouts/DashboardLayout';
import ModelCapabilityManagement from './pages/ModelCapabilityManagement';
import ModelEvaluation from './pages/ModelEvaluation';
import SecurityEvaluation from './pages/SecurityEvaluation';
import ModelAppEvaluation from './pages/ModelAppEvaluation';
import DatasetManagement from './pages/DatasetManagement';
import SampleSyncManagement from './pages/SampleSyncManagement';
import AgentCapabilityEvaluation from './pages/AgentCapabilityEvaluation';
import OperationAnalysisReport from './pages/OperationAnalysisReport';
import EvaluationReport from './pages/EvaluationReport';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<DashboardLayout />}>
          <Route index element={<Navigate to="/model-capability" replace />} />
          <Route path="model-capability" element={<ModelCapabilityManagement />} />
          <Route path="model-evaluation" element={<ModelEvaluation />} />
          <Route path="security-evaluation" element={<SecurityEvaluation />} />
          <Route path="model-app-evaluation" element={<ModelAppEvaluation />} />
          <Route path="dataset-management" element={<DatasetManagement />} />
          <Route path="sample-sync" element={<SampleSyncManagement />} />
          <Route path="agent-capability-evaluation" element={<AgentCapabilityEvaluation />} />
          <Route path="operation-analysis-report" element={<OperationAnalysisReport />} />
          <Route path="evaluation-report" element={<EvaluationReport />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
