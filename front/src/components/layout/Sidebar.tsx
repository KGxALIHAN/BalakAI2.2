import { Layout } from "antd";
import { useLocation, useNavigate } from "react-router-dom";

const { Sider } = Layout;

const NAV_ITEMS = [
  { key: "dashboard", label: "Дашборд решений", hint: "Где проблема и что делать" },
  { key: "details", label: "Карта и симуляция", hint: "Проверка эффекта до и после" },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const selectedKey = location.pathname.replace("/", "") || "dashboard";

  return (
    <Sider
      width={320}
      className="!min-h-screen !border-r !border-white/10 !bg-[#0B1F3A]"
      style={{ background: "#0B1F3A" }}
    >
      <div className="flex h-full flex-col px-6 py-7 text-white">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.34em] text-white/45">BalakAI</div>
          <div className="mt-4 text-3xl font-semibold leading-tight">Панель мэрии и Минобразования</div>
          <p className="mt-4 text-sm leading-6 text-white/68">
            Не просто аналитика, а система поддержки решений: где строить, сколько строить и почему именно там.
          </p>
        </div>

        <div className="mt-10 space-y-3">
          {NAV_ITEMS.map((item) => {
            const isActive = item.key === selectedKey;

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => navigate(`/${item.key}`)}
                className={`w-full rounded-[24px] border px-4 py-4 text-left transition ${
                  isActive
                    ? "border-white/0 bg-white text-[#0B1F3A] shadow-[0_16px_30px_rgba(0,0,0,0.18)]"
                    : "border-white/12 bg-white/5 text-white hover:bg-white/10"
                }`}
              >
                <div className="text-base font-semibold">{item.label}</div>
                <div className={`mt-1 text-sm ${isActive ? "text-[#4A5770]" : "text-white/58"}`}>{item.hint}</div>
              </button>
            );
          })}
        </div>

        <div className="mt-auto rounded-[28px] border border-white/10 bg-white/6 p-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/45">Партнерство</div>
          <p className="mt-3 text-sm leading-6 text-white/76">Сделано при поддержке Yucode.</p>
        </div>
      </div>
    </Sider>
  );
};

export default Sidebar;
