import './App.css';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AppLayout } from '@/components/layout/AppLayout';
import { DashboardPage } from '@/pages/DashboardPage';
import { DataSourcesPage } from '@/pages/DataSourcesPage';
import { PipelinesPage } from '@/pages/PipelinesPage';
import { PipelineDetailPage } from '@/pages/PipelineDetailPage';
import { DataQualityPage } from '@/pages/DataQualityPage';
import { DataModelsPage } from '@/pages/DataModelsPage';
import { DataLineagePage } from '@/pages/DataLineagePage';
import { SalesAnalyticsPage, CustomerAnalyticsPage, ProductAnalyticsPage } from '@/pages/AnalyticsPages';
import { AIInsightsPage } from '@/pages/AIInsightsPage';
import { ActivityPage, SettingsPage } from '@/pages/SystemPages';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/data-sources" element={<DataSourcesPage />} />
          <Route path="/pipelines" element={<PipelinesPage />} />
          <Route path="/pipelines/:id" element={<PipelineDetailPage />} />
          <Route path="/data-quality" element={<DataQualityPage />} />
          <Route path="/data-models" element={<DataModelsPage />} />
          <Route path="/data-lineage" element={<DataLineagePage />} />
          <Route path="/analytics/sales" element={<SalesAnalyticsPage />} />
          <Route path="/analytics/customers" element={<CustomerAnalyticsPage />} />
          <Route path="/analytics/products" element={<ProductAnalyticsPage />} />
          <Route path="/ai-insights" element={<AIInsightsPage />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <Toaster position="bottom-right" richColors />
    </BrowserRouter>
  );
}

export default App;
