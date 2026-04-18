from rest_framework import serializers


class SimulationInputSerializer(serializers.Serializer):
    region_id = serializers.CharField()
    object_type = serializers.ChoiceField(choices=["school", "kindergarten"])
    added_capacity = serializers.IntegerField(min_value=1)
    coordinates = serializers.ListField(
        child=serializers.FloatField(),
        required=False,
        allow_empty=False,
        min_length=2,
        max_length=2,
    )
