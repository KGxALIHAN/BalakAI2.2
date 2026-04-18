from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from math import ceil
from typing import Any

from .institution_seeds import INSTITUTION_SEEDS


PERIOD_TO_YEAR = {
    "current": 2025,
    "1y": 2026,
    "5y": 2030,
    "10y": 2035,
}

PERIOD_TO_YEARS_AHEAD = {
    "current": 0,
    "1y": 1,
    "5y": 5,
    "10y": 10,
}

PERIOD_LABELS = {
    "current": "Сейчас",
    "1y": "Через 1 год",
    "5y": "Через 5 лет",
    "10y": "Через 10 лет",
}

AGE_GROUPS = [
    ("0-1", 0.10, "#E53935", "Формирует ближайший поток в дошкольный контур."),
    ("1-3", 0.18, "#FB8C00", "Ключевая группа спроса на детские сады."),
    ("3-6", 0.22, "#F2A53A", "Создает дефицит мест в детсадах уже на следующем горизонте."),
    ("7-10", 0.18, "#0B1F3A", "Входящий поток в начальную школу."),
    ("11-14", 0.17, "#24528C", "Основная нагрузка для средней школы."),
    ("15-17", 0.15, "#4A6E9B", "Поддерживает спрос на старшую ступень школы."),
]

SCHOOL_CAPACITY_STANDARD = 600
KINDERGARTEN_CAPACITY_STANDARD = 280

SCHOOL_SIZE_COSTS = {
    "small": 340_000_000,
    "medium": 430_000_000,
    "large": 560_000_000,
}

KINDERGARTEN_SIZE_COSTS = {
    "small": 120_000_000,
    "medium": 165_000_000,
    "large": 230_000_000,
}

NEWS_ITEMS = [
    {
        "id": 1,
        "title": "Обновлены демографические оценки по Бишкеку",
        "source": "Демо-слой BalakAI",
        "published_at": "2026-04-10",
        "summary": "Пересчитан спрос на школы и детские сады с учетом роста жилых массивов и миграционного притока.",
        "url": "https://example.com/balakai-demography",
        "relation": "Используется для прогноза нагрузки на горизонте 1, 5 и 10 лет.",
    },
    {
        "id": 2,
        "title": "Актуализированы ориентиры стоимости строительства",
        "source": "Демо-слой BalakAI",
        "published_at": "2026-03-26",
        "summary": "В модуле бюджета обновлены справочные стоимости средней школы и детского сада.",
        "url": "https://example.com/balakai-budget",
        "relation": "Влияет на итоговый бюджет рекомендаций и сценариев симуляции.",
    },
    {
        "id": 3,
        "title": "Выделены приоритетные жилые массивы для социнфраструктуры",
        "source": "Демо-слой BalakAI",
        "published_at": "2026-02-18",
        "summary": "Новые кварталы на востоке и юге усиливают перегруз существующих учреждений.",
        "url": "https://example.com/balakai-growth",
        "relation": "Повышает приоритет рекомендаций в быстрорастущих зонах.",
    },
]


@dataclass(frozen=True)
class BaseRegion:
    id: str
    name: str
    population_total: int
    growth_rate: float
    migration_rate: float
    density: int
    center: tuple[float, float]
    geometry: dict[str, Any]
    issue: str
    growth_pressure: float


