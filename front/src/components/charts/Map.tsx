import { Button } from "antd";
import { Circle, CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import { useNavigate } from "react-router-dom";
import { useDataContext } from "../../contexts/DataContext";
import type { InstitutionStatus, RegionStatus } from "../../types/api";

const center: [number, number] = [42.8746, 74.6122];

const REGION_COLORS: Record<RegionStatus, string> = {
  critical: "#E53935",
  risk: "#FB8C00",
  normal: "#43A047",
};

const INSTITUTION_COLORS: Record<InstitutionStatus, string> = {
  normal: "#43A047",
  warning: "#FB8C00",
  critical: "#E53935",
};

const MapWidget = () => {
  const { data } = useDataContext();
  const navigate = useNavigate();

  if (!data) {
    return null;
  }

  return (
    <section className="rounded-[30px] border border-white/60 bg-white p-6 shadow-[0_18px_40px_rgba(11,31,58,0.08)]">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E9E9E]">Карта решений</div>
          <h2 className="mt-3 text-[26px] font-semibold leading-tight text-[#0B1F3A]">
            Где учреждения перегружены и куда система рекомендует добавить мощность
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-[#5C6676]">
            Слой учреждений показывает, что дефицит определяется не числом точек, а перегрузкой и реальной вместимостью
            школ и садиков.
          </p>
        </div>

        <Button
          size="large"
          onClick={() => navigate("/details")}
          className="!h-12 !rounded-full !border-[#0B1F3A]/10 !px-6 !font-semibold !text-[#0B1F3A]"
        >
          Открыть карту учреждений
        </Button>
      </div>

      <div className="mt-5 h-[460px] overflow-hidden rounded-[30px] border border-[#E9ECF2]">
        <MapContainer center={center} zoom={12} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />

          {data.regions.map((region) => (
            <Circle
              key={region.id}
              center={region.center}
              radius={1200 + region.heat * 1200}
              pathOptions={{
                color: "transparent",
                fillColor: REGION_COLORS[region.status],
                fillOpacity: 0.16,
              }}
            >
              <Popup>
                <div className="space-y-1 text-sm">
                  <div className="font-semibold text-[#0B1F3A]">{region.name}</div>
                  <div>Школы: {region.schoolLoadPct}%</div>
                  <div>Детсады: {region.kindergartenLoadPct}%</div>
                </div>
              </Popup>
            </Circle>
          ))}

          {data.institutions.slice(0, 18).map((institution) => (
            <CircleMarker
              key={institution.id}
              center={institution.position}
              radius={institution.type === "school" ? 5.5 : 4.8}
              pathOptions={{
                color: institution.type === "school" ? "#0B1F3A" : "#FFFFFF",
                weight: 1.5,
                fillColor: INSTITUTION_COLORS[institution.status],
                fillOpacity: 0.95,
              }}
            >
              <Popup>
                <div className="space-y-1 text-sm">
                  <div className="font-semibold text-[#0B1F3A]">{institution.name}</div>
                  <div>{institution.type === "school" ? "Школа" : "Детский сад"}</div>
                  <div>{institution.district}</div>
                  <div>Загрузка: {institution.loadPercent}%</div>
                </div>
              </Popup>
            </CircleMarker>
          ))}

          {data.recommendations.slice(0, 6).map((recommendation) => (
            <CircleMarker
              key={recommendation.id}
              center={recommendation.location}
              radius={6.5}
              pathOptions={{ color: "#0B1F3A", weight: 1.5, fillColor: "#FB8C00", fillOpacity: 0.95 }}
            >
              <Popup>
                <div className="space-y-1 text-sm">
                  <div className="font-semibold text-[#0B1F3A]">{recommendation.regionName}</div>
                  <div>{recommendation.type === "school" ? "Школы" : "Детсады"}</div>
                  <div>{recommendation.count} объектов</div>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </section>
  );
};

export default MapWidget;
