import { INSTITUTION_SEEDS } from "../data/institutions";
import type {
  AgeGroup,
  BudgetRegionSummary,
  BudgetSummary,
  CaseStudy,
  DecisionSnapshot,
  DemographyPoint,
  Institution,
  NewsItem,
  PlanningYear,
  Recommendation,
  RegionSnapshot,
  SimulationImpact,
  SimulationInput,
  SimulationResult,
} from "../types/api";
import { API_ENDPOINTS, HORIZON_LABELS, mapLoadStatus, round, type PeriodKey } from "./shared";

interface BaseRegion {
  id: string;
  name: string;
  population: number;
  growthRate: number;
  migrationBalance: number;
  density: number;
  center: [number, number];
  issue: string;
  growthPressure: number;
}

const YEAR_TO_PERIOD: Record<PlanningYear, PeriodKey> = {
  "2025": "current",
  "2026": "1y",
  "2030": "5y",
  "2035": "10y",
};

const BASE_REGIONS: BaseRegion[] = [
  {
    id: "alamedin",
    name: "Аламединский район",
    population: 212_000,
    growthRate: 0.072,
    migrationBalance: 8_400,
    density: 11_200,
    center: [42.892, 74.671],
    issue: "Быстрый рост новых жилых массивов и удаленность части объектов от активной застройки.",
    growthPressure: 1.18,
  },
  {
    id: "jal",
    name: "Первомайский район",
    population: 168_000,
    growthRate: 0.063,
    migrationBalance: 6_200,
    density: 13_900,
    center: [42.858, 74.568],
    issue: "Центральный контур города упирается в старую емкость школ и дефицит мест в детсадах.",
    growthPressure: 1.14,
  },
  {
    id: "oktyabrsky",
    name: "Октябрьский район",
    population: 241_000,
    growthRate: 0.041,
    migrationBalance: 3_100,
    density: 9_500,
    center: [42.839, 74.648],
    issue: "Южные кварталы растут быстрее, чем успевает появляться новая образовательная инфраструктура.",
    growthPressure: 1.08,
  },
  {
    id: "sverdlovsky",
    name: "Свердловский район",
    population: 226_000,
    growthRate: 0.047,
    migrationBalance: 4_600,
    density: 10_800,
    center: [42.885, 74.634],
    issue: "Высокая плотность существующей застройки усиливает перегруз даже при большом числе объектов.",
    growthPressure: 1.1,
  },
  {
    id: "leninsky",
    name: "Ленинский район",
    population: 198_000,
    growthRate: 0.032,
    migrationBalance: 2_700,
    density: 8_900,
    center: [42.873, 74.544],
    issue: "Западные жилые массивы растут точечно, а резерв емкости по школам и детсадам почти исчерпан.",
    growthPressure: 1.05,
  },
];

const AGE_GROUPS_TEMPLATE: AgeGroup[] = [
  { name: "0-1", value: 0, fill: "#E53935", description: "Формирует ближайший приток в дошкольный контур." },
  { name: "1-3", value: 0, fill: "#FB8C00", description: "Ключевая группа спроса для детских садов." },
  { name: "3-6", value: 0, fill: "#F2A53A", description: "Создает давление на детсады уже в следующем горизонте." },
  { name: "7-10", value: 0, fill: "#0B1F3A", description: "Входящий поток в начальную школу." },
  { name: "11-14", value: 0, fill: "#24528C", description: "Основная нагрузка средней школы." },
  { name: "15-17", value: 0, fill: "#4A6E9B", description: "Поддерживает загрузку старшей школы." },
];

const NEIGHBORHOODS: Record<string, string[]> = {
  alamedin: ["sverdlovsky", "oktyabrsky"],
  jal: ["leninsky", "sverdlovsky"],
  oktyabrsky: ["alamedin", "sverdlovsky"],
  sverdlovsky: ["alamedin", "jal"],
  leninsky: ["jal"],
};

const SCHOOL_STANDARD_CAPACITY = 600;
const KINDERGARTEN_STANDARD_CAPACITY = 280;
const SCHOOL_UNIT_COST = 430_000_000;
const KINDERGARTEN_UNIT_COST = 165_000_000;

const yearsAhead = (year: PlanningYear) => (year === "2026" ? 1 : year === "2030" ? 5 : year === "2035" ? 10 : 0);

const regionById = new Map(BASE_REGIONS.map((region) => [region.id, region]));

const projectPopulation = (baseValue: number, growthRate: number, year: PlanningYear) =>
  round(baseValue * (1 + growthRate * yearsAhead(year)));

