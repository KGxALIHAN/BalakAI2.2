import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useDataContext } from "../../contexts/DataContext";

const ChildrenAgeChart = () => {
  const { data } = useDataContext();

  if (!data) {
    return null;
  }

  const chartData = data.regions.map((region) => ({
    name: region.name.replace(" район", ""),
    school: region.schoolChildren,
    kindergarten: region.kindergartenChildren,
  }));

  return (
    <section className="rounded-[30px] border border-white/60 bg-white p-6 shadow-[0_18px_40px_rgba(11,31,58,0.08)]">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E9E9E]">Демография</div>
          <h2 className="mt-3 text-[26px] font-semibold leading-tight text-[#0B1F3A]">Где формируется будущий спрос на школы и детсады</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#5C6676]">
            График показывает количество детей по районам. Чем выше столбцы, тем сильнее давление на инфраструктуру в
            ближайшие годы.
          </p>
        </div>

        <div className="rounded-[24px] bg-[#0B1F3A] px-5 py-4 text-white">
          <div className="text-sm text-white/54">Всего детей</div>
          <div className="mt-2 text-[30px] font-semibold">
            {(data.schoolChildrenTotal + data.kindergartenChildrenTotal).toLocaleString("ru-RU")}
          </div>
        </div>
      </div>

      <div className="mt-6 h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barGap={10}>
            <CartesianGrid stroke="#E8EBF0" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} />
            <Tooltip formatter={(value: number) => value.toLocaleString("ru-RU")} />
            <Bar dataKey="school" name="Школьный возраст" radius={[12, 12, 0, 0]} fill="#0B1F3A" />
            <Bar dataKey="kindergarten" name="Дошкольный возраст" radius={[12, 12, 0, 0]} fill="#FB8C00" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {data.ageGroups.map((group) => (
          <div key={group.name} className="rounded-full border border-[#E9ECF2] bg-[#F5F6F8] px-3 py-2 text-xs font-medium text-[#5C6676]">
            <span className="font-semibold text-[#0B1F3A]">{group.name}</span> • {group.value.toLocaleString("ru-RU")}
          </div>
        ))}
      </div>
    </section>
  );
};

export default ChildrenAgeChart;
