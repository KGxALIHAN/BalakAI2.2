from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import SimulationInputSerializer
from .services import PERIOD_TO_YEAR, build_snapshot, simulate


class DashboardSummaryView(APIView):
    def get(self, request):
        period = request.query_params.get("period", "current")
        snapshot = build_snapshot(period)
        return Response(
            {
                "year": snapshot["year"],
                "period": snapshot["period"],
                "horizon_label": snapshot["horizon_label"],
                "system_status": snapshot["system_status"],
                "statement": snapshot["statement"],
                "school_load_pct": snapshot["school_load_pct"],
                "preschool_load_pct": snapshot["preschool_load_pct"],
                "population_growth_pct": snapshot["population_growth_pct"],
                "critical_regions_count": snapshot["critical_regions_count"],
                "school_children_total": snapshot["school_children_total"],
                "preschool_children_total": snapshot["preschool_children_total"],
                "school_capacity_total": snapshot["school_capacity_total"],
                "preschool_capacity_total": snapshot["preschool_capacity_total"],
                "average_school_load_pct": snapshot["average_school_load_pct"],
                "average_preschool_load_pct": snapshot["average_preschool_load_pct"],
                "expected_overload_delta_pct": snapshot["expected_overload_delta_pct"],
                "budget_summary": snapshot["budget_summary"],
                "budget_by_region": snapshot["budget_by_region"],
                "regions": snapshot["regions"],
                "recommendations": snapshot["recommendations"],
                "age_groups": snapshot["age_groups"],
                "birth_trends": snapshot["birth_trends"],
                "news": snapshot["news"],
                "case_studies": snapshot["case_studies"],
                "data_sources": snapshot["data_sources"],
            }
        )


class DashboardView(DashboardSummaryView):
    pass


class HealthView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        return Response({"status": "ok", "service": "balakai-api"})


class DemographyRegionsView(APIView):
    def get(self, request):
        return Response(build_snapshot(request.query_params.get("period", "current"))["regions"])


class DemographyAgeGroupsView(APIView):
    def get(self, request):
        return Response(build_snapshot(request.query_params.get("period", "current"))["age_groups"])


class DemographyBirthTrendsView(APIView):
    def get(self, request):
        return Response(build_snapshot(request.query_params.get("period", "current"))["birth_trends"])


class InfrastructureSchoolsView(APIView):
    def get(self, request):
        return Response(build_snapshot(request.query_params.get("period", "current"))["schools"])


class InfrastructureKindergartensView(APIView):
    def get(self, request):
        return Response(build_snapshot(request.query_params.get("period", "current"))["kindergartens"])


class InfrastructureCapacitySummaryView(APIView):
    def get(self, request):
        snapshot = build_snapshot(request.query_params.get("period", "current"))
        return Response(
            {
                "school_capacity_total": snapshot["school_capacity_total"],
                "preschool_capacity_total": snapshot["preschool_capacity_total"],
                "average_school_load_pct": snapshot["average_school_load_pct"],
                "average_preschool_load_pct": snapshot["average_preschool_load_pct"],
                "regions": snapshot["regions"],
            }
        )


class ForecastView(APIView):
    def get(self, request):
        period = request.query_params.get("period", "current")
        snapshot = build_snapshot(period)
        return Response(
            {
                "year": PERIOD_TO_YEAR.get(period, 2025),
                "period": period,
                "forecast": snapshot["forecast"],
            }
        )


class RecommendationsView(APIView):
    def get(self, request):
        return Response(build_snapshot(request.query_params.get("period", "current"))["recommendations"])


class RecommendationDetailView(APIView):
    def get(self, request, recommendation_id: str):
        snapshot = build_snapshot(request.query_params.get("period", "current"))
        recommendation = next((item for item in snapshot["recommendations"] if item["id"] == recommendation_id), None)

        if recommendation is None:
            return Response({"detail": "Recommendation not found"}, status=status.HTTP_404_NOT_FOUND)

        return Response(recommendation)


class RecommendationMapPointsView(APIView):
    def get(self, request):
        snapshot = build_snapshot(request.query_params.get("period", "current"))
        return Response(
            [
                {
                    "id": item["id"],
                    "region_name": item["region_name"],
                    "object_type": item["object_type"],
                    "latitude": item["latitude"],
                    "longitude": item["longitude"],
                    "priority": item["priority"],
                    "effect_text": item["effect_text"],
                }
                for item in snapshot["recommendations"]
            ]
        )


class MapCriticalZonesView(APIView):
    def get(self, request):
        snapshot = build_snapshot(request.query_params.get("period", "current"))
        return Response(
            [
                {
                    "region_id": item["id"],
                    "region_name": item["name"],
                    "center": item["center"],
                    "heat": item["heat"],
                    "status": item["status"],
                    "school_overload": item["school_overload"],
                    "preschool_overload": item["preschool_overload"],
                }
                for item in snapshot["regions"]
            ]
        )


class MapObjectsView(APIView):
    def get(self, request):
        snapshot = build_snapshot(request.query_params.get("period", "current"))
        object_type = request.query_params.get("type", "all").lower()
        status_filter = request.query_params.get("status", "all").lower()
        district_filter = request.query_params.get("district", "all").strip().lower()
        search_query = (request.query_params.get("q") or request.query_params.get("search") or "").strip().lower()

        payload = snapshot["institutions"]

        if object_type in {"schools", "school"}:
            payload = [item for item in payload if item["type"] == "school"]
        elif object_type in {"kindergartens", "kindergarten"}:
            payload = [item for item in payload if item["type"] == "kindergarten"]

        if status_filter != "all":
            payload = [item for item in payload if str(item["status"]).lower() == status_filter]

        if district_filter and district_filter != "all":
            payload = [item for item in payload if district_filter in str(item["district"]).lower()]

        if search_query:
            payload = [
                item
                for item in payload
                if search_query in str(item["name"]).lower()
                or search_query in str(item["address"]).lower()
                or search_query in str(item["district"]).lower()
            ]

        return Response(payload)


class MapRecommendedPointsView(APIView):
    def get(self, request):
        return Response(build_snapshot(request.query_params.get("period", "current"))["recommendations"])


class SimulationView(APIView):
    def post(self, request):
        serializer = SimulationInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        period = request.query_params.get("period", "current")
        result = simulate(
            period=period,
            region_id=serializer.validated_data["region_id"],
            object_type=serializer.validated_data["object_type"],
            added_capacity=serializer.validated_data["added_capacity"],
        )
        return Response(result)


class BudgetSummaryView(APIView):
    def get(self, request):
        return Response(build_snapshot(request.query_params.get("period", "current"))["budget_summary"])


class BudgetByRegionView(APIView):
    def get(self, request):
        return Response(build_snapshot(request.query_params.get("period", "current"))["budget_by_region"])


class NewsView(APIView):
    def get(self, request):
        return Response(build_snapshot(request.query_params.get("period", "current"))["news"])
