import type {
  AgeGroup,
  BudgetRegionSummary,
  BudgetSummary,
  CaseStudy,
  DecisionSnapshot,
  DemographyPoint,
  Institution,
  InfrastructureType,
  NewsItem,
  Recommendation,
  RegionSnapshot,
  SimulationInput,
  SimulationResult,
} from "../types/api";
import { API_ENDPOINTS, HORIZON_LABELS, PERIOD_TO_YEAR, mapLoadStatus, round, type PeriodKey } from "./shared";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000/api").replace(/\/$/, "");

const transformRegion = (region: Record<string, unknown>): RegionSnapshot => {
  const schoolLoadPct = round(Number(region.school_load ?? 0) * 100);
  const kindergartenLoadPct = round(Number(region.preschool_load ?? 0) * 100);

  return {
    id: String(region.id),
    name: String(region.name),
    population: Number(region.population_total ?? 0),
    childPopulationTotal: Number(region.child_population_total ?? 0),
    growthRate: Number(region.growth_rate ?? 0),
    migrationBalance: round(Number(region.migration_rate ?? 0) * 1000),
    density: Number(region.density ?? 0),
    schoolChildren: Number(region.child_population_school ?? 0),
    kindergartenChildren: Number(region.child_population_preschool ?? 0),
    schoolCapacity: Number(region.school_capacity ?? 0),
    kindergartenCapacity: Number(region.preschool_capacity ?? 0),
    schoolLoadPct,
    kindergartenLoadPct,
    schoolOverloadPct: Number(region.school_overload ?? Math.max(0, schoolLoadPct - 100)),
    kindergartenOverloadPct: Number(region.preschool_overload ?? Math.max(0, kindergartenLoadPct - 100)),
    forecastSchoolLoadPct: schoolLoadPct + 10,
    forecastKindergartenLoadPct: kindergartenLoadPct + 10,
    issue: String(region.issue ?? ""),
    status: String(region.status ?? "normal") as RegionSnapshot["status"],
    center: region.center as [number, number],
    heat: Number(region.heat ?? 0.3),
  };
};

const transformInstitution = (item: Record<string, unknown>, type: InfrastructureType): Institution => {
  const students = Number(item.students ?? item.current_load ?? 0);
  const capacity = Number(item.capacity ?? 0);
  const loadPercent = Number(item.load_percent ?? (capacity ? round((students / capacity) * 100) : 0));

  return {
    id: String(item.id),
    name: String(item.name),
    type,
    regionId: String(item.region_id ?? ""),
    regionName: String(item.region_name ?? ""),
    district: String(item.district ?? item.region_name ?? ""),
    address: String(item.address ?? "Адрес уточняется"),
    status: mapLoadStatus(loadPercent),
    position: [Number(item.latitude ?? item.lat ?? 0), Number(item.longitude ?? item.lng ?? 0)],
    capacity,
    students,
    loadPercent,
    isEstimated: Boolean(item.is_estimated ?? true),
  };
};

const transformRecommendation = (item: Record<string, unknown>): Recommendation => ({
  id: String(item.id),
  regionId: String(item.region_id),
  regionName: String(item.region_name),
  type: String(item.object_type) as InfrastructureType,
  count: Number(item.required_count ?? 0),
  capacity: Number(item.required_capacity ?? 0),
  overloadPct: Number(item.overload_percent ?? 0),
  reasonText: String(item.reason_text ?? ""),
  reason: Array.isArray(item.reasons) ? (item.reasons as string[]) : [],
  priority: String(item.priority ?? "medium") as Recommendation["priority"],
  effectText: String(item.effect_text ?? ""),
  budgetSom: Number(item.estimated_cost ?? 0),
  location: [Number(item.latitude ?? 0), Number(item.longitude ?? 0)],
});

