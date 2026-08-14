import json
import unittest
from fastapi.testclient import TestClient
from main import app

class TestTenderAgentAPI(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_case_1_health_check(self):
        """
        Test Case 1: Health check returns standard healthy markers and DB metrics.
        """
        response = self.client.get("/health")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "healthy")
        self.assertIn("chromadb", data)
        self.assertIn("gemini_api_key_configured", data)

    def test_case_2_invalid_process_id(self):
        """
        Test Case 2: Accessing processed summary for a non-existent ID raises a 404 error.
        """
        response = self.client.get("/summary/non_existent_tender_9999")
        self.assertEqual(response.status_code, 404)
        self.assertIn("detail", response.json())

    def test_case_3_compare_validation(self):
        """
        Test Case 3: Comparing less than two tenders returns a 400 validation error.
        """
        response = self.client.post("/compare", json={"tender_ids": ["tender_1"]})
        self.assertEqual(response.status_code, 400)
        self.assertIn("detail", response.json())

    def test_case_4_chat_empty_db(self):
        """
        Test Case 4: Sending query for an un-indexed tender returns a safe fallback message.
        """
        payload = {
            "tender_id": "missing_tender",
            "message": "What is the EMD amount?",
            "history": []
        }
        response = self.client.post("/chat", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("answer", data)
        self.assertIn("citations", data)
        self.assertEqual(len(data["citations"]), 0)

    def test_case_5_process_invalid_id(self):
        """
        Test Case 5: Processing a non-existent PDF returns a 404 error.
        """
        response = self.client.post("/process/invalid_id_code")
        self.assertEqual(response.status_code, 404)
        self.assertIn("detail", response.json())

if __name__ == "__main__":
    unittest.main()
