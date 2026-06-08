import '@/lib/sentry';
import { lazy, Suspense } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { ActionsProvider } from '@/context/ActionsContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ErrorBusProvider } from '@/components/ErrorBus';
import { Layout } from '@/components/Layout';
import DashboardOverview from '@/pages/DashboardOverview';
import { WorkflowPlaceholders } from '@/components/WorkflowPlaceholders';
import AdminPage from '@/pages/AdminPage';
import VerfuegbarkeitPage from '@/pages/VerfuegbarkeitPage';
import FirmenbuchungPage from '@/pages/FirmenbuchungPage';
import BgmAnfragePage from '@/pages/BgmAnfragePage';
import MitarbeiterbuchungPage from '@/pages/MitarbeiterbuchungPage';
import AdminUebersichtPage from '@/pages/AdminUebersichtPage';
import PublicFormVerfuegbarkeit from '@/pages/public/PublicForm_Verfuegbarkeit';
import PublicFormFirmenbuchung from '@/pages/public/PublicForm_Firmenbuchung';
import PublicFormBgmAnfrage from '@/pages/public/PublicForm_BgmAnfrage';
import PublicFormMitarbeiterbuchung from '@/pages/public/PublicForm_Mitarbeiterbuchung';
import PublicFormAdminUebersicht from '@/pages/public/PublicForm_AdminUebersicht';
// <public:imports>
// </public:imports>
// <custom:imports>
// </custom:imports>

export default function App() {
  return (
    <ErrorBoundary>
      <ErrorBusProvider>
        <HashRouter>
          <ActionsProvider>
            <Routes>
              <Route path="public/6a26bab99437fa5a1ecc381a" element={<PublicFormVerfuegbarkeit />} />
              <Route path="public/6a26bac22cd5b0d6074d48a1" element={<PublicFormFirmenbuchung />} />
              <Route path="public/6a26bac9f2b9e804ebca5b70" element={<PublicFormBgmAnfrage />} />
              <Route path="public/6a26bacc6254dd2ba53cffd1" element={<PublicFormMitarbeiterbuchung />} />
              <Route path="public/6a26bacf77cd0481b64e465c" element={<PublicFormAdminUebersicht />} />
              {/* <public:routes> */}
              {/* </public:routes> */}
              <Route element={<Layout />}>
                <Route index element={<><div className="mb-8"><WorkflowPlaceholders /></div><DashboardOverview /></>} />
                <Route path="verfuegbarkeit" element={<VerfuegbarkeitPage />} />
                <Route path="firmenbuchung" element={<FirmenbuchungPage />} />
                <Route path="bgm-anfrage" element={<BgmAnfragePage />} />
                <Route path="mitarbeiterbuchung" element={<MitarbeiterbuchungPage />} />
                <Route path="admin-uebersicht" element={<AdminUebersichtPage />} />
                <Route path="admin" element={<AdminPage />} />
                {/* <custom:routes> */}
                {/* </custom:routes> */}
              </Route>
            </Routes>
          </ActionsProvider>
        </HashRouter>
      </ErrorBusProvider>
    </ErrorBoundary>
  );
}
