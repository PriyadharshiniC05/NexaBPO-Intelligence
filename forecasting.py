"""
Workload Forecasting Module
Uses Linear Regression on historical call volume data to predict future load.
"""
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import PolynomialFeatures
from datetime import datetime, timedelta
from typing import List, Dict


def generate_forecast(historical_data: List[Dict]) -> List[Dict]:
    """
    Given historical daily call volumes, predict next 7 days.
    historical_data: [{"date": "2024-01-01", "calls": 120}, ...]
    """
    if len(historical_data) < 3:
        return _fallback_forecast()

    df = pd.DataFrame(historical_data)
    df['date'] = pd.to_datetime(df['date'])
    df = df.sort_values('date').reset_index(drop=True)
    df['day_index'] = range(len(df))
    df['day_of_week'] = df['date'].dt.dayofweek
    df['is_weekend'] = df['day_of_week'].isin([5, 6]).astype(int)

    X = df[['day_index', 'day_of_week', 'is_weekend']].values
    y = df['calls'].values

    poly = PolynomialFeatures(degree=2, include_bias=False)
    X_poly = poly.fit_transform(X)
    model = LinearRegression()
    model.fit(X_poly, y)

    last_idx = len(df)
    forecasts = []
    last_date = df['date'].iloc[-1]

    for i in range(7):
        future_date = last_date + timedelta(days=i + 1)
        dow = future_date.weekday()
        is_wknd = 1 if dow in [5, 6] else 0
        X_future = np.array([[last_idx + i, dow, is_wknd]])
        X_future_poly = poly.transform(X_future)
        predicted = max(0, int(model.predict(X_future_poly)[0]))

        # Capacity: assume 100 calls = 100% (adjust per org)
        capacity_pct = min(round((predicted / 200) * 100, 1), 120)

        # Confidence decreases over horizon
        confidence = max(0.6, 0.95 - (i * 0.05))

        forecasts.append({
            "date": future_date.strftime("%Y-%m-%d"),
            "day_label": future_date.strftime("%a"),
            "predicted_calls": predicted,
            "load_percentage": capacity_pct,
            "confidence": round(confidence, 2),
            "risk_level": _classify_risk(capacity_pct),
        })

    return forecasts


def forecast_hourly_today(historical_hourly: List[Dict]) -> List[Dict]:
    """
    Predict remaining hours of today based on current patterns.
    """
    current_hour = datetime.now().hour
    hours = list(range(8, 20))  # 8 AM to 8 PM
    baseline = [30, 45, 70, 90, 110, 95, 85, 100, 115, 105, 80, 50]

    result = []
    for i, h in enumerate(hours):
        actual = next((d['count'] for d in historical_hourly if d.get('hour') == h), None)
        predicted = baseline[i]
        result.append({
            "hour": f"{h:02d}:00",
            "label": f"{h % 12 or 12}{'AM' if h < 12 else 'PM'}",
            "calls": actual if actual is not None else predicted,
            "is_actual": actual is not None,
            "is_peak": predicted >= 100,
        })
    return result


def _classify_risk(load_pct: float) -> str:
    if load_pct >= 95:
        return "critical"
    elif load_pct >= 80:
        return "high"
    elif load_pct >= 60:
        return "medium"
    return "low"


def _fallback_forecast() -> List[Dict]:
    """Default forecast when not enough historical data."""
    base_calls = [120, 135, 150, 175, 160, 80, 60]
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    forecasts = []
    today = datetime.now()
    for i, (calls, day) in enumerate(zip(base_calls, days)):
        future = today + timedelta(days=i + 1)
        load = round((calls / 200) * 100, 1)
        forecasts.append({
            "date": future.strftime("%Y-%m-%d"),
            "day_label": day,
            "predicted_calls": calls,
            "load_percentage": load,
            "confidence": 0.70,
            "risk_level": _classify_risk(load),
        })
    return forecasts