BASE_REGIONS = [
    BaseRegion(
        id="alamedin",
        name="Аламединский район",
        population_total=212_000,
        growth_rate=0.072,
        migration_rate=0.034,
        density=11_200,
        center=(42.892, 74.671),
        geometry={"type": "Point", "coordinates": [74.671, 42.892]},
        issue="Быстрый рост новых жилых массивов и нехватка резервной емкости рядом с застройкой.",
        growth_pressure=1.18,
    ),
    BaseRegion(
        id="jal",
        name="Первомайский район",
        population_total=168_000,
        growth_rate=0.063,
        migration_rate=0.028,
        density=13_900,
        center=(42.858, 74.568),
        geometry={"type": "Point", "coordinates": [74.568, 42.858]},
        issue="Центральный контур упирается в старую емкость школ и дефицит мест в детсадах.",
        growth_pressure=1.14,
    ),
    BaseRegion(
        id="oktyabrsky",
        name="Октябрьский район",
        population_total=241_000,
        growth_rate=0.041,
        migration_rate=0.018,
        density=9_500,
        center=(42.839, 74.648),
        geometry={"type": "Point", "coordinates": [74.648, 42.839]},
        issue="Южные кварталы растут быстрее, чем вводятся новые объекты образования.",
        growth_pressure=1.08,
    ),
    BaseRegion(
        id="sverdlovsky",
        name="Свердловский район",
        population_total=226_000,
        growth_rate=0.047,
        migration_rate=0.022,
        density=10_800,
        center=(42.885, 74.634),
        geometry={"type": "Point", "coordinates": [74.634, 42.885]},
        issue="Высокая плотность существующей застройки удерживает район в перегрузе даже при большом числе объектов.",
        growth_pressure=1.10,
    ),
    BaseRegion(
        id="leninsky",
        name="Ленинский район",
        population_total=198_000,
        growth_rate=0.032,
        migration_rate=0.012,
        density=8_900,
        center=(42.873, 74.544),
        geometry={"type": "Point", "coordinates": [74.544, 42.873]},
        issue="Западные жилые массивы растут точечно, а резерв емкости почти исчерпан.",
        growth_pressure=1.05,
    ),
]

REGION_BY_ID = {region.id: region for region in BASE_REGIONS}

NEIGHBORS = {
    "alamedin": ["sverdlovsky", "oktyabrsky"],
    "jal": ["leninsky", "sverdlovsky"],
    "oktyabrsky": ["alamedin", "sverdlovsky"],
    "sverdlovsky": ["alamedin", "jal"],
    "leninsky": ["jal"],
}


def _round(value: float) -> int:
    return round(value)


def _years_ahead(period: str) -> int:
    return PERIOD_TO_YEARS_AHEAD.get(period, 0)


def _project_population(base_value: int, growth_rate: float, period: str) -> int:
    return _round(base_value * (1 + growth_rate * _years_ahead(period)))


def _project_students(base_students: int, growth_rate: float, pressure: float, period: str) -> int:
    years = _years_ahead(period)
    return _round(base_students * (1 + years * growth_rate * 0.65 * pressure))


def _load_percent(students: int, capacity: int) -> int:
    if capacity <= 0:
        return 0
    return _round((students / capacity) * 100)


def _overload(load_pct: int) -> int:
    return max(0, load_pct - 100)


def _region_status(load_pct: int) -> str:
    if load_pct >= 150:
        return "critical"
    if load_pct >= 100:
        return "risk"
    return "normal"


def _object_status(load_pct: int) -> str:
    if load_pct >= 150:
        return "critical"
    if load_pct >= 100:
        return "warning"
    return "normal"


def _priority(load_pct: int, growth_rate: float) -> str:
    if load_pct >= 150 or growth_rate >= 0.06:
        return "high"
    if load_pct >= 115 or growth_rate >= 0.04:
        return "medium"
    return "low"


def _avg(values: list[int]) -> int:
    return _round(sum(values) / len(values)) if values else 0


def _school_cost_for_capacity(capacity: int) -> int:
    if capacity <= 600:
        return SCHOOL_SIZE_COSTS["small"]
    if capacity <= 1_200:
        return SCHOOL_SIZE_COSTS["medium"]
    return SCHOOL_SIZE_COSTS["large"]


def _kindergarten_cost_for_capacity(capacity: int) -> int:
    if capacity <= 200:
        return KINDERGARTEN_SIZE_COSTS["small"]
    if capacity <= 320:
        return KINDERGARTEN_SIZE_COSTS["medium"]
    return KINDERGARTEN_SIZE_COSTS["large"]


def _build_objects(period: str) -> list[dict[str, Any]]:
    objects: list[dict[str, Any]] = []
    last_updated = date.today().isoformat()

    for seed in INSTITUTION_SEEDS:
        region = REGION_BY_ID[seed["region_id"]]
        students = _project_students(seed["students"], region.growth_rate, region.growth_pressure, period)
        load_percent = _load_percent(students, seed["capacity"])

        objects.append(
            {
                "id": seed["id"],
                "name": seed["name"],
                "type": seed["type"],
                "object_type": seed["type"],
                "region_id": seed["region_id"],
                "region_name": region.name,
                "district": seed["district"],
                "address": seed["address"],
                "latitude": seed["latitude"],
                "longitude": seed["longitude"],
                "lat": seed["latitude"],
                "lng": seed["longitude"],
                "capacity": seed["capacity"],
                "students": students,
                "current_load": students,
                "load_percent": load_percent,
                "status": _object_status(load_percent),
                "is_estimated": bool(seed["is_estimated"]),
                "source": "demo_seed",
                "last_updated": last_updated,
            }
        )

    return objects


