from django.db import models


class Region(models.Model):
    STATUS_CHOICES = [
        ("normal", "Норма"),
        ("risk", "Риск"),
        ("critical", "Критично"),
    ]

    name = models.CharField(max_length=120, unique=True)
    population_total = models.PositiveIntegerField(default=0)
    child_population_total = models.PositiveIntegerField(default=0)
    child_population_school = models.PositiveIntegerField(default=0)
    child_population_preschool = models.PositiveIntegerField(default=0)
    growth_rate = models.DecimalField(max_digits=6, decimal_places=4, default=0)
    geometry = models.JSONField(default=dict, blank=True)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default="normal")

    def __str__(self) -> str:
        return self.name


class DemographicMetric(models.Model):
    AGE_GROUP_CHOICES = [
        ("0-1", "0-1"),
        ("1-3", "1-3"),
        ("3-6", "3-6"),
        ("7-10", "7-10"),
        ("11-14", "11-14"),
        ("15-17", "15-17"),
    ]

    region = models.ForeignKey(Region, on_delete=models.CASCADE, related_name="demographic_metrics")
    year = models.PositiveIntegerField()
    birth_rate = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    migration_rate = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    age_group = models.CharField(max_length=16, choices=AGE_GROUP_CHOICES)
    child_count = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["year", "region__name", "age_group"]


class School(models.Model):
    TYPE_CHOICES = [
        ("public", "Государственная"),
        ("private", "Частная"),
    ]

    region = models.ForeignKey(Region, on_delete=models.CASCADE, related_name="schools")
    name = models.CharField(max_length=160)
    latitude = models.FloatField()
    longitude = models.FloatField()
    capacity = models.PositiveIntegerField(default=0)
    current_load = models.PositiveIntegerField(default=0)
    type = models.CharField(max_length=16, choices=TYPE_CHOICES, default="public")
    status = models.CharField(max_length=16, default="normal")

    def __str__(self) -> str:
        return self.name


class Kindergarten(models.Model):
    region = models.ForeignKey(Region, on_delete=models.CASCADE, related_name="kindergartens")
    name = models.CharField(max_length=160)
    latitude = models.FloatField()
    longitude = models.FloatField()
    capacity = models.PositiveIntegerField(default=0)
    current_load = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=16, default="normal")

    def __str__(self) -> str:
        return self.name


class Recommendation(models.Model):
    PRIORITY_CHOICES = [
        ("high", "Высокий"),
        ("medium", "Средний"),
        ("low", "Низкий"),
    ]

    region = models.ForeignKey(Region, on_delete=models.CASCADE, related_name="recommendations")
    object_type = models.CharField(max_length=24)
    required_count = models.PositiveIntegerField(default=0)
    required_capacity = models.PositiveIntegerField(default=0)
    overload_percent = models.FloatField(default=0)
    reason_text = models.TextField()
    priority = models.CharField(max_length=16, choices=PRIORITY_CHOICES, default="medium")
    estimated_cost = models.BigIntegerField(default=0)
    latitude = models.FloatField()
    longitude = models.FloatField()


class Forecast(models.Model):
    PERIOD_CHOICES = [
        ("current", "Сейчас"),
        ("1y", "Через 1 год"),
        ("5y", "Через 5 лет"),
        ("10y", "Через 10 лет"),
    ]

    region = models.ForeignKey(Region, on_delete=models.CASCADE, related_name="forecasts")
    year = models.PositiveIntegerField()
    period = models.CharField(max_length=16, choices=PERIOD_CHOICES)
    projected_school_demand = models.PositiveIntegerField(default=0)
    projected_preschool_demand = models.PositiveIntegerField(default=0)
    projected_overload_school = models.FloatField(default=0)
    projected_overload_preschool = models.FloatField(default=0)


class SimulationResult(models.Model):
    region = models.ForeignKey(Region, on_delete=models.CASCADE, related_name="simulation_results")
    object_type = models.CharField(max_length=24)
    added_capacity = models.PositiveIntegerField(default=0)
    before_overload = models.FloatField(default=0)
    after_overload = models.FloatField(default=0)
    estimated_cost = models.BigIntegerField(default=0)
    conclusion = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)


class NewsItem(models.Model):
    title = models.CharField(max_length=240)
    source = models.CharField(max_length=120)
    published_at = models.DateField()
    summary = models.TextField()
    url = models.URLField(blank=True)

    class Meta:
        ordering = ["-published_at"]

    def __str__(self) -> str:
        return self.title
