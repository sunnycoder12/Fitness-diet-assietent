import pytest
from fastapi.testclient import TestClient
from app.main import app

@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c

def test_health_endpoint(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["app"] == "FitGenie AI"

def test_demo_user_login(client):
    response = client.post(
        "/api/auth/login",
        json={"email": "demo@fitgenie.ai", "password": "password123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "demo@fitgenie.ai"

def test_dashboard_authenticated(client):
    login_resp = client.post(
        "/api/auth/login",
        json={"email": "demo@fitgenie.ai", "password": "password123"}
    )
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    dash_resp = client.get("/api/dashboard", headers=headers)
    assert dash_resp.status_code == 200
    data = dash_resp.json()
    assert data["has_profile"] is True
    assert data["metrics"]["bmi"] > 0
    assert data["metrics"]["target_calories"] > 0
    assert len(data["recent_progress"]) > 0

def test_chat_interaction(client):
    login_resp = client.post(
        "/api/auth/login",
        json={"email": "demo@fitgenie.ai", "password": "password123"}
    )
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    chat_resp = client.post(
        "/api/chat",
        headers=headers,
        json={"message": "Suggest a high-protein vegetarian meal."}
    )
    assert chat_resp.status_code == 200
    data = chat_resp.json()
    assert "response" in data
    assert len(data["response"]) > 20

def test_generate_report(client):
    login_resp = client.post(
        "/api/auth/login",
        json={"email": "demo@fitgenie.ai", "password": "password123"}
    )
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    rep_resp = client.post(
        "/api/reports/generate",
        headers=headers,
        json={"title": "Test Fitness Report"}
    )
    assert rep_resp.status_code == 200
    data = rep_resp.json()
    assert "file_path" in data
    assert data["file_path"].endswith(".pdf")