def _build_regions(period: str, objects: list[dict[str, Any]]) -> list[dict[str, Any]]:
    regions: list[dict[str, Any]] = []

    for region in BASE_REGIONS:
        school_objects = [
            item for item in objects if item["region_id"] == region.id and item["type"] == "school"
        ]
        kindergarten_objects = [
            item for item in objects if item["region_id"] == region.id and item["type"] == "kindergarten"
        ]
        school_children = sum(item["students"] for item in school_objects)
        preschool_children = sum(item["students"] for item in kindergarten_objects)
        school_capacity = sum(item["capacity"] for item in school_objects)
        preschool_capacity = sum(item["capacity"] for item in kindergarten_objects)
        school_load_pct = _load_percent(school_children, school_capacity)
        preschool_load_pct = _load_percent(preschool_children, preschool_capacity)
        peak_load_pct = max(school_load_pct, preschool_load_pct)

        regions.append(
            {
                "id": region.id,
                "name": region.name,
                "population_total": _project_population(region.population_total, region.growth_rate, period),
                "child_population_total": school_children + preschool_children,
                "child_population_school": school_children,
                "child_population_preschool": preschool_children,
                "growth_rate": region.growth_rate,
                "migration_rate": region.migration_rate,
                "density": region.density,
                "geometry": region.geometry,
                "center": [region.center[0], region.center[1]],
                "issue": region.issue,
                "school_capacity": school_capacity,
                "preschool_capacity": preschool_capacity,
                "school_load": round(school_load_pct / 100, 2),
                "preschool_load": round(preschool_load_pct / 100, 2),
                "school_load_pct": school_load_pct,
                "preschool_load_pct": preschool_load_pct,
                "school_overload": _overload(school_load_pct),
                "preschool_overload": _overload(preschool_load_pct),
                "status": _region_status(peak_load_pct),
                "heat": round(max(0.22, min(1.0, peak_load_pct / 230)), 2),
            }
        )

    return sorted(
        regions,
        key=lambda item: max(item["school_load_pct"], item["preschool_load_pct"]),
        reverse=True,
    )


def _build_age_groups(regions: list[dict[str, Any]]) -> list[dict[str, Any]]:
    total_children = sum(region["child_population_total"] for region in regions)

    return [
        {
            "name": age_group,
            "value": _round(total_children * share),
            "fill": color,
            "description": description,
        }
        for age_group, share, color, description in AGE_GROUPS
    ]


