import { Select } from "antd";
import { useDataContext } from "../../contexts/DataContext";
import type { PlanningYear } from "../../types/api";

const PERIODS: Array<{ id: string; label: string; year: PlanningYear }> = [
  { id: "current", label: "Сейчас", year: "2025" },
  { id: "plus1", label: "Через 1 год", year: "2026" },
  { id: "plus5", label: "Через 5 лет", year: "2030" },
  { id: "plus10", label: "Через 10 лет", year: "2035" },
];

const Header = () => {
  const { year, setYear, data, isLoading } = useDataContext();

  const indicatorTone =
    (data?.expectedOverloadDeltaPct ?? 0) >= 35
      ? "border-[#E53935]/20 bg-[#E53935]/10 text-[#E53935]"
      : (data?.expectedOverloadDeltaPct ?? 0) >= 15
        ? "border-[#FB8C00]/20 bg-[#FB8C00]/10 text-[#FB8C00]"
        : "border-[#43A047]/20 bg-[#43A047]/10 text-[#43A047]";

  return (
    <div className="sticky top-0 z-20 border-b border-white/60 bg-[#F5F6F8]/90 px-6 py-5 backdrop-blur xl:px-8">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E9E9E]">BalakAI</div>
          <div className="mt-1 text-[28px] font-semibold leading-tight text-[#0B1F3A]">
            Система решений по образовательной инфраструктуре
          </div>
        </div>

        <div className="flex flex-col gap-3 xl:items-end">
          <div className="flex flex-wrap gap-2">
            {PERIODS.map((period) => {
              const isActive = year === period.year;

              return (
                <button
                  key={period.id}
                  type="button"
                  onClick={() => setYear(period.year)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#0B1F3A] text-white shadow-[0_12px_24px_rgba(11,31,58,0.18)]"
                      : "bg-white text-[#0B1F3A] hover:bg-[#EDEFF2]"
                  }`}
                >
                  {period.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Select
              value={year}
              onChange={(value) => setYear(value as PlanningYear)}
              options={PERIODS.map((period) => ({ value: period.year, label: period.year }))}
              className="w-28"
            />

            <div className={`rounded-full border px-4 py-2 text-sm font-medium ${indicatorTone}`}>
              {isLoading || !data ? "Загрузка модели..." : `Ожидается перегруз +${data.expectedOverloadDeltaPct}%`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
