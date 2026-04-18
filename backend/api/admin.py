from django.contrib import admin

from .models import DemographicMetric, Forecast, Kindergarten, NewsItem, Recommendation, Region, School, SimulationResult


@admin.register(Region)
class RegionAdmin(admin.ModelAdmin):
    list_display = ("name", "population_total", "growth_rate", "status")
    search_fields = ("name",)


@admin.register(School)
class SchoolAdmin(admin.ModelAdmin):
    list_display = ("name", "region", "capacity", "current_load", "status")
    list_filter = ("region", "status")


@admin.register(Kindergarten)
class KindergartenAdmin(admin.ModelAdmin):
    list_display = ("name", "region", "capacity", "current_load", "status")
    list_filter = ("region", "status")


admin.site.register(DemographicMetric)
admin.site.register(Recommendation)
admin.site.register(Forecast)
admin.site.register(SimulationResult)
admin.site.register(NewsItem)