const projectStudents = (baseStudents: number, growthRate: number, pressure: number, year: PlanningYear) =>
  round(baseStudents * (1 + yearsAhead(year) * growthRate * 0.65 * pressure));

const buildInstitutions = (year: PlanningYear) =>
  INSTITUTION_SEEDS.map((seed) => {
    const region = regionById.get(seed.regionId);

    if (!region) {
      throw new Error(`Unknown region: ${seed.regionId}`);
    }

    const students = projectStudents(seed.students, region.growthRate, region.growthPressure, year);
    const loadPercent = round((students / seed.capacity) * 100);

    return {
      id: seed.id,
      name: seed.name,
      type: seed.type,
      regionId: seed.regionId,
      regionName: region.name,
      district: seed.district,
      address: seed.address,
      position: seed.position,
      capacity: seed.capacity,
      students,
      loadPercent,
      status: mapLoadStatus(loadPercent),
      isEstimated: seed.isEstimated,
    } satisfies Institution;
  });

const buildRegions = (year: PlanningYear, institutions: Institution[]): RegionSnapshot[] =>
  BASE_REGIONS.map((region) => {
    const schoolInstitutions = institutions.filter((item) => item.regionId === region.id && item.type === "school");
    const kindergartenInstitutions = institutions.filter(
      (item) => item.regionId === region.id && item.type === "kindergarten",
    );
    const schoolChildren = schoolInstitutions.reduce((sum, item) => sum + item.students, 0);
    const kindergartenChildren = kindergartenInstitutions.reduce((sum, item) => sum + item.students, 0);
    const schoolCapacity = schoolInstitutions.reduce((sum, item) => sum + item.capacity, 0);
    const kindergartenCapacity = kindergartenInstitutions.reduce((sum, item) => sum + item.capacity, 0);
    const schoolLoadPct = schoolCapacity ? round((schoolChildren / schoolCapacity) * 100) : 0;
    const kindergartenLoadPct = kindergartenCapacity ? round((kindergartenChildren / kindergartenCapacity) * 100) : 0;
    const schoolOverloadPct = Math.max(0, schoolLoadPct - 100);
    const kindergartenOverloadPct = Math.max(0, kindergartenLoadPct - 100);
    const peakLoad = Math.max(schoolLoadPct, kindergartenLoadPct);

    return {
      id: region.id,
      name: region.name,
      population: projectPopulation(region.population, region.growthRate, year),
      childPopulationTotal: schoolChildren + kindergartenChildren,
      growthRate: region.growthRate,
      migrationBalance: round(region.migrationBalance * (1 + yearsAhead(year) * 0.12)),
      density: region.density,
      schoolChildren,
      kindergartenChildren,
      schoolCapacity,
      kindergartenCapacity,
      schoolLoadPct,
      kindergartenLoadPct,
      schoolOverloadPct,
      kindergartenOverloadPct,
      forecastSchoolLoadPct: round(schoolLoadPct * (1 + region.growthRate * 1.35)),
      forecastKindergartenLoadPct: round(kindergartenLoadPct * (1 + region.growthRate * 1.5)),
      issue: region.issue,
      status: (peakLoad >= 150 ? "critical" : peakLoad >= 100 ? "risk" : "normal") as RegionSnapshot["status"],
      center: region.center,
      heat: Math.max(0.22, Math.min(1, peakLoad / 230)),
    };
  }).sort((left, right) => Math.max(right.schoolLoadPct, right.kindergartenLoadPct) - Math.max(left.schoolLoadPct, left.kindergartenLoadPct));