def _build_recommendations(regions: list[dict[str, Any]]) -> list[dict[str, Any]]:
    recommendations: list[dict[str, Any]] = []

    for index, region in enumerate(regions):
        school_deficit = max(0, region["child_population_school"] - region["school_capacity"])
        preschool_deficit = max(0, region["child_population_preschool"] - region["preschool_capacity"])

        if school_deficit > 0:
            count = ceil(school_deficit / SCHOOL_CAPACITY_STANDARD)
            capacity = count * SCHOOL_CAPACITY_STANDARD
            after_load = _load_percent(region["child_population_school"], region["school_capacity"] + capacity)
            recommendations.append(
                {
                    "id": f"{region['id']}-school",
                    "region_id": region["id"],
                    "region_name": region["name"],
                    "object_type": "school",
                    "required_count": count,
                    "required_capacity": capacity,
                    "overload_percent": region["school_overload"],
                    "reason_text": (
                        "Рекомендация сформирована из-за высокой загрузки школ, роста населения и нехватки "
                        "резервной емкости в ближайших кварталах."
                    ),
                    "reasons": [
                        f"перегруз школ {region['school_load_pct']}%",
                        f"рост населения {round(region['growth_rate'] * 100, 1)}%",
                        "старая сеть объектов не покрывает новую застройку",
                    ],
                    "priority": _priority(region["school_load_pct"], region["growth_rate"]),
                    "estimated_cost": count * _school_cost_for_capacity(SCHOOL_CAPACITY_STANDARD),
                    "latitude": round(region["center"][0] + 0.009, 6),
                    "longitude": round(region["center"][1] + 0.008 + index * 0.002, 6),
                    "effect_text": f"После ввода объектов школьная нагрузка снизится до {after_load}%.",
                }
            )

        if preschool_deficit > 0:
            count = ceil(preschool_deficit / KINDERGARTEN_CAPACITY_STANDARD)
            capacity = count * KINDERGARTEN_CAPACITY_STANDARD
            after_load = _load_percent(region["child_population_preschool"], region["preschool_capacity"] + capacity)
            recommendations.append(
                {
                    "id": f"{region['id']}-kindergarten",
                    "region_id": region["id"],
                    "region_name": region["name"],
                    "object_type": "kindergarten",
                    "required_count": count,
                    "required_capacity": capacity,
                    "overload_percent": region["preschool_overload"],
                    "reason_text": (
                        "Система выделяет район из-за дефицита мест в дошкольном контуре и высокой доли "
                        "молодых семей в новых жилых массивах."
                    ),
                    "reasons": [
                        f"перегруз садиков {region['preschool_load_pct']}%",
                        "высокая доля детей 1-6 лет",
                        "рядом нет резервных мест для быстрого роста кварталов",
                    ],
                    "priority": _priority(region["preschool_load_pct"], region["growth_rate"]),
                    "estimated_cost": count * _kindergarten_cost_for_capacity(KINDERGARTEN_CAPACITY_STANDARD),
                    "latitude": round(region["center"][0] - 0.008, 6),
                    "longitude": round(region["center"][1] + 0.006 + index * 0.002, 6),
                    "effect_text": f"После ввода объектов дошкольная нагрузка снизится до {after_load}%.",
                }
            )

    return sorted(recommendations, key=lambda item: item["overload_percent"], reverse=True)


def _build_budget_summary(recommendations: list[dict[str, Any]]) -> dict[str, Any]:
    school_budget = sum(item["estimated_cost"] for item in recommendations if item["object_type"] == "school")
    kindergarten_budget = sum(
        item["estimated_cost"] for item in recommendations if item["object_type"] == "kindergarten"
    )
    total_budget = school_budget + kindergarten_budget
    school_projects = sum(item["required_count"] for item in recommendations if item["object_type"] == "school")
    kindergarten_projects = sum(
        item["required_count"] for item in recommendations if item["object_type"] == "kindergarten"
    )

    return {
        "school_unit_costs": SCHOOL_SIZE_COSTS,
        "kindergarten_unit_costs": KINDERGARTEN_SIZE_COSTS,
        "school_projects": school_projects,
        "kindergarten_projects": kindergarten_projects,
        "school_budget": school_budget,
        "kindergarten_budget": kindergarten_budget,
        "total_budget": total_budget,
        "school_budget_share": round((school_budget / total_budget) * 100, 1) if total_budget else 0,
        "kindergarten_budget_share": round((kindergarten_budget / total_budget) * 100, 1) if total_budget else 0,
        "cost_per_overload_point": _round(
            total_budget / max(1, sum(item["overload_percent"] for item in recommendations))
        ),
    }


def _build_budget_by_region(recommendations: list[dict[str, Any]]) -> list[dict[str, Any]]:
    grouped: dict[str, dict[str, Any]] = {}

    for item in recommendations:
        region_entry = grouped.setdefault(
            item["region_id"],
            {
                "region_id": item["region_id"],
                "region_name": item["region_name"],
                "projects": 0,
                "budget": 0,
            },
        )
        region_entry["projects"] += item["required_count"]
        region_entry["budget"] += item["estimated_cost"]

    return sorted(grouped.values(), key=lambda entry: entry["budget"], reverse=True)


