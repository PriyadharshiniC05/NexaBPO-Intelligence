"""
Auto Ticket Routing Module
Routes tickets to the best available agent based on:
  - Skill/category match
  - Current workload
  - Performance score
  - Availability status
"""
from typing import List, Dict, Optional
import numpy as np


# Category → required skills mapping
CATEGORY_SKILLS = {
    "technical":      ["technical", "it", "software", "api", "bug", "system"],
    "billing":        ["billing", "invoice", "payment", "finance", "account"],
    "account":        ["account", "login", "password", "access", "profile"],
    "complaint":      ["complaint", "escalation", "supervisor", "urgent", "refund"],
    "general":        ["general", "query", "information", "help", "support"],
    "network":        ["network", "connectivity", "vpn", "internet", "firewall"],
}


def route_ticket(ticket: Dict, available_agents: List[Dict]) -> Optional[Dict]:
    """
    Route a ticket to the best agent.
    
    ticket: {
        "id": 1, "title": "...", "description": "...",
        "priority": "high", "category": "technical"
    }
    available_agents: [{
        "id": 1, "name": "Priya", "department": "Technical",
        "quality_score": 92, "current_tickets": 3,
        "status": "online", "skills": ["technical", "network"]
    }]
    
    Returns: best matched agent dict or None
    """
    if not available_agents:
        return None

    online_agents = [a for a in available_agents if a.get("status") in ["online", "available"]]
    if not online_agents:
        online_agents = available_agents  # fallback to all

    category = ticket.get("category", "general").lower()
    required_skills = CATEGORY_SKILLS.get(category, CATEGORY_SKILLS["general"])
    priority = ticket.get("priority", "medium")

    scored = []
    for agent in online_agents:
        score = 0.0
        agent_skills = [s.lower() for s in agent.get("skills", [agent.get("department", "")])]

        # Skill match (40% weight)
        skill_matches = sum(1 for s in required_skills if any(s in skill for skill in agent_skills))
        skill_score = (skill_matches / max(len(required_skills), 1)) * 40
        score += skill_score

        # Performance quality score (30% weight)
        quality = agent.get("quality_score", 70)
        score += (quality / 100) * 30

        # Workload balance (20% weight) — fewer tickets = higher score
        current_load = agent.get("current_tickets", 0)
        max_load = 10
        load_score = max(0, (1 - current_load / max_load)) * 20
        score += load_score

        # Priority bonus — critical tickets go to senior agents (10% weight)
        if priority in ["high", "critical"] and quality >= 85:
            score += 10

        scored.append({**agent, "_routing_score": round(score, 2)})

    best = max(scored, key=lambda x: x["_routing_score"])
    confidence = best["_routing_score"] / 100

    return {
        "agent_id": best["id"],
        "agent_name": best["name"],
        "confidence": round(confidence, 2),
        "routing_reason": _explain_routing(best, required_skills, priority),
    }


def bulk_route_tickets(unassigned_tickets: List[Dict], available_agents: List[Dict]) -> List[Dict]:
    """Route multiple tickets at once, tracking agent load."""
    results = []
    agent_load = {a["id"]: a.get("current_tickets", 0) for a in available_agents}

    for ticket in unassigned_tickets:
        # Update available agents with current load
        for agent in available_agents:
            agent["current_tickets"] = agent_load.get(agent["id"], 0)

        result = route_ticket(ticket, available_agents)
        if result:
            agent_load[result["agent_id"]] = agent_load.get(result["agent_id"], 0) + 1
            results.append({
                "ticket_id": ticket["id"],
                "ticket_number": ticket.get("ticket_number"),
                **result,
            })

    return results


def _explain_routing(agent: Dict, required_skills: List[str], priority: str) -> str:
    reasons = []
    agent_skills = [s.lower() for s in agent.get("skills", [agent.get("department", "")])]
    matched = [s for s in required_skills if any(s in skill for skill in agent_skills)]
    if matched:
        reasons.append(f"Skill match ({', '.join(matched[:2])})")
    if agent.get("quality_score", 0) >= 85:
        reasons.append(f"High performer ({agent['quality_score']:.0f}%)")
    load = agent.get("current_tickets", 0)
    if load <= 3:
        reasons.append(f"Low workload ({load} tickets)")
    if priority in ["high", "critical"]:
        reasons.append("Priority escalation")
    return " | ".join(reasons) if reasons else "Best available agent"
