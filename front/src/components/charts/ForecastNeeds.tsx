import { Button } from "antd";
import { useNavigate } from "react-router-dom";
import { useDataContext } from "../../contexts/DataContext";
import type { RecommendationPriority } from "../../types/api";

const PRIORITY_META: Record<
  RecommendationPriority,
  { label: string; badgeClass: string; accentClass: string }
> = {
  high: {
    label: "Критично",
    badgeClass: "bg-[#E53935]/10 text-[#E53935]",
    accentClass: "border-[#E53935]/14",
  },
  medium: {
    label: "Риск",
    badgeClass: "bg-[#FB8C00]/12 text-[#FB8C00]",
    accentClass: "border-[#FB8C00]/16",
  },
  low: {
    label: "Низкий приоритет",
    badgeClass: "bg-[#43A047]/10 text-[#43A047]",
    accentClass: "border-[#43A047]/16",
  },
};

const ForecastNeeds = () => {
  const { data } = useDataContext();
  const navigate = useNavigate();

  if (!data) {
    return null;
  }

  const recommendations = [...data.recommendations].sort((left, right) => right.overloadPct - left.overloadPct).slice(0, 4);

  return (
    <section className="rounded-[30px] border border-white/60 bg-white p-6 shadow-[0_18px_40px_rgba(11,31,58,0.08)]">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E9E9E]">AI-рекомендации</div>
          <h2 className="mt-3 text-[26px] font-semibold leading-tight text-[#0B1F3A]">Что строить и почему именно здесь</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-[#5C6676]">
            Карточки ниже выглядят как решение, а не как отчет: район, уровень перегруза, предлагаемый объект,
            необходимая вместимость и причина выбора видны сразу.
          </p>
        </div>

        <Button
          type="primary"
          size="large"
          onClick={() => navigate("/details")}
          className="!h-12 !rounded-full !border-0 !bg-[#0B1F3A] !px-6 !font-semibold"
        >
          Открыть карту решений
        </Button>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        {recommendations.map((item) => {
          const priority = PRIORITY_META[item.priority];

          return (
            <article
              key={item.id}
              className={`rounded-[28px] border bg-white p-6 shadow-[0_18px_40px_rgba(11,31,58,0.05)] transition hover:-translate-y-1 ${priority.accentClass}`}
            >
              <div className="flex items-start justify-between gap-4">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${priority.badgeClass}`}>
                  {priority.label}
                </span>
                <div className="text-sm font-medium text-[#9E9E9E]">{item.type === "school" ? "Школы" : "Детсады"}</div>
              </div>

              <h3 className="mt-5 text-[24px] font-semibold leading-tight text-[#0B1F3A]">{item.regionName}</h3>
              <div className="mt-2 text-[28px] font-semibold text-[#0B1F3A]">Перегруз: {item.overloadPct}%</div>

              <div className="mt-5 rounded-[22px] bg-[#F5F6F8] px-4 py-4">
                <div className="text-sm font-semibold text-[#0B1F3A]">Решение</div>
                <div className="mt-2 text-lg font-semibold text-[#0B1F3A]">
                  {item.count} {item.type === "school" ? "школ" : "садиков"}
                </div>
                <div className="mt-1 text-sm text-[#5C6676]">Суммарная вместимость: {item.capacity.toLocaleString("ru-RU")}</div>
              </div>

              <div className="mt-4">
                <div className="text-sm font-semibold text-[#0B1F3A]">Причина</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {item.reason.map((reason) => (
                    <span key={reason} className="rounded-full bg-[#0B1F3A]/6 px-3 py-1 text-xs font-medium text-[#5C6676]">
                      {reason}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-sm leading-6 text-[#5C6676]">{item.reasonText}</p>
              </div>

              <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <div className="text-sm font-semibold text-[#0B1F3A]">Ожидаемый эффект</div>
                  <div className="mt-1 text-sm leading-6 text-[#5C6676]">{item.effectText}</div>
                  <div className="mt-2 text-sm font-semibold text-[#0B1F3A]">
                    Бюджет: {(item.budgetSom / 1_000_000_000).toFixed(2)} млрд сом
                  </div>
                </div>

                <Button
                  type="primary"
                  size="large"
                  onClick={() => navigate("/details", { state: { focusRecommendationId: item.id } })}
                  className="!h-11 !rounded-full !border-0 !bg-[#0B1F3A] !px-5 !font-semibold"
                >
                  Показать на карте
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default ForecastNeeds;