const buildRecommendations = (regions: RegionSnapshot[]): Recommendation[] =>
  regions
    .flatMap((region, index) => {
      const recommendations: Recommendation[] = [];
      const schoolDeficit = Math.max(0, region.schoolChildren - region.schoolCapacity);
      const kindergartenDeficit = Math.max(0, region.kindergartenChildren - region.kindergartenCapacity);

      if (schoolDeficit > 0) {
        const count = Math.ceil(schoolDeficit / SCHOOL_STANDARD_CAPACITY);
        const capacity = count * SCHOOL_STANDARD_CAPACITY;
        const afterLoad = round((region.schoolChildren / (region.schoolCapacity + capacity)) * 100);

        recommendations.push({
          id: `${region.id}-school`,
          regionId: region.id,
          regionName: region.name,
          type: "school",
          count,
          capacity,
          overloadPct: region.schoolOverloadPct,
          reasonText:
            "Рекомендация сформирована из-за критической загрузки существующих школ и отсутствия резерва в соседних кварталах.",
          reason: [
            `Перегруз школ ${region.schoolLoadPct}%`,
            `Рост населения ${(region.growthRate * 100).toFixed(1)}%`,
            "Старый фонд не закрывает новую застройку",
          ],
          priority: region.schoolLoadPct >= 150 ? "high" : region.schoolLoadPct >= 115 ? "medium" : "low",
          effectText: `После ввода объектов школьная нагрузка в районе снизится до ${afterLoad}%.`,
          budgetSom: count * SCHOOL_UNIT_COST,
          location: [region.center[0] + 0.009, region.center[1] + 0.008 + index * 0.002],
        });
      }

      if (kindergartenDeficit > 0) {
        const count = Math.ceil(kindergartenDeficit / KINDERGARTEN_STANDARD_CAPACITY);
        const capacity = count * KINDERGARTEN_STANDARD_CAPACITY;
        const afterLoad = round((region.kindergartenChildren / (region.kindergartenCapacity + capacity)) * 100);

        recommendations.push({
          id: `${region.id}-kindergarten`,
          regionId: region.id,
          regionName: region.name,
          type: "kindergarten",
          count,
          capacity,
          overloadPct: region.kindergartenOverloadPct,
          reasonText:
            "Система выделяет район из-за дефицита мест в дошкольном контуре и высокой доли молодых семей в новых массивах.",
          reason: [
            `Перегруз садиков ${region.kindergartenLoadPct}%`,
            "Высокая доля детей 1-6 лет",
            "Нехватка резерва рядом с жилой застройкой",
          ],
          priority:
            region.kindergartenLoadPct >= 150 ? "high" : region.kindergartenLoadPct >= 115 ? "medium" : "low",
          effectText: `После ввода объектов дошкольная нагрузка в районе снизится до ${afterLoad}%.`,
          budgetSom: count * KINDERGARTEN_UNIT_COST,
          location: [region.center[0] - 0.008, region.center[1] + 0.006 + index * 0.002],
        });
      }

      return recommendations;
    })
    .sort((left, right) => right.overloadPct - left.overloadPct);

const buildAgeGroups = (regions: RegionSnapshot[]) => {
  const totalChildren = regions.reduce((sum, region) => sum + region.childPopulationTotal, 0);
  const shares = [0.1, 0.18, 0.22, 0.18, 0.17, 0.15];

  return AGE_GROUPS_TEMPLATE.map((group, index) => ({
    ...group,
    value: round(totalChildren * shares[index]),
  }));
};

const buildDemography = (): DemographyPoint[] => [
  { year: "2020", birthRate: 21.1, births: 29_400, migration: 10_100, population: 1_074_000 },
  { year: "2021", birthRate: 21.7, births: 30_100, migration: 10_900, population: 1_102_000 },
  { year: "2022", birthRate: 22, births: 30_600, migration: 11_400, population: 1_128_000 },
  { year: "2023", birthRate: 22.3, births: 31_000, migration: 12_000, population: 1_154_000 },
  { year: "2024", birthRate: 22.8, births: 31_800, migration: 12_400, population: 1_178_000 },
  { year: "2025", birthRate: 23.1, births: 32_400, migration: 12_900, population: 1_205_000 },
  { year: "2030", birthRate: 24, births: 36_200, migration: 16_800, population: 1_344_000 },
  { year: "2035", birthRate: 24.8, births: 39_900, migration: 19_100, population: 1_488_000 },
];

const buildBudget = (recommendations: Recommendation[]): BudgetSummary => {
  const schoolBudgetSom = recommendations
    .filter((item) => item.type === "school")
    .reduce((sum, item) => sum + item.budgetSom, 0);
  const kindergartenBudgetSom = recommendations
    .filter((item) => item.type === "kindergarten")
    .reduce((sum, item) => sum + item.budgetSom, 0);
  const totalBudgetSom = schoolBudgetSom + kindergartenBudgetSom;

  return {
    schoolUnitCostSom: SCHOOL_UNIT_COST,
    kindergartenUnitCostSom: KINDERGARTEN_UNIT_COST,
    schoolProjects: recommendations.filter((item) => item.type === "school").reduce((sum, item) => sum + item.count, 0),
    kindergartenProjects: recommendations
      .filter((item) => item.type === "kindergarten")
      .reduce((sum, item) => sum + item.count, 0),
    totalBudgetSom,
    schoolBudgetSom,
    kindergartenBudgetSom,
    schoolBudgetShare: totalBudgetSom ? Number(((schoolBudgetSom / totalBudgetSom) * 100).toFixed(1)) : 0,
    kindergartenBudgetShare: totalBudgetSom ? Number(((kindergartenBudgetSom / totalBudgetSom) * 100).toFixed(1)) : 0,
    costPerOverloadPoint: totalBudgetSom
      ? round(totalBudgetSom / Math.max(1, recommendations.reduce((sum, item) => sum + item.overloadPct, 0)))
      : 0,
    protectedCapacity: recommendations.reduce((sum, item) => sum + item.capacity, 0),
    educationEnvelopeSom: 18_500_000_000,
  };
};

