from unittest import TestCase

import caniglass as cg


class CatalogTest(TestCase):
    def test_isolation(self):
        cell = cg.get_capability("mentra-live", "camera_photo")
        cell["facts"].clear()
        self.assertTrue(cg.get_capability("mentra-live", "camera_photo")["facts"])
        self.assertIn("CC BY", cg.get_metadata()["attribution"])

    def test_invalid_input(self):
        for needs in ([], "motion", ["input", "input"], ["display_pixels"], [{}]):
            with self.assertRaises(ValueError):
                cg.compare_devices(needs)
        with self.assertRaises(ValueError):
            cg.get_capability("unknown", "motion")

    def test_all_rows(self):
        for device in cg.list_devices():
            for question in cg.list_questions():
                cell = cg.get_capability(device["id"], question["id"])
                self.assertTrue(cell["summary"])