def _build_birth_trends() -> list[dict[str, Any]]:
    return [
        {"year": "2020", "birth_rate": 21.1, "births": 29_400, "migration": 10_100, "population": 1_074_000},
        {"year": "2021", "birth_rate": 21.7, "births": 30_100, "migration": 10_900, "population": 1_102_000},
        {"year": "2022", "birth_rate": 22.0, "births": 30_600, "migration": 11_400, "population": 1_128_000},
        {"year": "2023", "birth_rate": 22.3, "births": 31_000, "migration": 12_000, "population": 1_154_000},
        {"year": "2024", "birth_rate": 22.8, "births": 31_800, "migration": 12_400, "population": 1_178_000},
        {"year": "2025", "birth_rate": 23.1, "births": 32_400, "migration": 12_900, "population": 1_205_000},
        {"year": "2030", "birth_rate": 24.0, "births": 36_200, "migration": 16_800, "population": 1_344_000},
        {"year": "2035", "birth_rate": 24.8, "births": 39_900, "migration": 19_100, "population": 1_488_000},
    ]


def _build_forecast(regions: list[dict[str, Any]], period: str) -> list[dict[str, Any]]:
    year = PERIOD_TO_YEAR[period]

    return [
        {
            "region_id": region["id"],
            "region_name": region["name"],
            "year": year,
            "period": period,
            "projected_school_demand": region["child_population_school"],
            "projected_preschool_demand": region["child_population_preschool"],
            "projected_overload_school": region["school_overload"],
            "projected_overload_preschool": region["preschool_overload"],
        }
        for region in regions
    ]


def _build_case_studies(regions: list[dict[str, Any]], recommendations: list[dict[str, Any]]) -> list[dict[str, Any]]:
    if not regions:
        return []

    lead_region = max(regions, key=lambda item: max(item["school_load_pct"], item["preschool_load_pct"]))
    lead_recommendation = next((item for item in recommendations if item["region_id"] == lead_region["id"]), None)
    current_overload = max(lead_region["school_load_pct"], lead_region["preschool_load_pct"])
    future_overload = max(
        _round(lead_region["school_load_pct"] * (1 + lead_region["growth_rate"])),
        _round(lead_region["preschool_load_pct"] * (1 + lead_region["growth_rate"] * 1.2)),
    )

    if lead_recommendation is None:
        solution = "Построить новый объект"
    else:
        label = "школы" if lead_recommendation["object_type"] == "school" else "детсада"
        solution = f"Построить {lead_recommendation['required_count']} {label}"

    return [
        {
            "region_name": lead_region["name"],
            "current_overload": current_overload,
            "future_overload": future_overload,
            "solution": solution,
            "after_overload": max(92, current_overload - 45),
        }
    ]


def build_snapshot(period: str = "current") -> dict[str, Any]:
    if period not in PERIOD_TO_YEAR:
        period = "current"

    institutions = _build_objects(period)
    schools = [item for item in institutions if item["type"] == "school"]
    kindergartens = [item for item in institutions if item["type"] == "kindergarten"]
    regions = _build_regions(period, institutions)
    recommendations = _build_recommendations(regions)
    budget_summary = _build_budget_summary(recommendations)
    school_children_total = sum(region["child_population_school"] for region in regions)
    preschool_children_total = sum(region["child_population_preschool"] for region in regions)
    school_capacity_total = sum(region["school_capacity"] for region in regions)
    preschool_capacity_total = sum(region["preschool_capacity"] for region in regions)
    school_load_pct = _load_percent(school_children_total, school_capacity_total)
    preschool_load_pct = _load_percent(preschool_children_total, preschool_capacity_total)
    peak_load_pct = max(school_load_pct, preschool_load_pct)
    critical_regions_count = sum(1 for region in regions if region["status"] == "critical")
    base_population = sum(region.population_total for region in BASE_REGIONS)
    population_total = sum(region["population_total"] for region in regions)
    estimated_objects = sum(1 for item in institutions if item["is_estimated"])

    if peak_load_pct >= 150:
        system_status = "Критическая нагрузка"
    elif peak_load_pct >= 115:
        system_status = "Ожидается перегруз"
    else:
        system_status = "Система в норме"

    return {
        "year": PERIOD_TO_YEAR[period],
        "period": period,
        "horizon_label": PERIOD_LABELS[period],
        "system_status": system_status,
        "statement": (
            "BalakAI показывает не просто набор точек на карте, а управленческую картину: "
            "где не хватает мест, что нужно строить и какой эффект это даст."
        ),
        "school_children_total": school_children_total,
        "preschool_children_total": preschool_children_total,
        "school_capacity_total": school_capacity_total,
        "preschool_capacity_total": preschool_capacity_total,
        "school_load_pct": school_load_pct,
        "preschool_load_pct": preschool_load_pct,
        "average_school_load_pct": _avg([region["school_load_pct"] for region in regions]),
        "average_preschool_load_pct": _avg([region["preschool_load_pct"] for region in regions]),
        "expected_overload_delta_pct": max(0, peak_load_pct - 100),
        "population_growth_pct": round(((population_total - base_population) / base_population) * 100, 1),
        "critical_regions_count": critical_regions_count,
        "regions": regions,
        "schools": schools,
        "kindergartens": kindergartens,
        "institutions": institutions,
        "age_groups": _build_age_groups(regions),
        "birth_trends": _build_birth_trends(),
        "recommendations": recommendations,
        "forecast": _build_forecast(regions, period),
        "budget_summary": budget_summary,
        "budget_by_region": _build_budget_by_region(recommendations),
        "news": NEWS_ITEMS,
        "case_studies": _build_case_studies(regions, recommendations),
        "data_sources": {
            "mode": "demo",
            "description": (
                "Координаты учреждений собраны в локальном демонстрационном слое. "
                "Нагрузка, часть адресов и вместимость используются как модельные оценки."
            ),
            "institutions_total": len(institutions),
            "schools_total": len(schools),
            "kindergartens_total": len(kindergartens),
            "estimated_objects": estimated_objects,
            "last_updated": date.today().isoformat(),
        },
    }


