import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const Details = lazy(() => import("./pages/Details"));

const PageFallback = () => (
  <div className="flex min-h-[40vh] items-center justify-center rounded-[32px] border border-white/60 bg-white text-base font-medium text-[#5C6676] shadow-[0_18px_40px_rgba(11,31,58,0.08)]">
    Загрузка раздела...
  </div>
);

const App = () => (
  <Routes>
    <Route path="/" element={<MainLayout />}>
      <Route index element={<Navigate to="/dashboard" replace />} />
      <Route
        path="dashboard"
        element={
          <Suspense fallback={<PageFallback />}>
            <Dashboard />
          </Suspense>
        }
      />
      <Route
        path="details"
        element={
          <Suspense fallback={<PageFallback />}>
            <Details />
          </Suspense>
        }
      />
    </Route>
    <Route path="*" element={<div className="p-10 text-center text-lg">Страница не найдена</div>} />
  </Routes>
);

export default App;