const transformBudget = (item: Record<string, unknown>): BudgetSummary => ({
  schoolUnitCostSom: Number((item.school_unit_costs as Record<string, number> | undefined)?.medium ?? 430_000_000),
  kindergartenUnitCostSom: Number((item.kindergarten_unit_costs as Record<string, number> | undefined)?.medium ?? 165_000_000),
  schoolProjects: Number(item.school_projects ?? 0),
  kindergartenProjects: Number(item.kindergarten_projects ?? 0),
  totalBudgetSom: Number(item.total_budget ?? 0),
  schoolBudgetSom: Number(item.school_budget ?? 0),
  kindergartenBudgetSom: Number(item.kindergarten_budget ?? 0),
  schoolBudgetShare: Number(item.school_budget_share ?? 0),
  kindergartenBudgetShare: Number(item.kindergarten_budget_share ?? 0),
  costPerOverloadPoint: Number(item.cost_per_overload_point ?? 0),
  protectedCapacity: Number(item.school_projects ?? 0) * 600 + Number(item.kindergarten_projects ?? 0) * 280,
  educationEnvelopeSom: 18_500_000_000,
});

const transformBudgetByRegion = (items: unknown): BudgetRegionSummary[] =>
  Array.isArray(items)
    ? items.map((item) => {
        const record = item as Record<string, unknown>;

        return {
          regionId: String(record.region_id ?? ""),
          regionName: String(record.region_name ?? ""),
          projects: Number(record.projects ?? 0),
          budgetSom: Number(record.budget ?? 0),
        };
      })
    : [];

const transformCaseStudies = (items: unknown): CaseStudy[] =>
  Array.isArray(items)
    ? items.map((item) => {
        const record = item as Record<string, unknown>;

        return {
          regionName: String(record.region_name ?? ""),
          currentOverloadPct: Number(record.current_overload ?? 0),
          forecastOverloadPct: Number(record.future_overload ?? 0),
          solution: String(record.solution ?? ""),
          afterImplementationPct: Number(record.after_overload ?? 0),
        };
      })
    : [];

const transformNews = (items: unknown): NewsItem[] =>
  Array.isArray(items)
    ? items.map((item) => {
        const record = item as Record<string, unknown>;

        return {
          id: Number(record.id ?? 0),
          title: String(record.title ?? ""),
          source: String(record.source ?? ""),
          publishedAt: String(record.published_at ?? ""),
          summary: String(record.summary ?? ""),
          url: String(record.url ?? ""),
          relation: String(record.relation ?? ""),
        };
      })
    : [];

const transformDemography = (items: unknown): DemographyPoint[] =>
  Array.isArray(items)
    ? items.map((item) => {
        const record = item as Record<string, unknown>;

        return {
          year: String(record.year ?? ""),
          birthRate: record.birth_rate ? Number(record.birth_rate) : undefined,
          births: Number(record.births ?? 0),
          migration: Number(record.migration ?? 0),
          population: Number(record.population ?? 0),
        };
      })
    : [];

const transformAgeGroups = (items: unknown): AgeGroup[] =>
  Array.isArray(items)
    ? items.map((item) => {
        const record = item as Record<string, unknown>;

        return {
          name: String(record.name ?? ""),
          value: Number(record.value ?? 0),
          fill: String(record.fill ?? "#94a3b8"),
          description: String(record.description ?? ""),
        };
      })
    : [];

const fetchJson = async <T>(url: string): Promise<T> => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
};

