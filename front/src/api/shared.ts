import type { ApiEndpoint, InstitutionStatus, PlanningYear } from "../types/api";

export type PeriodKey = "current" | "1y" | "5y" | "10y";

export const PERIOD_TO_YEAR: Record<PeriodKey, PlanningYear> = {
  current: "2025",
  "1y": "2026",
  "5y": "2030",
  "10y": "2035",
};

export const HORIZON_LABELS: Record<PlanningYear, string> = {
  "2025": "Сейчас",
  "2026": "Через 1 год",
  "2030": "Через 5 лет",
  "2035": "Через 10 лет",
};

export const API_ENDPOINTS: ApiEndpoint[] = [
  { method: "GET", path: "/api/dashboard/summary", description: "Ключевые метрики, статус системы и рекомендации." },
  { method: "GET", path: "/api/demography/regions", description: "Население, дети и темпы роста по районам." },
  { method: "GET", path: "/api/forecast", description: "Прогноз нагрузки по выбранному горизонту." },
  { method: "GET", path: "/api/recommendations", description: "Список решений по объектам и приоритетам." },
  { method: "GET", path: "/api/map/objects", description: "Школы и детские сады для слоя учреждений на карте." },
  { method: "POST", path: "/api/simulate", description: "Пересчет нагрузки после добавления нового объекта." },
];

export const round = (value: number) => Math.round(value);

export const mapLoadStatus = (loadPercent: number): InstitutionStatus => {
  if (loadPercent >= 150) {
    return "critical";
  }

  if (loadPercent >= 100) {
    return "warning";
  }

  return "normal";
};
