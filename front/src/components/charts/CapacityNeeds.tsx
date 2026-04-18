import { useDataContext } from "../../contexts/DataContext";

const CapacityNeeds = () => {
  const { data } = useDataContext();

  if (!data) {
    return null;
  }

  const metrics = [
    {
      title: "Школы",
      capacity: data.schoolCapacityTotal,
      load: data.schoolLoadPct,
      deficit: Math.max(data.schoolChildrenTotal - data.schoolCapacityTotal, 0),
      note: "Ключевой показатель для оценки перегруза по школьному контуру.",
    },
    {
      title: "Детсады",
      capacity: data.kindergartenCapacityTotal,
      load: data.kindergartenLoadPct,
      deficit: Math.max(data.kindergartenChildrenTotal - data.kindergartenCapacityTotal, 0),
      note: "Самый чувствительный сегмент для быстрорастущих жилых массивов.",
    },
  ];

  return (
    <section className="rounded-[30px] border border-white/60 bg-white p-6 shadow-[0_18px_40px_rgba(11,31,58,0.08)]">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E9E9E]">Емкость системы</div>
        <h2 className="mt-3 text-[26px] font-semibold leading-tight text-[#0B1F3A]">Текущая вместимость и дефицит мест</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#5C6676]">
          Здесь видно, где система уже не успевает за спросом и сколько мест не хватает прямо сейчас.
        </p>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        {metrics.map((metric) => {
          const tone =
            metric.load >= 130 ? "#E53935" : metric.load >= 110 ? "#FB8C00" : "#43A047";

          return (
            <div key={metric.title} className="rounded-[26px] bg-[#F5F6F8] p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm text-[#9E9E9E]">{metric.title}</div>
                  <div className="mt-2 text-[30px] font-semibold text-[#0B1F3A]">{metric.load}%</div>
                </div>
                <span className="rounded-full px-3 py-1 text-sm font-semibold" style={{ backgroundColor: `${tone}14`, color: tone }}>
                  {metric.load >= 130 ? "Критично" : metric.load >= 110 ? "Риск" : "Норма"}
                </span>
              </div>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white">
                <div className="h-full rounded-full" style={{ width: `${Math.min(metric.load, 100)}%`, backgroundColor: tone }} />
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-[18px] bg-white px-4 py-4">
                  <div className="text-sm text-[#9E9E9E]">Вместимость</div>
                  <div className="mt-2 text-xl font-semibold text-[#0B1F3A]">{metric.capacity.toLocaleString("ru-RU")}</div>
                </div>
                <div className="rounded-[18px] bg-white px-4 py-4">
                  <div className="text-sm text-[#9E9E9E]">Дефицит мест</div>
                  <div className="mt-2 text-xl font-semibold text-[#0B1F3A]">{metric.deficit.toLocaleString("ru-RU")}</div>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-[#5C6676]">{metric.note}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default CapacityNeeds;