export const fetchDashboardSnapshot = async (year: DecisionSnapshot["year"]): Promise<DecisionSnapshot> => {
  const period = ({ 2025: "current", 2026: "1y", 2030: "5y", 2035: "10y" } as Record<string, PeriodKey>)[year];
  const [summary, schoolsPayload, kindergartensPayload] = await Promise.all([
    fetchJson<Record<string, unknown>>(`${API_BASE_URL}/dashboard/summary?period=${period}`),
    fetchJson<unknown>(`${API_BASE_URL}/infrastructure/schools?period=${period}`),
    fetchJson<unknown>(`${API_BASE_URL}/infrastructure/kindergartens?period=${period}`),
  ]);
  const schools = Array.isArray(schoolsPayload)
    ? schoolsPayload.map((item) => transformInstitution(item as Record<string, unknown>, "school"))
    : [];
  const kindergartens = Array.isArray(kindergartensPayload)
    ? kindergartensPayload.map((item) => transformInstitution(item as Record<string, unknown>, "kindergarten"))
    : [];
  const remotePeriod = String(summary.period ?? period) as PeriodKey;

  return {
    year: PERIOD_TO_YEAR[remotePeriod],
    period: remotePeriod,
    horizonLabel: String(summary.horizon_label ?? HORIZON_LABELS[PERIOD_TO_YEAR[remotePeriod]]),
    generatedAt: new Date().toISOString(),
    statement: String(summary.statement ?? ""),
    systemStatus: String(summary.system_status ?? ""),
    schoolChildrenTotal: Number(summary.school_children_total ?? 0),
    kindergartenChildrenTotal: Number(summary.preschool_children_total ?? 0),
    schoolCapacityTotal: Number(summary.school_capacity_total ?? 0),
    kindergartenCapacityTotal: Number(summary.preschool_capacity_total ?? 0),
    schoolLoadPct: Number(summary.school_load_pct ?? 0),
    kindergartenLoadPct: Number(summary.preschool_load_pct ?? 0),
    averageSchoolLoadPct: Number(summary.average_school_load_pct ?? 0),
    averageKindergartenLoadPct: Number(summary.average_preschool_load_pct ?? 0),
    expectedOverloadDeltaPct: Number(summary.expected_overload_delta_pct ?? 0),
    populationGrowthPct: Number(summary.population_growth_pct ?? 0),
    criticalRegionsCount: Number(summary.critical_regions_count ?? 0),
    regions: Array.isArray(summary.regions)
      ? summary.regions.map((item) => transformRegion(item as Record<string, unknown>))
      : [],
    schools,
    kindergartens,
    institutions: [...schools, ...kindergartens],
    recommendations: Array.isArray(summary.recommendations)
      ? summary.recommendations.map((item) => transformRecommendation(item as Record<string, unknown>))
      : [],
    demography: transformDemography(summary.birth_trends),
    ageGroups: transformAgeGroups(summary.age_groups),
    budget: transformBudget((summary.budget_summary ?? {}) as Record<string, unknown>),
    budgetByRegion: transformBudgetByRegion(summary.budget_by_region),
    caseStudies: transformCaseStudies(summary.case_studies),
    apiEndpoints: API_ENDPOINTS,
    news: transformNews(summary.news),
  };
};

export const postSimulation = async (period: PeriodKey, input: SimulationInput): Promise<SimulationResult> => {
  const response = await fetch(`${API_BASE_URL}/simulate?period=${period}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      region_id: input.regionId,
      object_type: input.type,
      added_capacity: input.addedCapacity,
      coordinates: input.location,
    }),
  });

  if (!response.ok) {
    throw new Error("Simulation failed");
  }

  const payload = (await response.json()) as Record<string, unknown>;
  const beforePct = Number(payload.before_load_pct ?? payload.before_pct ?? payload.before_overload ?? 0);
  const afterPct = Number(payload.after_load_pct ?? payload.after_pct ?? payload.after_overload ?? 0);
  const affectedRegions = Array.isArray(payload.neighbor_effects)
    ? [
        {
          regionId: String(payload.region_id ?? ""),
          regionName: String(payload.region_name ?? ""),
          beforePct,
          afterPct,
        },
        ...(payload.neighbor_effects as Record<string, unknown>[]).map((item) => ({
          regionId: String(item.region_id ?? ""),
          regionName: String(item.region_name ?? ""),
          beforePct: Number(item.before_load_pct ?? item.before_pct ?? item.before_overload ?? 0),
          afterPct: Number(item.after_load_pct ?? item.after_pct ?? item.after_overload ?? 0),
        })),
      ]
    : [];

  return {
    title: `Сценарий строительства для ${String(payload.region_name ?? "")}`,
    beforePct,
    afterPct,
    deltaPct: afterPct - beforePct,
    affectedRegions,
    explanation:
      input.type === "school"
        ? "Добавление мест снижает нагрузку в районе и частично разгружает соседние зоны."
        : "Новый детский сад сокращает дефицит мест и уменьшает давление на ближайшие кварталы.",
    recommendedBudgetSom: Number(payload.estimated_cost ?? 0),
    conclusion: String(payload.conclusion ?? ""),
  };
};
