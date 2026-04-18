import { useDataContext } from "../../contexts/DataContext";

const NewsWidget = () => {
  const { data } = useDataContext();

  if (!data) {
    return null;
  }

  const story = data.caseStudies[0];

  return (
    <section className="rounded-[30px] border border-white/60 bg-white p-6 shadow-[0_18px_40px_rgba(11,31,58,0.08)]">
      <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E9E9E]">Контекст и кейс</div>
      <h2 className="mt-3 text-[26px] font-semibold leading-tight text-[#0B1F3A]">Что показать жюри и на что опирается модель</h2>

      {story && (
        <div className="mt-6 rounded-[28px] bg-[#0B1F3A] p-6 text-white">
          <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/44">Кейс для защиты</div>
          <div className="mt-3 text-[26px] font-semibold">{story.regionName}</div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-[18px] bg-white/8 px-4 py-4">
              <div className="text-sm text-white/52">Было</div>
              <div className="mt-2 text-[28px] font-semibold">{story.currentOverloadPct}%</div>
            </div>
            <div className="rounded-[18px] bg-white/8 px-4 py-4">
              <div className="text-sm text-white/52">Станет</div>
              <div className="mt-2 text-[28px] font-semibold">{story.forecastOverloadPct}%</div>
            </div>
            <div className="rounded-[18px] bg-white/8 px-4 py-4">
              <div className="text-sm text-white/52">Решение</div>
              <div className="mt-2 text-lg font-semibold">{story.solution}</div>
            </div>
            <div className="rounded-[18px] bg-[#43A047]/18 px-4 py-4">
              <div className="text-sm text-white/58">После</div>
              <div className="mt-2 text-[28px] font-semibold">{story.afterImplementationPct}%</div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-3">
        {data.news.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="block rounded-[24px] border border-[#E9ECF2] bg-[#F5F6F8] p-4 transition hover:-translate-y-0.5 hover:border-[#D7DCE4]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-base font-semibold text-[#0B1F3A]">{item.title}</div>
                <div className="mt-1 text-xs uppercase tracking-[0.18em] text-[#9E9E9E]">
                  {item.source} • {item.publishedAt}
                </div>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#0B1F3A]">DATA</span>
            </div>
            <div className="mt-3 text-sm leading-6 text-[#5C6676]">{item.summary}</div>
            <div className="mt-2 text-sm font-medium text-[#FB8C00]">{item.relation}</div>
          </a>
        ))}
      </div>
    </section>
  );
};

export default NewsWidget;