def simulate(period: str, region_id: str, object_type: str, added_capacity: int) -> dict[str, Any]:
    snapshot = build_snapshot(period)
    region = next((item for item in snapshot["regions"] if item["id"] == region_id), None)

    if region is None:
        raise ValueError("Регион не найден")

    if object_type == "school":
        before_load_pct = region["school_load_pct"]
        demand = region["child_population_school"]
        capacity = region["school_capacity"]
        after_load_pct = _load_percent(demand, capacity + added_capacity)
        estimated_cost = ceil(added_capacity / SCHOOL_CAPACITY_STANDARD) * _school_cost_for_capacity(added_capacity)
    else:
        before_load_pct = region["preschool_load_pct"]
        demand = region["child_population_preschool"]
        capacity = region["preschool_capacity"]
        after_load_pct = _load_percent(demand, capacity + added_capacity)
        estimated_cost = ceil(added_capacity / KINDERGARTEN_CAPACITY_STANDARD) * _kindergarten_cost_for_capacity(
            added_capacity
        )

    before_overload = _overload(before_load_pct)
    after_overload = _overload(after_load_pct)
    change_percent = after_load_pct - before_load_pct

    neighbor_effects = []
    for neighbor_id in NEIGHBORS.get(region_id, []):
        neighbor = next((item for item in snapshot["regions"] if item["id"] == neighbor_id), None)
        if neighbor is None:
            continue

        neighbor_before_load = (
            neighbor["school_load_pct"] if object_type == "school" else neighbor["preschool_load_pct"]
        )
        neighbor_after_load = max(85, neighbor_before_load + _round(change_percent * 0.22))
        neighbor_effects.append(
            {
                "region_id": neighbor["id"],
                "region_name": neighbor["name"],
                "before_load_pct": neighbor_before_load,
                "after_load_pct": neighbor_after_load,
                "before_overload": _overload(neighbor_before_load),
                "after_overload": _overload(neighbor_after_load),
            }
        )

    if after_load_pct < 100:
        conclusion = "Район перестает быть критическим"
    elif after_load_pct < 150:
        conclusion = "Проблема снижена, но сохраняется"
    else:
        conclusion = "Нужен еще один объект"

    return {
        "region_id": region["id"],
        "region_name": region["name"],
        "object_type": object_type,
        "added_capacity": added_capacity,
        "before_load_pct": before_load_pct,
        "after_load_pct": after_load_pct,
        "before_overload": before_overload,
        "after_overload": after_overload,
        "change_percent": change_percent,
        "estimated_cost": estimated_cost,
        "conclusion": conclusion,
        "neighbor_effects": neighbor_effects,
    }
