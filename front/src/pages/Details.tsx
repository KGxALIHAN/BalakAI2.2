import BirthrateTrendChart from "../components/details/BirthrateTrendChart";
import DetailsMapWidget from "../components/details/DetailsMapWidget";
import EducationBudgetGauge from "../components/details/EducationBudgetGauge";
import NewsWidget from "../components/details/NewsWidget";
import { useDataContext } from "../contexts/DataContext";

const Details = () => {
  const { data, isLoading } = useDataContext();

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <div className="h-48 animate-pulse rounded-[32px] bg-white" />
        <div className="grid gap-4 xl:grid-cols-3">
          <div className="h-32 animate-pulse rounded-[24px] bg-white" />
          <div className="h-32 animate-pulse rounded-[24px] bg-white" />
          <div className="h-32 animate-pulse rounded-[24px] bg-white" />
        </div>
        <div className="h-[620px] animate-pulse rounded-[32px] bg-white" />
        <div className="grid gap-6 xl:grid-cols-2">
          <div className="h-80 animate-pulse rounded-[32px] bg-white" />
          <div className="h-80 animate-pulse rounded-[32px] bg-white" />
        </div>
      </div>
    );
  }

  const estimatedInstitutions = data.institutions.filter((item) => item.isEstimated).length;
  const mappedInstitutions = data.institutions.filter((item) => item.position[0] !== 0 && item.position[1] !== 0).length;

  return (
    <div className="space-y-8">
      <section className="rounded-[32px] border border-white/60 bg-white p-8 shadow-[0_18px_40px_rgba(11,31,58,0.08)]">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_320px]">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E9E9E]">Карта и симуляция</div>
            <h1 className="mt-3 text-[34px] font-semibold leading-tight text-[#0B1F3A]">
              Покажи район, запусти сценарий и докажи эффект решения на карте.
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-[#5C6676]">
              Экран собран под защиту: сначала проблема, затем рекомендуемая точка строительства, после этого
              симуляция "что если" и финансовый результат.
            </p>
          </div>

          <div className="rounded-[28px] bg-[#0B1F3A] p-6 text-white">
            <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/44">Ключевой сигнал</div>
            <div className="mt-3 text-[28px] font-semibold">Ожидается перегруз +{data.expectedOverloadDeltaPct}%</div>
            <p className="mt-3 text-sm leading-6 text-white/68">
              Самый сильный сценарий для показа жюри: перегруженный район, понятная точка строительства и заметное
              снижение нагрузки после пересчета.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-[24px] border border-white/60 bg-white p-5 shadow-[0_18px_40px_rgba(11,31,58,0.06)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9E9E9E]">Объекты на карте</div>
          <div className="mt-3 text-[30px] font-semibold text-[#0B1F3A]">{mappedInstitutions}</div>
          <div className="mt-2 text-sm leading-6 text-[#5C6676]">
            {data.schools.length} школ и {data.kindergartens.length} детсадов с координатами в демо-слое.
          </div>
        </div>

        <div className="rounded-[24px] border border-white/60 bg-white p-5 shadow-[0_18px_40px_rgba(11,31,58,0.06)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9E9E9E]">Качество данных</div>
          <div className="mt-3 text-[30px] font-semibold text-[#0B1F3A]">{estimatedInstitutions}</div>
          <div className="mt-2 text-sm leading-6 text-[#5C6676]">
            Параметры являются оценочными. Координаты показываем как реальный каркас, нагрузку и вместимость как
            модель для защиты.
          </div>
        </div>

        <div className="rounded-[24px] bg-[#F5F6F8] p-5 shadow-[0_18px_40px_rgba(11,31,58,0.04)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9E9E9E]">Контур модели</div>
          <div className="mt-3 text-lg font-semibold text-[#0B1F3A]">Демография • емкость • география</div>
          <div className="mt-2 text-sm leading-6 text-[#5C6676]">
            BalakAI сопоставляет рост детей, текущую загрузку учреждений и пространственный разрыв между спросом и
            существующей сетью.
          </div>
        </div>
      </section>

      <DetailsMapWidget />
      <BirthrateTrendChart />

      <div className="grid gap-6 xl:grid-cols-2">
        <EducationBudgetGauge />
        <NewsWidget />
      </div>
    </div>
  );
};

export default Details;