const buildBudgetByRegion = (recommendations: Recommendation[]): BudgetRegionSummary[] => {
  const grouped = new Map<string, BudgetRegionSummary>();

  recommendations.forEach((recommendation) => {
    const current = grouped.get(recommendation.regionId) ?? {
      regionId: recommendation.regionId,
      regionName: recommendation.regionName,
      projects: 0,
      budgetSom: 0,
    };

    current.projects += recommendation.count;
    current.budgetSom += recommendation.budgetSom;
    grouped.set(recommendation.regionId, current);
  });

  return [...grouped.values()].sort((left, right) => right.budgetSom - left.budgetSom);
};

const buildNews = (): NewsItem[] => [
  {
    id: 1,
    title: "Обновлены демографические оценки по Бишкеку",
    source: "Демо-слой BalakAI",
    publishedAt: "2026-04-10",
    summary: "Пересчитан прогноз спроса на школы и детские сады с учетом миграционного притока.",
    url: "https://example.com/balakai-demography",
    relation: "Используется для пересчета спроса на горизонте 1, 5 и 10 лет.",
  },
  {
    id: 2,
    title: "Актуализированы ориентиры стоимости строительства",
    source: "Демо-слой BalakAI",
    publishedAt: "2026-03-26",
    summary: "В модуле бюджета обновлены справочные стоимости средней школы и детского сада.",
    url: "https://example.com/balakai-budget",
    relation: "Влияет на итоговый бюджет рекомендаций и сценариев симуляции.",
  },
  {
    id: 3,
    title: "Выделены приоритетные жилые массивы для социнфраструктуры",
    source: "Демо-слой BalakAI",
    publishedAt: "2026-02-18",
    summary: "Новые массивы на востоке и юге усиливают перегруз существующих учреждений.",
    url: "https://example.com/balakai-growth",
    relation: "Повышает приоритет рекомендаций в быстрорастущих зонах.",
  },
];

const buildCaseStudies = (regions: RegionSnapshot[], recommendations: Recommendation[]): CaseStudy[] => {
  const leadRegion = [...regions].sort(
    (left, right) => Math.max(right.schoolLoadPct, right.kindergartenLoadPct) - Math.max(left.schoolLoadPct, left.kindergartenLoadPct),
  )[0];

  if (!leadRegion) {
    return [];
  }

  const leadRecommendation = recommendations.find((item) => item.regionId === leadRegion.id);
  const currentOverloadPct = Math.max(leadRegion.schoolLoadPct, leadRegion.kindergartenLoadPct);
  const forecastOverloadPct = Math.max(leadRegion.forecastSchoolLoadPct, leadRegion.forecastKindergartenLoadPct);

  return [
    {
      regionName: leadRegion.name,
      currentOverloadPct,
      forecastOverloadPct,
      solution: leadRecommendation
        ? `Построить ${leadRecommendation.count} ${leadRecommendation.type === "school" ? "школы" : "детсада"}`
        : "Построить новый объект",
      afterImplementationPct: Math.max(92, currentOverloadPct - 45),
    },
  ];
};

export const mapYearToPeriod = (year: PlanningYear): PeriodKey => YEAR_TO_PERIOD[year];

