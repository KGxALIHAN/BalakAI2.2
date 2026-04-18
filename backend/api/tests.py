import json

from django.test import TestCase


class ApiSmokeTests(TestCase):
    def test_health(self):
        response = self.client.get("/api/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ok")

    def test_dashboard_summary(self):
        response = self.client.get("/api/dashboard/summary", {"period": "5y"})

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["period"], "5y")
        self.assertIn("recommendations", payload)
        self.assertIn("data_sources", payload)

    def test_simulation(self):
        response = self.client.post(
            "/api/simulate?period=5y",
            data=json.dumps(
                {
                    "region_id": "alamedin",
                    "object_type": "school",
                    "added_capacity": 600,
                }
            ),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertIn("before_overload", payload)
        self.assertIn("after_overload", payload)
        self.assertIn("before_load_pct", payload)
        self.assertIn("after_load_pct", payload)

    def test_map_objects_filters_and_contract(self):
        response = self.client.get(
            "/api/map/objects",
            {
                "type": "school",
                "status": "critical",
            },
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertGreater(len(payload), 0)
        first_item = payload[0]
        self.assertEqual(first_item["type"], "school")
        self.assertEqual(first_item["status"], "critical")
        self.assertIn("address", first_item)
        self.assertIn("district", first_item)
        self.assertIn("load_percent", first_item)
        self.assertIn("is_estimated", first_item)
