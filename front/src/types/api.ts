export type PlanningYear = "2025" | "2026" | "2030" | "2035";

export type InfrastructureType = "school" | "kindergarten";

export type InstitutionStatus = "normal" | "warning" | "critical";

export type RegionStatus = "normal" | "risk" | "critical";

export type RecommendationPriority = "high" | "medium" | "low";

export interface RegionSnapshot {
  id: string;
  name: string;
  population: number;
  childPopulationTotal: number;
  growthRate: number;
  migrationBalance: number;
  density: number;
  schoolChildren: number;
  kindergartenChildren: number;
  schoolCapacity: number;
  kindergartenCapacity: number;
  schoolLoadPct: number;
  kindergartenLoadPct: number;
  schoolOverloadPct: number;
  kindergartenOverloadPct: number;
  forecastSchoolLoadPct: number;
  forecastKindergartenLoadPct: number;
  issue: string;
  status: RegionStatus;
  center: [number, number];
  heat: number;
}

export interface Institution {
  id: string;
  name: string;
  type: InfrastructureType;
  regionId: string;
  regionName: string;
  district: string;
  address: string;
  position: [number, number];
  capacity: number;
  students: number;
  loadPercent: number;
  status: InstitutionStatus;
  isEstimated: boolean;
}

export interface Recommendation {
  id: string;
  regionId: string;
  regionName: string;
  type: InfrastructureType;
  count: number;
  capacity: number;
  overloadPct: number;
  reasonText: string;
  reason: string[];
  priority: RecommendationPriority;
  effectText: string;
  budgetSom: number;
  location: [number, number];
}

export interface DemographyPoint {
  year: string;
  birthRate?: number;
  births: number;
  migration: number;
  population: number;
}

export interface AgeGroup {
  name: string;
  value: number;
  fill: string;
  description: string;
}

export interface BudgetSummary {
  schoolUnitCostSom: number;
  kindergartenUnitCostSom: number;
  schoolProjects: number;
  kindergartenProjects: number;
  totalBudgetSom: number;
  schoolBudgetSom: number;
  kindergartenBudgetSom: number;
  schoolBudgetShare: number;
  kindergartenBudgetShare: number;
  costPerOverloadPoint: number;
  protectedCapacity: number;
  educationEnvelopeSom: number;
}

export interface BudgetRegionSummary {
  regionId: string;
  regionName: string;
  projects: number;
  budgetSom: number;
}

export interface CaseStudy {
  regionName: string;
  currentOverloadPct: number;
  forecastOverloadPct: number;
  solution: string;
  afterImplementationPct: number;
}

export interface NewsItem {
  id: number;
  title: string;
  source: string;
  publishedAt: string;
  summary: string;
  url: string;
  relation: string;
}

export interface ApiEndpoint {
  method: "GET" | "POST";
  path: string;
  description: string;
}

export interface DecisionSnapshot {
  year: PlanningYear;
  period: "current" | "1y" | "5y" | "10y";
  horizonLabel: string;
  generatedAt: string;
  statement: string;
  systemStatus: string;
  schoolChildrenTotal: number;
  kindergartenChildrenTotal: number;
  schoolCapacityTotal: number;
  kindergartenCapacityTotal: number;
  schoolLoadPct: number;
  kindergartenLoadPct: number;
  averageSchoolLoadPct: number;
  averageKindergartenLoadPct: number;
  expectedOverloadDeltaPct: number;
  populationGrowthPct: number;
  criticalRegionsCount: number;
  regions: RegionSnapshot[];
  schools: Institution[];
  kindergartens: Institution[];
  institutions: Institution[];
  recommendations: Recommendation[];
  demography: DemographyPoint[];
  ageGroups: AgeGroup[];
  budget: BudgetSummary;
  budgetByRegion: BudgetRegionSummary[];
  caseStudies: CaseStudy[];
  apiEndpoints: ApiEndpoint[];
  news: NewsItem[];
}

export interface SimulationInput {
  regionId: string;
  type: InfrastructureType;
  addedCapacity: number;
  location?: [number, number];
}

export interface SimulationImpact {
  regionId: string;
  regionName: string;
  beforePct: number;
  afterPct: number;
}

export interface SimulationResult {
  title: string;
  beforePct: number;
  afterPct: number;
  deltaPct: number;
  affectedRegions: SimulationImpact[];
  explanation: string;
  recommendedBudgetSom: number;
  conclusion: string;
}
