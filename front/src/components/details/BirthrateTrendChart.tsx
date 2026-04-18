import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useDataContext } from "../../contexts/DataContext";

const BirthrateTrendChart = () => {
  const { data } = useDataContext();

  if (!data) {
    return null;
  }

  return (
    <section className="rounded-[30px] border border-white/60 bg-white p-6 shadow-[0_18px_40px_rgba(11,31,58,0.08)]">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E9E9E]">Демографический модуль</div>
          <h2 className="mt-3 text-[26px] font-semibold leading-tight text-[#0B1F3A]">Рождаемость, миграция и рост населения</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-[#5C6676]">
            Демография объясняет, почему нагрузка будет расти даже там, где сегодня ситуация выглядит управляемой.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { label: "Население", color: "#0B1F3A" },
            { label: "Рождаемость", color: "#FB8C00" },
            { label: "Миграция", color: "#43A047" },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-2 rounded-full bg-[#F5F6F8] px-3 py-2 text-xs font-medium text-[#5C6676]">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              {item.label}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.demography}>
            <defs>
              <linearGradient id="populationFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0B1F3A" stopOpacity={0.26} />
                <stop offset="95%" stopColor="#0B1F3A" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="birthFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FB8C00" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#FB8C00" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#E8EBF0" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="year" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} />
            <Tooltip formatter={(value: number) => value.toLocaleString("ru-RU")} />
            <Area type="monotone" dataKey="population" stroke="#0B1F3A" strokeWidth={2.2} fill="url(#populationFill)" />
            <Area type="monotone" dataKey="births" stroke="#FB8C00" strokeWidth={2.2} fill="url(#birthFill)" />
            <Area type="monotone" dataKey="migration" stroke="#43A047" strokeWidth={2.2} fillOpacity={0} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};

export default BirthrateTrendChart;