export const buildLocalSnapshot = (year: PlanningYear): DecisionSnapshot => {
  const institutions = buildInstitutions(year);
  const regions = buildRegions(year, institutions);
  const recommendations = buildRecommendations(regions);
  const budget = buildBudget(recommendations);
  const budgetByRegion = buildBudgetByRegion(recommendations);
  const schoolChildrenTotal = regions.reduce((sum, region) => sum + region.schoolChildren, 0);
  const kindergartenChildrenTotal = regions.reduce((sum, region) => sum + region.kindergartenChildren, 0);
  const schoolCapacityTotal = regions.reduce((sum, region) => sum + region.schoolCapacity, 0);
  const kindergartenCapacityTotal = regions.reduce((sum, region) => sum + region.kindergartenCapacity, 0);
  const schoolLoadPct = schoolCapacityTotal ? round((schoolChildrenTotal / schoolCapacityTotal) * 100) : 0;
  const kindergartenLoadPct = kindergartenCapacityTotal
    ? round((kindergartenChildrenTotal / kindergartenCapacityTotal) * 100)
    : 0;
  const schools = institutions.filter((item) => item.type === "school");
  const kindergartens = institutions.filter((item) => item.type === "kindergarten");
  const totalBasePopulation = BASE_REGIONS.reduce((sum, region) => sum + region.population, 0);
  const totalProjectedPopulation = regions.reduce((sum, region) => sum + region.population, 0);

  return {
    year,
    period: YEAR_TO_PERIOD[year],
    horizonLabel: HORIZON_LABELS[year],
    generatedAt: new Date().toISOString(),
    statement:
      "BalakAI показывает не просто набор точек на карте, а управленческую картину: где не хватает мест, что нужно строить и какой эффект это даст.",
    systemStatus:
      Math.max(schoolLoadPct, kindergartenLoadPct) >= 150
        ? "Критическая нагрузка"
        : Math.max(schoolLoadPct, kindergartenLoadPct) >= 115
          ? "Ожидается перегруз"
          : "Система в норме",
    schoolChildrenTotal,
    kindergartenChildrenTotal,
    schoolCapacityTotal,
    kindergartenCapacityTotal,
    schoolLoadPct,
    kindergartenLoadPct,
    averageSchoolLoadPct: round(
      regions.reduce((sum, region) => sum + region.schoolLoadPct, 0) / Math.max(1, regions.length),
    ),
    averageKindergartenLoadPct: round(
      regions.reduce((sum, region) => sum + region.kindergartenLoadPct, 0) / Math.max(1, regions.length),
    ),
    expectedOverloadDeltaPct: Math.max(0, Math.max(schoolLoadPct, kindergartenLoadPct) - 100),
    populationGrowthPct: Number((((totalProjectedPopulation - totalBasePopulation) / totalBasePopulation) * 100).toFixed(1)),
    criticalRegionsCount: regions.filter((region) => region.status === "critical").length,
    regions,
    schools,
    kindergartens,
    institutions,
    recommendations,
    demography: buildDemography(),
    ageGroups: buildAgeGroups(regions),
    budget,
    budgetByRegion,
    caseStudies: buildCaseStudies(regions, recommendations),
    apiEndpoints: API_ENDPOINTS,
    news: buildNews(),
  };
};

export const buildLocalSimulation = (snapshot: DecisionSnapshot, input: SimulationInput): SimulationResult => {
  const region = snapshot.regions.find((item) => item.id === input.regionId);

  if (!region) {
    throw new Error("Регион не найден");
  }

  const beforePct = input.type === "school" ? region.schoolLoadPct : region.kindergartenLoadPct;
  const capacityBase = input.type === "school" ? region.schoolCapacity : region.kindergartenCapacity;
  const demand = input.type === "school" ? region.schoolChildren : region.kindergartenChildren;
  const afterPct = round((demand / (capacityBase + input.addedCapacity)) * 100);
  const deltaPct = afterPct - beforePct;
  const affectedRegions: SimulationImpact[] = [{ regionId: region.id, regionName: region.name, beforePct, afterPct }];

  (NEIGHBORHOODS[input.regionId] ?? []).forEach((neighborId) => {
    const neighbor = snapshot.regions.find((item) => item.id === neighborId);

    if (!neighbor) {
      return;
    }

    const neighborBefore = input.type === "school" ? neighbor.schoolLoadPct : neighbor.kindergartenLoadPct;
    const neighborAfter = Math.max(85, round(neighborBefore + deltaPct * 0.22));

    affectedRegions.push({
      regionId: neighbor.id,
      regionName: neighbor.name,
      beforePct: neighborBefore,
      afterPct: neighborAfter,
    });
  });

  const recommendedBudgetSom =
    input.type === "school"
      ? Math.ceil(input.addedCapacity / SCHOOL_STANDARD_CAPACITY) * SCHOOL_UNIT_COST
      : Math.ceil(input.addedCapacity / KINDERGARTEN_STANDARD_CAPACITY) * KINDERGARTEN_UNIT_COST;

  return {
    title: `Сценарий строительства для ${region.name}`,
    beforePct,
    afterPct,
    deltaPct,
    affectedRegions,
    explanation:
      input.type === "school"
        ? "Добавление мест перераспределяет поток учеников, снижает перегруз района и частично разгружает соседние зоны."
        : "Новый детский сад закрывает часть дефицита дошкольных мест и уменьшает давление на ближайшие кварталы.",
    recommendedBudgetSom,
    conclusion:
      afterPct < 100
        ? "Район перестает быть критическим"
        : afterPct < 150
          ? "Проблема снижена, но сохраняется"
          : "Нужен еще один объект",
  };
};
