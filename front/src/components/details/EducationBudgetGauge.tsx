import { useDataContext } from "../../contexts/DataContext";

const EducationBudgetGauge = () => {
  const { data } = useDataContext();

  if (!data) {
    return null;
  }

  const budgetShare = Math.round((data.budget.totalBudgetSom / data.budget.educationEnvelopeSom) * 100);

  return (
    <section className="rounded-[30px] border border-white/60 bg-white p-6 shadow-[0_18px_40px_rgba(11,31,58,0.08)]">
      <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E9E9E]">Бюджет</div>
      <h2 className="mt-3 text-[26px] font-semibold leading-tight text-[#0B1F3A]">Сколько стоит закрыть проблему</h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-[#5C6676]">
        Блок превращает рекомендации в управленческий разговор о стоимости, приоритетах и покрытии дефицита.
      </p>

      <div className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="rounded-[28px] bg-[#0B1F3A] p-6 text-white">
          <div className="text-sm text-white/54">Нужно для решения</div>
          <div className="mt-3 text-[34px] font-semibold">
            {(data.budget.totalBudgetSom / 1_000_000_000).toFixed(1)} млрд сом
          </div>
          <div className="mt-3 text-sm leading-6 text-white/72">
            {data.budget.schoolProjects} школ, {data.budget.kindergartenProjects} садиков и защита{" "}
            {data.budget.protectedCapacity.toLocaleString("ru-RU")} мест.
          </div>

          <div className="mt-6 rounded-[22px] bg-white/8 px-4 py-4">
            <div className="text-sm text-white/54">Доля от бюджетного контура</div>
            <div className="mt-2 text-[28px] font-semibold">{budgetShare}%</div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/12">
              <div className="h-full rounded-full bg-white" style={{ width: `${Math.min(budgetShare, 100)}%` }} />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[24px] bg-[#F5F6F8] p-5">
            <div className="text-sm text-[#9E9E9E]">Стоимость одного проекта</div>
            <div className="mt-4 space-y-3">
              <div className="rounded-[18px] bg-white px-4 py-4">
                <div className="text-sm text-[#9E9E9E]">Школа</div>
                <div className="mt-2 text-xl font-semibold text-[#0B1F3A]">
                  {(data.budget.schoolUnitCostSom / 1_000_000).toFixed(0)} млн сом
                </div>
              </div>
              <div className="rounded-[18px] bg-white px-4 py-4">
                <div className="text-sm text-[#9E9E9E]">Детсад</div>
                <div className="mt-2 text-xl font-semibold text-[#0B1F3A]">
                  {(data.budget.kindergartenUnitCostSom / 1_000_000).toFixed(0)} млн сом
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[24px] bg-[#F5F6F8] p-5">
            <div className="text-sm text-[#9E9E9E]">Экономика решения</div>
            <div className="mt-4 space-y-3">
              <div className="rounded-[18px] bg-white px-4 py-4">
                <div className="text-sm text-[#9E9E9E]">На школы</div>
                <div className="mt-2 text-xl font-semibold text-[#0B1F3A]">{data.budget.schoolBudgetShare}%</div>
              </div>
              <div className="rounded-[18px] bg-white px-4 py-4">
                <div className="text-sm text-[#9E9E9E]">На детсады</div>
                <div className="mt-2 text-xl font-semibold text-[#0B1F3A]">{data.budget.kindergartenBudgetShare}%</div>
              </div>
              <div className="rounded-[18px] bg-white px-4 py-4">
                <div className="text-sm text-[#9E9E9E]">Снижение перегруза на 1%</div>
                <div className="mt-2 text-xl font-semibold text-[#0B1F3A]">
                  {(data.budget.costPerOverloadPoint / 1_000_000).toFixed(1)} млн сом
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EducationBudgetGauge;
