import { Button } from "antd";
import { useNavigate } from "react-router-dom";
import CapacityNeeds from "../components/charts/CapacityNeeds";
import ChildrenAgeChart from "../components/charts/ChildrenAgeChart";
import ForecastNeeds from "../components/charts/ForecastNeeds";
import Map from "../components/charts/Map";
import { useDataContext } from "../contexts/DataContext";
import type { RegionSnapshot } from "../types/api";

const formatBudget = (value: number) => `${(value / 1_000_000_000).toFixed(1)} млрд сом`;

const formatProjects = (schoolProjects: number, kindergartenProjects: number) =>
  `${schoolProjects} школ и ${kindergartenProjects} садиков`;

const getRegionPeakLoad = (region: RegionSnapshot) => Math.max(region.schoolLoadPct, region.kindergartenLoadPct);

const DashboardPage = () => {
  const { data, baselineData, futureData, isLoading } = useDataContext();
  const navigate = useNavigate();

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <div className="h-[260px] animate-pulse rounded-[32px] bg-white" />
        <div className="grid gap-4 xl:grid-cols-3">
          <div className="h-40 animate-pulse rounded-[28px] bg-white" />
          <div className="h-40 animate-pulse rounded-[28px] bg-white" />
          <div className="h-40 animate-pulse rounded-[28px] bg-white" />
        </div>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_360px]">
          <div className="h-[420px] animate-pulse rounded-[28px] bg-white" />
          <div className="h-[420px] animate-pulse rounded-[28px] bg-white" />
        </div>
      </div>
    );
  }

  const topCriticalRegions = [...data.regions]
    .sort((left, right) => getRegionPeakLoad(right) - getRegionPeakLoad(left))
    .slice(0, 3);

  const leadRecommendation = [...data.recommendations].sort((left, right) => right.overloadPct - left.overloadPct)[0];
  const caseStory = data.caseStudies[0];
  const totalProjects = data.budget.schoolProjects + data.budget.kindergartenProjects;
  const schoolDelta = futureData && baselineData ? futureData.schoolLoadPct - baselineData.schoolLoadPct : 0;
  const kindergartenDelta =
    futureData && baselineData ? futureData.kindergartenLoadPct - baselineData.kindergartenLoadPct : 0;

  const importantMetrics = [
    {
      title: "Главный перегруз",
      value: `${Math.max(data.schoolLoadPct, data.kindergartenLoadPct)}%`,
      note: `Школы ${data.schoolLoadPct}% • садики ${data.kindergartenLoadPct}%`,
      tone: "border-[#E53935]/14 bg-white",
    },
    {
      title: "Бюджет решения",
      value: formatBudget(data.budget.totalBudgetSom),
      note: `Стоимость покрытия ${totalProjects} проектов`,
      tone: "border-[#0B1F3A]/10 bg-white",
    },
    {
      title: "Рекомендуемые проекты",
      value: totalProjects.toLocaleString("ru-RU"),
      note: formatProjects(data.budget.schoolProjects, data.budget.kindergartenProjects),
      tone: "border-[#FB8C00]/18 bg-white",
    },
  ];

  const supportMetrics = [
    { title: "Дети школьного возраста", value: data.schoolChildrenTotal.toLocaleString("ru-RU") },
    { title: "Дети дошкольного возраста", value: data.kindergartenChildrenTotal.toLocaleString("ru-RU") },
    { title: "Средняя загрузка школ", value: `${data.averageSchoolLoadPct}%` },
    { title: "Средняя загрузка садиков", value: `${data.averageKindergartenLoadPct}%` },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-[36px] bg-[#0B1F3A] p-8 text-white shadow-[0_24px_60px_rgba(11,31,58,0.18)] xl:p-10">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_360px]">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/44">Решения за 10 секунд</div>
            <h1 className="mt-4 text-[34px] font-semibold leading-tight xl:text-[38px]">
              BalakAI показывает, где строить школы и садики до того, как район станет критическим.
            </h1>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                { label: "Перегруз школ", value: `${data.schoolLoadPct}%` },
                { label: "Перегруз садиков", value: `${data.kindergartenLoadPct}%` },
                { label: "Рост населения", value: `+${data.populationGrowthPct}%` },
              ].map((metric) => (
                <div key={metric.label} className="rounded-[24px] border border-white/10 bg-white/7 px-5 py-4">
                  <div className="text-sm text-white/58">{metric.label}</div>
                  <div className="mt-2 text-[30px] font-semibold">{metric.value}</div>
                </div>
              ))}
            </div>

            <Button
              type="primary"
              size="large"
              onClick={() => navigate("/details")}
              className="!mt-8 !h-12 !rounded-full !border-0 !bg-white !px-6 !font-semibold !text-[#0B1F3A] hover:!bg-white/90"
            >
              Показать решения
            </Button>
          </div>

          <div className="rounded-[30px] border border-white/10 bg-white/8 p-6">
            <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/44">Ключевой вывод</div>
            <div className="mt-4 text-[30px] font-semibold leading-tight">Ожидается перегруз +{data.expectedOverloadDeltaPct}%</div>
            <p className="mt-4 text-sm leading-6 text-white/68">
              {leadRecommendation
                ? `${leadRecommendation.regionName} требует первоочередного решения: ${leadRecommendation.type === "school" ? "новые школы" : "новые детсады"} и понятный бюджет уже видны в модели.`
                : "Система уже выделила районы, где дефицит мест превращается в управленческий риск."}
            </p>

            <div className="mt-6 space-y-3">
              <div className="rounded-[22px] bg-white/8 px-4 py-3">
                <div className="text-xs uppercase tracking-[0.22em] text-white/42">Статус системы</div>
                <div className="mt-1 text-lg font-semibold">{data.systemStatus}</div>
              </div>
              <div className="rounded-[22px] bg-white/8 px-4 py-3">
                <div className="text-xs uppercase tracking-[0.22em] text-white/42">Критичные районы</div>
                <div className="mt-1 text-lg font-semibold">{data.criticalRegionsCount}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E9E9E]">Ключевые метрики</div>
        <div className="grid gap-4 xl:grid-cols-3">
          {importantMetrics.map((metric) => (
            <div
              key={metric.title}
              className={`rounded-[30px] border p-6 shadow-[0_18px_40px_rgba(11,31,58,0.08)] transition hover:-translate-y-1 ${metric.tone}`}
            >
              <div className="text-sm text-[#9E9E9E]">{metric.title}</div>
              <div className="mt-3 text-[32px] font-semibold leading-none text-[#0B1F3A]">{metric.value}</div>
              <div className="mt-3 text-sm leading-6 text-[#5C6676]">{metric.note}</div>
            </div>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {supportMetrics.map((metric) => (
            <div
              key={metric.title}
              className="rounded-[24px] border border-white/70 bg-white px-5 py-5 shadow-[0_18px_40px_rgba(11,31,58,0.05)] transition hover:-translate-y-1"
            >
              <div className="text-sm text-[#9E9E9E]">{metric.title}</div>
              <div className="mt-2 text-[28px] font-semibold leading-none text-[#0B1F3A]">{metric.value}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_360px]">
        <ForecastNeeds />

        <div className="space-y-6">
          <div className="rounded-[30px] border border-white/60 bg-white p-6 shadow-[0_18px_40px_rgba(11,31,58,0.08)]">
            <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E9E9E]">Топ-3 района</div>
            <h2 className="mt-3 text-[24px] font-semibold leading-tight text-[#0B1F3A]">Где перегруз уже критичен</h2>

            <div className="mt-5 space-y-4">
              {topCriticalRegions.map((region, index) => (
                <div key={region.id} className="rounded-[22px] bg-[#F5F6F8] px-4 py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm text-[#9E9E9E]">#{index + 1}</div>
                      <div className="mt-1 text-lg font-semibold text-[#0B1F3A]">{region.name}</div>
                    </div>
                    <div className="rounded-full bg-[#E53935]/10 px-3 py-1 text-sm font-semibold text-[#E53935]">
                      {getRegionPeakLoad(region)}%
                    </div>
                  </div>
                  <div className="mt-3 text-sm leading-6 text-[#5C6676]">{region.issue}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[30px] border border-white/60 bg-white p-6 shadow-[0_18px_40px_rgba(11,31,58,0.08)]">
            <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E9E9E]">Сейчас vs через 5 лет</div>
            <h2 className="mt-3 text-[24px] font-semibold leading-tight text-[#0B1F3A]">Как меняется давление на систему</h2>

            <div className="mt-5 grid gap-4">
              <div className="rounded-[22px] bg-[#F5F6F8] px-4 py-4">
                <div className="text-sm text-[#9E9E9E]">Школы</div>
                <div className="mt-2 flex items-end justify-between gap-4">
                  <div className="text-[28px] font-semibold text-[#0B1F3A]">
                    {baselineData?.schoolLoadPct ?? data.schoolLoadPct}% → {futureData?.schoolLoadPct ?? data.schoolLoadPct}%
                  </div>
                  <div className="rounded-full bg-[#E53935]/10 px-3 py-1 text-sm font-semibold text-[#E53935]">
                    +{schoolDelta}%
                  </div>
                </div>
              </div>

              <div className="rounded-[22px] bg-[#F5F6F8] px-4 py-4">
                <div className="text-sm text-[#9E9E9E]">Детсады</div>
                <div className="mt-2 flex items-end justify-between gap-4">
                  <div className="text-[28px] font-semibold text-[#0B1F3A]">
                    {baselineData?.kindergartenLoadPct ?? data.kindergartenLoadPct}% →{" "}
                    {futureData?.kindergartenLoadPct ?? data.kindergartenLoadPct}%
                  </div>
                  <div className="rounded-full bg-[#FB8C00]/12 px-3 py-1 text-sm font-semibold text-[#FB8C00]">
                    +{kindergartenDelta}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <ChildrenAgeChart />
        <CapacityNeeds />
      </section>

      <Map />

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="rounded-[30px] border border-white/60 bg-white p-6 shadow-[0_18px_40px_rgba(11,31,58,0.08)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E9E9E]">Как работает система</div>
          <h2 className="mt-3 text-[24px] font-semibold leading-tight text-[#0B1F3A]">Модель объясняет не только проблему, но и решение</h2>

          <div className="mt-6 grid gap-4">
            {[
              "Система объединяет демографию, текущую вместимость объектов и территориальную доступность школ и садиков.",
              "Потом сравнивает текущий спрос с горизонтом 1, 5 и 10 лет и отмечает районы, где резерв заканчивается быстрее всего.",
              "На выходе формируется решение: тип объекта, необходимая вместимость, приоритет и ориентировочная стоимость.",
            ].map((step, index) => (
              <div key={step} className="rounded-[22px] bg-[#F5F6F8] px-4 py-4">
                <div className="text-sm font-semibold text-[#0B1F3A]">Шаг {index + 1}</div>
                <div className="mt-2 text-sm leading-6 text-[#5C6676]">{step}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[30px] border border-white/60 bg-[#0B1F3A] p-6 text-white shadow-[0_24px_60px_rgba(11,31,58,0.16)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/44">Кейс для жюри</div>
          <h2 className="mt-3 text-[24px] font-semibold leading-tight">
            {caseStory ? caseStory.regionName : leadRecommendation?.regionName ?? "Критичный район"}
          </h2>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-[22px] bg-white/8 px-4 py-4">
              <div className="text-sm text-white/52">Было</div>
              <div className="mt-2 text-[28px] font-semibold">
                {caseStory ? caseStory.currentOverloadPct : leadRecommendation?.overloadPct ?? 0}%
              </div>
            </div>
            <div className="rounded-[22px] bg-white/8 px-4 py-4">
              <div className="text-sm text-white/52">Станет</div>
              <div className="mt-2 text-[28px] font-semibold">
                {caseStory ? caseStory.forecastOverloadPct : futureData?.expectedOverloadDeltaPct ?? data.expectedOverloadDeltaPct}%
              </div>
            </div>
            <div className="rounded-[22px] bg-white/8 px-4 py-4">
              <div className="text-sm text-white/52">Решение</div>
              <div className="mt-2 text-lg font-semibold">
                {caseStory ? caseStory.solution : leadRecommendation ? `${leadRecommendation.count} новых объектов` : "Новый проект"}
              </div>
            </div>
            <div className="rounded-[22px] bg-[#43A047]/18 px-4 py-4">
              <div className="text-sm text-white/64">После</div>
              <div className="mt-2 text-[28px] font-semibold">
                {caseStory ? caseStory.afterImplementationPct : Math.max((leadRecommendation?.overloadPct ?? 100) - 35, 90)}%
              </div>
            </div>
          </div>

          <p className="mt-5 max-w-xl text-sm leading-6 text-white/72">
            Этот сценарий показывает защитный сюжет целиком: проблема уже есть, через несколько лет она усиливается, а
            после запуска проекта район возвращается в управляемую зону.
          </p>

          <Button
            type="primary"
            size="large"
            onClick={() => navigate("/details", { state: { focusRecommendationId: leadRecommendation?.id } })}
            className="!mt-6 !h-12 !rounded-full !border-0 !bg-white !px-6 !font-semibold !text-[#0B1F3A] hover:!bg-white/90"
          >
            Проверить эффект строительства
          </Button>
        </div>
      </section>
    </div>
  );
};

export default DashboardPage;
