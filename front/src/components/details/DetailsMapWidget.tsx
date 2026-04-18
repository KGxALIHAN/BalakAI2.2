import { AutoComplete, Button, Empty, InputNumber, Select } from "antd";
import { divIcon, point, type DivIcon, type LatLngBoundsExpression } from "leaflet";
import { useEffect, useState } from "react";
import MarkerClusterGroup from "react-leaflet-cluster";
import { Circle, MapContainer, Marker, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet";
import { useLocation } from "react-router-dom";
import { useDataContext } from "../../contexts/DataContext";
import type { InfrastructureType, Institution, InstitutionStatus, RegionStatus } from "../../types/api";

const center: [number, number] = [42.8746, 74.6122];
const bounds: LatLngBoundsExpression = [
  [42.78, 74.48],
  [42.95, 74.72],
];

type LayerKey = "institutions" | "heat" | "recommendations";
type ObjectFilter = "all" | InfrastructureType;
type StatusFilter = "all" | InstitutionStatus;

const STATUS_COLORS: Record<InstitutionStatus, string> = {
  normal: "#43A047",
  warning: "#FB8C00",
  critical: "#E53935",
};

const STATUS_LABELS: Record<InstitutionStatus, string> = {
  normal: "Норма",
  warning: "Риск",
  critical: "Критично",
};

const TYPE_LABELS: Record<InfrastructureType, string> = {
  school: "Школа",
  kindergarten: "Детский сад",
};

const getInstitutionIcon = (institution: Institution, isSelected: boolean): DivIcon => {
  const color = STATUS_COLORS[institution.status];
  const isSchool = institution.type === "school";
  const shapeRadius = isSchool ? "8px" : "999px";
  const innerShape = isSchool ? "2px" : "999px";
  const innerWidth = isSchool ? "8px" : "6px";
  const innerHeight = "6px";

  return divIcon({
    className: "institution-marker-shell",
    html: `
      <div style="position:relative;width:30px;height:30px;display:flex;align-items:center;justify-content:center;">
        ${
          isSelected
            ? '<span style="position:absolute;inset:0;border-radius:999px;background:rgba(11,31,58,0.14);transform:scale(1.15);"></span>'
            : ""
        }
        <span style="width:20px;height:20px;border-radius:${shapeRadius};background:${color};border:2px solid #ffffff;box-shadow:0 10px 18px rgba(11,31,58,0.18);display:flex;align-items:center;justify-content:center;position:relative;z-index:1;">
          <span style="width:${innerWidth};height:${innerHeight};border-radius:${innerShape};background:${isSchool ? "#ffffff" : "#0B1F3A"};display:block;"></span>
        </span>
      </div>
    `,
    iconSize: point(30, 30),
    iconAnchor: point(15, 15),
  });
};

const getClusterIcon = (count: number): DivIcon =>
  divIcon({
    className: "institution-cluster",
    html: `<div class="institution-cluster__inner">${count}</div>`,
    iconSize: point(46, 46),
  });

const statusMatchesRegion = (filter: StatusFilter, status: RegionStatus) => {
  if (filter === "all") {
    return true;
  }

  if (filter === "critical") {
    return status === "critical";
  }

  if (filter === "warning") {
    return status === "risk";
  }

  return status === "normal";
};

const MapClickSelector = ({ onPick }: { onPick: (pointValue: [number, number]) => void }) => {
  useMapEvents({
    click(event) {
      onPick([event.latlng.lat, event.latlng.lng]);
    },
  });

  return null;
};

const MapFocusController = ({ target }: { target: [number, number] | null }) => {
  const map = useMap();

  useEffect(() => {
    if (target) {
      map.setView(target, 14, { animate: true });
    }
  }, [map, target]);

  return null;
};

const DetailsMapWidget = () => {
  const { data, runSimulation, simulation, isSimulating } = useDataContext();
  const location = useLocation();
  const [activeLayers, setActiveLayers] = useState<LayerKey[]>(["heat", "institutions"]);
  const [districtFilter, setDistrictFilter] = useState<string>("all");
  const [objectFilter, setObjectFilter] = useState<ObjectFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [simulateRegionId, setSimulateRegionId] = useState<string>("");
  const [type, setType] = useState<InfrastructureType>("school");
  const [capacity, setCapacity] = useState<number>(600);
  const [pickedPoint, setPickedPoint] = useState<[number, number] | null>(null);
  const [focusedPoint, setFocusedPoint] = useState<[number, number] | null>(null);
  const [selectedInstitutionId, setSelectedInstitutionId] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState("");

  useEffect(() => {
    if (!data || data.regions.length === 0) {
      return;
    }

    if (!simulateRegionId) {
      setSimulateRegionId(data.regions[0].id);
    }

    const focusRecommendationId = (location.state as { focusRecommendationId?: string } | null)?.focusRecommendationId;

    if (focusRecommendationId) {
      const recommendation = data.recommendations.find((item) => item.id === focusRecommendationId);

      if (recommendation) {
        setActiveLayers((current) =>
          current.includes("recommendations") ? current : [...current, "recommendations"],
        );
        setFocusedPoint(recommendation.location);
      }
    }
  }, [data, location.state, simulateRegionId]);

  if (!data) {
    return null;
  }

  const districtOptions = Array.from(new Set(data.institutions.map((institution) => institution.district))).sort();
  const searchOptions = data.institutions.map((institution) => ({
    value: institution.id,
    label: `${institution.name} / ${institution.district}`,
  }));
  const matchingRegionIds =
    districtFilter === "all"
      ? null
      : new Set(
          data.institutions
            .filter((institution) => institution.district === districtFilter)
            .map((institution) => institution.regionId),
        );

  const visibleInstitutions = data.institutions
    .filter((institution) => {
      if (districtFilter !== "all" && institution.district !== districtFilter) {
        return false;
      }

      if (objectFilter !== "all" && institution.type !== objectFilter) {
        return false;
      }

      if (statusFilter !== "all" && institution.status !== statusFilter) {
        return false;
      }

      return true;
    })
    .sort((left, right) => right.loadPercent - left.loadPercent);

  const visibleRegions = data.regions.filter((region) => {
    if (matchingRegionIds && !matchingRegionIds.has(region.id)) {
      return false;
    }

    return statusMatchesRegion(statusFilter, region.status);
  });

  const visibleRecommendations = data.recommendations
    .filter((recommendation) => {
      if (matchingRegionIds && !matchingRegionIds.has(recommendation.regionId)) {
        return false;
      }

      if (objectFilter !== "all" && recommendation.type !== objectFilter) {
        return false;
      }

      const region = data.regions.find((item) => item.id === recommendation.regionId);
      return region ? statusMatchesRegion(statusFilter, region.status) : true;
    })
    .sort((left, right) => right.overloadPct - left.overloadPct);

  const selectedInstitution =
    visibleInstitutions.find((institution) => institution.id === selectedInstitutionId) ?? null;
  const activeRegionId = selectedInstitution?.regionId ?? simulateRegionId ?? visibleRegions[0]?.id ?? data.regions[0]?.id;
  const activeRegion = data.regions.find((region) => region.id === activeRegionId) ?? null;
  const activeRegionInstitutions = activeRegion
    ? data.institutions.filter((institution) => institution.regionId === activeRegion.id)
    : [];
  const activeRegionSchools = activeRegionInstitutions.filter((institution) => institution.type === "school");
  const activeRegionKindergartens = activeRegionInstitutions.filter(
    (institution) => institution.type === "kindergarten",
  );

  const hasLayer = (layer: LayerKey) => activeLayers.includes(layer);

  const toggleLayer = (layer: LayerKey) => {
    setActiveLayers((current) => {
      if (current.includes(layer)) {
        return current.length === 1 ? current : current.filter((item) => item !== layer);
      }

      return [...current, layer];
    });
  };

  const handleInstitutionSelect = (institution: Institution) => {
    setActiveLayers((current) => (current.includes("institutions") ? current : [...current, "institutions"]));
    setSelectedInstitutionId(institution.id);
    setFocusedPoint(institution.position);
    setSearchValue(institution.name);
  };

  const handleUseInstitutionInSimulation = () => {
    if (!selectedInstitution) {
      return;
    }

    setSimulateRegionId(selectedInstitution.regionId);
    setType(selectedInstitution.type);
    setCapacity(selectedInstitution.type === "school" ? 600 : 280);
    setPickedPoint(selectedInstitution.position);
    setFocusedPoint(selectedInstitution.position);
  };

  const handleShowRecommendationsNearby = () => {
    if (!selectedInstitution) {
      return;
    }

    const nearbyRecommendation = data.recommendations.find((item) => item.regionId === selectedInstitution.regionId);

    setActiveLayers((current) =>
      current.includes("recommendations") ? current : [...current, "recommendations"],
    );

    if (nearbyRecommendation) {
      setFocusedPoint(nearbyRecommendation.location);
    }
  };

  const handleSimulation = async () => {
    if (!simulateRegionId) {
      return;
    }

    await runSimulation({
      regionId: simulateRegionId,
      type,
      addedCapacity: capacity,
      location: pickedPoint ?? undefined,
    });
  };

  return (
    <section className="rounded-[30px] border border-white/60 bg-white p-6 shadow-[0_18px_40px_rgba(11,31,58,0.08)]">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E9E9E]">Карта учреждений</div>
          <h2 className="mt-3 text-[28px] font-semibold leading-tight text-[#0B1F3A]">
            Школы и детские сады Бишкека с загрузкой, карточкой объекта и входом в симуляцию
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-[#5C6676]">
            На карте видны реальные школы по вашим координатам и demo-слой детских садов. Цвет показывает нагрузку, форма
            маркера тип учреждения, а правая панель дает объектную карточку для аналитики.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { value: "institutions", label: "Учреждения" },
            { value: "heat", label: "Heatmap" },
            { value: "recommendations", label: "Рекомендации" },
          ].map((item) => {
            const isActive = hasLayer(item.value as LayerKey);

            return (
              <button
                key={item.value}
                type="button"
                onClick={() => toggleLayer(item.value as LayerKey)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  isActive ? "bg-[#0B1F3A] text-white" : "bg-[#F5F6F8] text-[#0B1F3A] hover:bg-[#ECEFF3]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <AutoComplete
          value={searchValue}
          onChange={setSearchValue}
          onSelect={(value) => {
            const institution = data.institutions.find((item) => item.id === value);

            if (institution) {
              handleInstitutionSelect(institution);
            }
          }}
          options={searchOptions}
          filterOption={(inputValue, option) =>
            String(option?.label ?? "")
              .toLowerCase()
              .includes(inputValue.toLowerCase())
          }
          placeholder="Поиск по названию учреждения"
          className="w-[280px]"
        />

        <Select
          value={objectFilter}
          onChange={(value) => setObjectFilter(value as ObjectFilter)}
          options={[
            { value: "all", label: "Все объекты" },
            { value: "school", label: "Школы" },
            { value: "kindergarten", label: "Детсады" },
          ]}
          className="w-[11.5rem] min-w-[11.5rem]"
        />

        <Select
          value={statusFilter}
          onChange={(value) => setStatusFilter(value as StatusFilter)}
          options={[
            { value: "all", label: "Все статусы" },
            { value: "normal", label: "Норма" },
            { value: "warning", label: "Риск" },
            { value: "critical", label: "Критично" },
          ]}
          className="w-[11.5rem] min-w-[11.5rem]"
        />

        <Select
          value={districtFilter}
          onChange={setDistrictFilter}
          options={[{ value: "all", label: "Все районы" }, ...districtOptions.map((district) => ({ value: district, label: district }))]}
          className="w-[13rem] min-w-[13rem]"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.08fr)_440px] xl:items-start">
        <div className="xl:sticky xl:top-6">
          <div className="relative h-[660px] overflow-hidden rounded-[30px] border border-[#E9ECF2] xl:h-[calc(100vh-9rem)]">
          <MapContainer
            center={center}
            zoom={12}
            maxBounds={bounds}
            maxBoundsViscosity={1}
            scrollWheelZoom
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            />
            <MapClickSelector onPick={setPickedPoint} />
            <MapFocusController target={focusedPoint} />

            {hasLayer("heat") &&
              visibleRegions.map((region) => {
                const color = region.status === "critical" ? "#E53935" : region.status === "risk" ? "#FB8C00" : "#43A047";
                const radius = 1250 + region.heat * 1300;

                return (
                  <Circle
                    key={region.id}
                    center={region.center}
                    radius={radius}
                    pathOptions={{ color: "transparent", fillColor: color, fillOpacity: 0.14 }}
                  >
                    <Tooltip direction="top" offset={[0, -10]} opacity={1}>
                      <div className="space-y-1 text-sm">
                        <div className="font-semibold">{region.name}</div>
                        <div>Население: {region.population.toLocaleString("ru-RU")}</div>
                        <div>Дети: {region.childPopulationTotal.toLocaleString("ru-RU")}</div>
                        <div>Школы: {region.schoolLoadPct}%</div>
                        <div>Детсады: {region.kindergartenLoadPct}%</div>
                      </div>
                    </Tooltip>
                  </Circle>
                );
              })}

            {hasLayer("institutions") && visibleInstitutions.length > 0 && (
              <MarkerClusterGroup
                chunkedLoading
                showCoverageOnHover={false}
                maxClusterRadius={42}
                iconCreateFunction={(cluster: { getChildCount: () => number }) => getClusterIcon(cluster.getChildCount())}
              >
                {visibleInstitutions.map((institution) => (
                  <Marker
                    key={institution.id}
                    position={institution.position}
                    icon={getInstitutionIcon(institution, institution.id === selectedInstitutionId)}
                    eventHandlers={{
                      click: () => {
                        handleInstitutionSelect(institution);
                      },
                    }}
                  >
                    <Tooltip direction="top" offset={[0, -10]} opacity={1}>
                      <div className="space-y-1 text-sm">
                        <div className="font-semibold">{institution.name}</div>
                        <div>{TYPE_LABELS[institution.type]}</div>
                        <div>Загрузка: {institution.loadPercent}%</div>
                      </div>
                    </Tooltip>
                  </Marker>
                ))}
              </MarkerClusterGroup>
            )}

            {hasLayer("recommendations") &&
              visibleRecommendations.map((recommendation) => (
                <Marker
                  key={recommendation.id}
                  position={recommendation.location}
                  icon={divIcon({
                    className: "institution-marker-shell",
                    html: `
                      <div style="width:28px;height:28px;border-radius:999px;background:#FB8C00;border:2px solid #0B1F3A;box-shadow:0 10px 18px rgba(11,31,58,0.16);display:flex;align-items:center;justify-content:center;">
                        <span style="width:8px;height:8px;border-radius:999px;background:#0B1F3A;display:block;"></span>
                      </div>
                    `,
                    iconSize: point(28, 28),
                    iconAnchor: point(14, 14),
                  })}
                  eventHandlers={{
                    click: () => {
                      setFocusedPoint(recommendation.location);
                    },
                  }}
                >
                  <Tooltip direction="top" offset={[0, -10]} opacity={1}>
                    <div className="space-y-1 text-sm">
                      <div className="font-semibold">{recommendation.regionName}</div>
                      <div>{recommendation.type === "school" ? "Школа" : "Детсад"}</div>
                      <div>{recommendation.count} объектов</div>
                    </div>
                  </Tooltip>
                </Marker>
              ))}

            {pickedPoint && (
              <Marker
                position={pickedPoint}
                icon={divIcon({
                  className: "institution-marker-shell",
                  html: `
                    <div style="width:24px;height:24px;border-radius:999px;background:#ffffff;border:2px solid #0B1F3A;box-shadow:0 8px 18px rgba(11,31,58,0.16);display:flex;align-items:center;justify-content:center;">
                      <span style="width:6px;height:6px;border-radius:999px;background:#0B1F3A;display:block;"></span>
                    </div>
                  `,
                  iconSize: point(24, 24),
                  iconAnchor: point(12, 12),
                })}
              >
                <Tooltip direction="top" offset={[0, -10]} opacity={1}>
                  Точка для сценария «Что если»
                </Tooltip>
              </Marker>
            )}
          </MapContainer>

          {hasLayer("institutions") && visibleInstitutions.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/82 backdrop-blur-[2px]">
              <div className="rounded-[24px] border border-[#E9ECF2] bg-white px-6 py-5 text-center shadow-[0_18px_40px_rgba(11,31,58,0.08)]">
                <div className="text-base font-semibold text-[#0B1F3A]">По выбранным фильтрам учреждения не найдены</div>
                <div className="mt-2 text-sm text-[#5C6676]">Сбросьте фильтры или измените поисковый запрос.</div>
              </div>
            </div>
          )}
          </div>
        </div>

        <div className="space-y-5 xl:max-h-[calc(100vh-9rem)] xl:overflow-y-auto xl:pr-1">
          <div className="rounded-[28px] border border-white/60 bg-white p-5 shadow-[0_18px_40px_rgba(11,31,58,0.08)]">
            <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E9E9E]">Профиль района</div>

            {activeRegion ? (
              <div className="mt-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-[24px] font-semibold leading-tight text-[#0B1F3A]">{activeRegion.name}</div>
                    <div className="mt-2 text-sm leading-6 text-[#5C6676]">{activeRegion.issue}</div>
                  </div>

                  <span
                    className="rounded-full px-3 py-1 text-sm font-semibold"
                    style={{
                      backgroundColor:
                        activeRegion.status === "critical"
                          ? "#E5393514"
                          : activeRegion.status === "risk"
                            ? "#FB8C0014"
                            : "#43A04714",
                      color:
                        activeRegion.status === "critical"
                          ? "#E53935"
                          : activeRegion.status === "risk"
                            ? "#FB8C00"
                            : "#43A047",
                    }}
                  >
                    {activeRegion.status === "critical"
                      ? "Критично"
                      : activeRegion.status === "risk"
                        ? "Риск"
                        : "Норма"}
                  </span>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[18px] bg-[#F5F6F8] px-4 py-4">
                    <div className="text-xs uppercase tracking-[0.16em] text-[#9E9E9E]">Население</div>
                    <div className="mt-2 text-xl font-semibold text-[#0B1F3A]">
                      {activeRegion.population.toLocaleString("ru-RU")}
                    </div>
                  </div>
                  <div className="rounded-[18px] bg-[#F5F6F8] px-4 py-4">
                    <div className="text-xs uppercase tracking-[0.16em] text-[#9E9E9E]">Дети</div>
                    <div className="mt-2 text-xl font-semibold text-[#0B1F3A]">
                      {activeRegion.childPopulationTotal.toLocaleString("ru-RU")}
                    </div>
                  </div>
                  <div className="rounded-[18px] bg-[#F5F6F8] px-4 py-4">
                    <div className="text-xs uppercase tracking-[0.16em] text-[#9E9E9E]">Школы в районе</div>
                    <div className="mt-2 text-xl font-semibold text-[#0B1F3A]">{activeRegionSchools.length}</div>
                  </div>
                  <div className="rounded-[18px] bg-[#F5F6F8] px-4 py-4">
                    <div className="text-xs uppercase tracking-[0.16em] text-[#9E9E9E]">Детсады в районе</div>
                    <div className="mt-2 text-xl font-semibold text-[#0B1F3A]">
                      {activeRegionKindergartens.length}
                    </div>
                  </div>
                  <div className="rounded-[18px] bg-[#F5F6F8] px-4 py-4">
                    <div className="text-xs uppercase tracking-[0.16em] text-[#9E9E9E]">Загрузка школ</div>
                    <div className="mt-2 text-xl font-semibold text-[#0B1F3A]">{activeRegion.schoolLoadPct}%</div>
                  </div>
                  <div className="rounded-[18px] bg-[#F5F6F8] px-4 py-4">
                    <div className="text-xs uppercase tracking-[0.16em] text-[#9E9E9E]">Загрузка детсадов</div>
                    <div className="mt-2 text-xl font-semibold text-[#0B1F3A]">
                      {activeRegion.kindergartenLoadPct}%
                    </div>
                  </div>
                </div>

                <div className="mt-4 rounded-[18px] bg-[#F5F6F8] px-4 py-4 text-sm leading-6 text-[#5C6676]">
                  Панель автоматически показывает район выбранной школы или детсада. Так проще объяснять, сколько
                  людей живет в районе, сколько там объектов и насколько система уже перегружена.
                </div>
              </div>
            ) : (
              <div className="mt-3 rounded-[24px] bg-[#F5F6F8] px-4 py-4 text-sm leading-6 text-[#5C6676]">
                Выберите школу, детсад или район через симуляцию, чтобы открыть профиль территории.
              </div>
            )}
          </div>
          <div className="rounded-[28px] border border-white/60 bg-[#F5F6F8] p-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E9E9E]">Карточка объекта</div>

            {selectedInstitution ? (
              <div className="mt-3 rounded-[24px] bg-white p-5 shadow-[0_12px_24px_rgba(11,31,58,0.06)]">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-[24px] font-semibold leading-tight text-[#0B1F3A]">{selectedInstitution.name}</div>
                    <div className="mt-2 text-sm text-[#5C6676]">
                      {TYPE_LABELS[selectedInstitution.type]} / {selectedInstitution.district}
                    </div>
                  </div>
                  <span
                    className="rounded-full px-3 py-1 text-sm font-semibold"
                    style={{
                      backgroundColor: `${STATUS_COLORS[selectedInstitution.status]}14`,
                      color: STATUS_COLORS[selectedInstitution.status],
                    }}
                  >
                    {STATUS_LABELS[selectedInstitution.status]}
                  </span>
                </div>

                <div className="mt-5 space-y-3 text-sm text-[#5C6676]">
                  <div>
                    <div className="text-xs uppercase tracking-[0.16em] text-[#9E9E9E]">Адрес</div>
                    <div className="mt-1 text-sm leading-6 text-[#0B1F3A]">{selectedInstitution.address}</div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[18px] bg-[#F5F6F8] px-4 py-4">
                      <div className="text-xs uppercase tracking-[0.16em] text-[#9E9E9E]">Вместимость</div>
                      <div className="mt-2 text-xl font-semibold text-[#0B1F3A]">
                        {selectedInstitution.capacity.toLocaleString("ru-RU")}
                      </div>
                    </div>
                    <div className="rounded-[18px] bg-[#F5F6F8] px-4 py-4">
                      <div className="text-xs uppercase tracking-[0.16em] text-[#9E9E9E]">Учится / посещает</div>
                      <div className="mt-2 text-xl font-semibold text-[#0B1F3A]">
                        {selectedInstitution.students.toLocaleString("ru-RU")}
                      </div>
                    </div>
                  </div>
                  <div className="rounded-[18px] bg-[#F5F6F8] px-4 py-4">
                    <div className="text-xs uppercase tracking-[0.16em] text-[#9E9E9E]">Загрузка</div>
                    <div className="mt-2 text-[28px] font-semibold text-[#0B1F3A]">{selectedInstitution.loadPercent}%</div>
                  </div>
                </div>

                {selectedInstitution.isEstimated && (
                  <div className="mt-4 rounded-[18px] bg-[#FB8C00]/10 px-4 py-3 text-sm leading-6 text-[#8B5A00]">
                    Данные по вместимости, фактической загрузке и части адресов являются оценочными для MVP.
                  </div>
                )}

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <Button
                    size="large"
                    onClick={handleShowRecommendationsNearby}
                    className="!h-11 !rounded-[18px] !border-[#0B1F3A]/10 !font-semibold !text-[#0B1F3A]"
                  >
                    Показать рекомендации рядом
                  </Button>
                  <Button
                    type="primary"
                    size="large"
                    onClick={handleUseInstitutionInSimulation}
                    className="!h-11 !rounded-[18px] !border-0 !bg-[#0B1F3A] !font-semibold"
                  >
                    Использовать в симуляции
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-3 rounded-[24px] bg-white p-5 shadow-[0_12px_24px_rgba(11,31,58,0.06)]">
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={
                    <span className="text-sm text-[#5C6676]">Кликните по школе или детсаду, чтобы открыть карточку объекта.</span>
                  }
                />
              </div>
            )}
          </div>

          <div className="rounded-[28px] border border-white/60 bg-white p-5 shadow-[0_18px_40px_rgba(11,31,58,0.08)]">
            <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E9E9E]">Легенда карты</div>
            <div className="mt-4 space-y-4">
              <div>
                <div className="text-sm font-semibold text-[#0B1F3A]">Цвет статуса</div>
                <div className="mt-3 space-y-2">
                  {(["normal", "warning", "critical"] as InstitutionStatus[]).map((status) => (
                    <div key={status} className="flex items-center gap-3 text-sm text-[#5C6676]">
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: STATUS_COLORS[status] }} />
                      {status === "normal"
                        ? "Зеленый: нагрузка в норме"
                        : status === "warning"
                          ? "Оранжевый: риск перегруза"
                          : "Красный: критическая перегрузка"}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-sm font-semibold text-[#0B1F3A]">Тип объекта</div>
                <div className="mt-3 space-y-2">
                  <div className="flex items-center gap-3 text-sm text-[#5C6676]">
                    <span className="h-4 w-4 rounded-[4px] bg-[#0B1F3A]" />
                    Квадратный маркер: школа
                  </div>
                  <div className="flex items-center gap-3 text-sm text-[#5C6676]">
                    <span className="h-4 w-4 rounded-full border border-[#0B1F3A] bg-white" />
                    Круглый маркер: детский сад
                  </div>
                </div>
              </div>

              <div className="rounded-[18px] bg-[#F5F6F8] px-4 py-4 text-sm leading-6 text-[#5C6676]">
                На карте сейчас {data.schools.length} школ и {data.kindergartens.length} детсадов. Большое число точек не
                означает отсутствие дефицита: ключевым остается перегруз по вместимости.
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-white/60 bg-white p-5 shadow-[0_18px_40px_rgba(11,31,58,0.08)]">
            <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E9E9E]">Симуляция</div>
            <h3 className="mt-2 text-[22px] font-semibold leading-tight text-[#0B1F3A]">Проверить эффект строительства</h3>
            <p className="mt-3 text-sm leading-6 text-[#5C6676]">
              Выберите район и тип объекта. Координата выбранного учреждения или клик по карте станут точкой сценария.
            </p>

            <div className="mt-5 space-y-3">
              <Select
                value={simulateRegionId}
                onChange={setSimulateRegionId}
                options={data.regions.map((region) => ({ value: region.id, label: region.name }))}
                className="w-full"
              />

              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: "school", label: "Школа" },
                  { value: "kindergarten", label: "Детсад" },
                ].map((item) => {
                  const isActive = item.value === type;

                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => {
                        const nextType = item.value as InfrastructureType;
                        setType(nextType);
                        setCapacity(nextType === "school" ? 600 : 280);
                      }}
                      className={`flex min-h-[52px] items-center justify-center rounded-[18px] px-3 py-3 text-center text-sm font-semibold leading-tight transition ${
                        isActive ? "bg-[#0B1F3A] text-white" : "bg-[#F5F6F8] text-[#0B1F3A] hover:bg-[#ECEFF3]"
                      }`}
                    >
                      <span className="block max-w-full whitespace-normal break-words">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <InputNumber
                min={120}
                step={type === "school" ? 50 : 20}
                value={capacity}
                onChange={(value) => setCapacity(Number(value ?? (type === "school" ? 600 : 280)))}
                className="!w-full"
              />

              <Button
                type="primary"
                size="large"
                block
                loading={isSimulating}
                onClick={() => void handleSimulation()}
                className="!h-12 !rounded-[18px] !border-0 !bg-[#0B1F3A] !font-semibold"
              >
                Смоделировать
              </Button>
            </div>

            {pickedPoint && (
              <div className="mt-4 rounded-[18px] bg-[#F5F6F8] px-4 py-3 text-sm text-[#5C6676]">
                Точка сценария: {pickedPoint[0].toFixed(4)}, {pickedPoint[1].toFixed(4)}
              </div>
            )}

            {isSimulating && (
              <div className="mt-5 rounded-[24px] border border-[#0B1F3A]/8 bg-[#F5F6F8] px-5 py-5">
                <div className="text-sm font-semibold text-[#0B1F3A]">Расчет модели...</div>
                <div className="mt-2 text-sm leading-6 text-[#5C6676]">
                  Система пересчитывает нагрузку, покрытие мест и эффект для соседних зон.
                </div>
              </div>
            )}

            {simulation && !isSimulating && (
              <div className="mt-5 rounded-[24px] border border-[#43A047]/18 bg-[#43A047]/8 p-5">
                <div className="text-sm font-semibold uppercase tracking-[0.22em] text-[#43A047]">Результат симуляции</div>
                <div className="mt-2 text-lg font-semibold text-[#0B1F3A]">{simulation.title}</div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[18px] bg-white px-4 py-4">
                    <div className="text-sm text-[#9E9E9E]">Было</div>
                    <div className="mt-2 text-[30px] font-semibold text-[#0B1F3A]">{simulation.beforePct}%</div>
                  </div>
                  <div className="rounded-[18px] bg-white px-4 py-4">
                    <div className="text-sm text-[#9E9E9E]">Стало</div>
                    <div className="mt-2 text-[30px] font-semibold text-[#0B1F3A]">{simulation.afterPct}%</div>
                  </div>
                </div>

                <div className="mt-3 rounded-[18px] bg-white px-4 py-4">
                  <div className="text-sm text-[#9E9E9E]">Изменение</div>
                  <div
                    className="mt-2 text-[28px] font-semibold"
                    style={{ color: simulation.deltaPct < 0 ? "#43A047" : "#E53935" }}
                  >
                    {simulation.deltaPct > 0 ? `+${simulation.deltaPct}` : simulation.deltaPct}%
                  </div>
                </div>

                <div className="mt-3 rounded-[18px] bg-white px-4 py-4">
                  <div className="text-sm text-[#9E9E9E]">Стоимость</div>
                  <div className="mt-2 text-[22px] font-semibold text-[#0B1F3A]">
                    {(simulation.recommendedBudgetSom / 1_000_000).toFixed(0)} млн сом
                  </div>
                </div>

                <div className="mt-3 rounded-[18px] bg-white px-4 py-4">
                  <div className="text-sm text-[#9E9E9E]">Вывод</div>
                  <div className="mt-2 text-lg font-semibold text-[#0B1F3A]">{simulation.conclusion}</div>
                  <p className="mt-2 text-sm leading-6 text-[#5C6676]">{simulation.explanation}</p>
                </div>

                <div className="mt-3 rounded-[18px] bg-white px-4 py-4">
                  <div className="text-sm font-semibold text-[#0B1F3A]">Какие районы меняются</div>
                  <div className="mt-3 space-y-2">
                    {simulation.affectedRegions.map((impact) => (
                      <div key={impact.regionId} className="flex items-center justify-between gap-4 text-sm">
                        <span className="text-[#5C6676]">{impact.regionName}</span>
                        <span className="font-semibold text-[#0B1F3A]">
                          {impact.beforePct}% → {impact.afterPct}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default DetailsMapWidget;
