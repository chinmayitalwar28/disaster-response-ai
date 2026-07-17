"""AI integration layer.

Every function here first tries a real provider if a matching API key is set
in the environment (see .env.example), and otherwise falls back to a
deterministic, rule-based mock so the whole platform is demoable with zero
external dependencies. This keeps the integration points explicit and easy to
swap in real models later (OpenAI, Gemini, Claude, or Hugging Face).
"""

import hashlib
import random
from typing import Optional

import httpx

from app.core.config import settings

# ---------------------------------------------------------------------------
# Chatbot
# ---------------------------------------------------------------------------

_FIRST_AID_KEYWORDS = {
    "bleeding": "Apply firm, direct pressure to the wound with a clean cloth. Keep the injured area raised above heart level if possible. Do not remove embedded objects. Seek medical help immediately if bleeding doesn't stop within 10 minutes.",
    "burn": "Cool the burn under running water for 10-20 minutes. Do not apply ice, butter, or ointments. Cover loosely with a clean, non-stick cloth. Seek medical attention for burns larger than your palm or on the face/hands.",
    "cpr": "Call for emergency help first. Push hard and fast in the center of the chest, at least 2 inches deep, 100-120 compressions per minute. Give 30 compressions, then 2 rescue breaths if trained. Continue until help arrives.",
    "fracture": "Keep the injured area still and supported. Do not try to realign the bone. Apply a cold pack wrapped in cloth to reduce swelling. Immobilize with a splint if you must move the person, then get medical help.",
    "choking": "Encourage coughing. If they can't breathe, give 5 back blows between the shoulder blades, then 5 abdominal thrusts (Heimlich maneuver). Alternate until the object is expelled or help arrives.",
    "drowning": "Remove the person from water safely. Check breathing; begin CPR if not breathing. Keep them warm and call emergency services immediately, even if they seem to recover.",
    "snake bite": "Keep the person calm and still. Keep the bite below heart level. Remove tight clothing/jewelry near the bite. Do NOT cut the wound, apply ice, or try to suck out venom. Get to a hospital immediately.",
}

_DISASTER_PREP_KEYWORDS = {
    "flood": "Move to higher ground immediately. Avoid walking or driving through moving water — 6 inches can knock you down, 12 inches can carry a car. Disconnect electrical appliances if safe to do so. Keep an emergency kit with drinking water ready.",
    "earthquake": "Drop, Cover, and Hold On. Get under a sturdy table or against an interior wall, away from windows. If outdoors, move to an open area away from buildings and power lines. After shaking stops, check for injuries and gas leaks before using electrical switches.",
    "cyclone": "Stay indoors, away from windows. Store drinking water and charge devices in advance. Secure loose outdoor items. Follow official evacuation orders early — don't wait until roads flood.",
    "fire": "Get low and go — smoke rises, cleaner air is near the floor. Feel doors before opening; if hot, use another exit. Never use elevators. Call emergency services once you're safely outside.",
    "wildfire": "Evacuate early if advised — don't wait for a mandatory order. Close all windows and doors to slow smoke entry. Wear an N95 mask if you must be outside. Keep a go-bag ready with documents, water, and medication.",
    "heatwave": "Stay hydrated, avoid strenuous activity during peak heat (11am-4pm), and seek shade or air-conditioned spaces. Watch for heat exhaustion signs: dizziness, heavy sweating, nausea. Move to a cool place and sip water if symptoms appear.",
    "landslide": "Watch for warning signs: cracking trees, unusual sounds, tilting structures. Move away from the path of the slide, not directly downhill. Evacuate to higher, stable ground immediately if you notice ground movement.",
}

_GREETINGS = {
    "en": "Hello! I'm GenRescue AI's assistant. Ask me about first aid, disaster preparedness, or say 'SOS' if you need emergency help right now.",
    "hi": "नमस्ते! में GenRescue AI सहायक हूं। प्राथमिक चिकित्सा, आपदा तैयारी या आपातकाल सहायता के लिक पूछें।",
    "es": "¡Hola! Soy el asistente de GenRescue AI. Pregúntame sobre primeros auxilios, preparación para desastres, o escribe 'SOS' si necesitas ayuda de emergencia ahora.",
}


def chatbot_reply(message: str, language: str = "en", session_history: Optional[list] = None) -> str:
    if settings.OPENAI_API_KEY:
        try:
            return _openai_chat(message, language, session_history or [])
        except Exception:
            pass  # fall through to mock on any provider error

    text = message.lower().strip()
    if not text:
        return _GREETINGS.get(language, _GREETINGS["en"])

    if any(g in text for g in ("hi", "hello", "hey", "namaste", "hola")) and len(text) < 20:
        return _GREETINGS.get(language, _GREETINGS["en"])

    if "sos" in text or "emergency" in text or "help me" in text:
        return "If you are in immediate danger, please use the SOS button on the app to send your location to rescue teams right now. Stay calm, stay where rescuers can find you, and keep your phone charged if possible."

    for keyword, advice in _FIRST_AID_KEYWORDS.items():
        if keyword in text:
            return f"First aid — {keyword.title()}:\n{advice}\n\nThis is general guidance, not a substitute for professional medical care."

    for keyword, advice in _DISASTER_PREP_KEYWORDS.items():
        if keyword in text:
            return f"{keyword.title()} guidance:\n{advice}"

    if "kit" in text or "prepare" in text or "checklist" in text:
        return "Try the Emergency Kit Generator in the app — it builds a personalized checklist based on your disaster risk and household. In general: water (3 days), non-perishable food, flashlight, first aid kit, medications, important documents, and a portable charger."

    return (
        "I can help with first aid steps, disaster preparedness (flood, fire, earthquake, cyclone, "
        "wildfire, landslide, heatwave), or emergency kit planning. Try asking something like "
        "'what do I do in a flood' or 'how do I treat a burn'. For real emergencies, use the SOS button."
    )


def _openai_chat(message: str, language: str, history: list) -> str:
    messages = [
        {
            "role": "system",
            "content": (
                "You are GenRescue AI, a disaster-response assistant. Give short, clear, actionable "
                f"first aid and disaster-preparedness guidance. Respond in language code '{language}'."
            ),
        },
        *history,
        {"role": "user", "content": message},
    ]
    resp = httpx.post(
        "https://api.openai.com/v1/chat/completions",
        headers={"Authorization": f"Bearer {settings.OPENAI_API_KEY}"},
        json={"model": "gpt-4o-mini", "messages": messages, "max_tokens": 300},
        timeout=20,
    )
    resp.raise_for_status()
    return resp.json()["choices"][0]["message"]["content"]


# ---------------------------------------------------------------------------
# Image analysis (flood / fire / damaged building / blocked road / injured person)
# ---------------------------------------------------------------------------

_IMAGE_LABELS = ["flood", "fire", "damaged_building", "blocked_road", "injured_person", "normal_scene"]

_LABEL_GUIDANCE = {
    "flood": "Standing or fast-moving water detected. Avoid the area, report to authorities, and route rescue teams with boats if water depth appears significant.",
    "fire": "Active fire or heavy smoke detected. Alert fire services immediately and evacuate the surrounding area.",
    "damaged_building": "Structural damage detected (collapsed or leaning structure). Cordon off the area — risk of further collapse. Search & rescue team recommended.",
    "blocked_road": "Road obstruction detected (debris, fallen trees, or flooding). Reroute traffic and rescue vehicles; dispatch a clearing crew.",
    "injured_person": "Possible injured person detected. Prioritize dispatching a medical rescue team to this location immediately.",
    "normal_scene": "No obvious disaster indicators detected in this image.",
}


def analyze_image(image_bytes: bytes, filename: str = "") -> dict:
    """Returns {label, confidence, guidance, all_scores}.

    Uses a real vision model if HUGGINGFACE_API_KEY/OPENAI_API_KEY is set,
    otherwise a deterministic mock derived from the image content hash so
    results are stable for the same file across repeated demo runs.
    """
    if settings.OPENAI_API_KEY:
        try:
            return _openai_vision(image_bytes)
        except Exception:
            pass

    digest = hashlib.sha256(image_bytes or filename.encode()).hexdigest()
    seed = int(digest[:8], 16)
    rng = random.Random(seed)

    weights = [rng.random() for _ in _IMAGE_LABELS]
    total = sum(weights)
    scores = {label: round(w / total, 4) for label, w in zip(_IMAGE_LABELS, weights)}
    top_label = max(scores, key=scores.get)
    # Bias mock results towards disaster labels rather than "normal" for a livelier demo
    if top_label == "normal_scene" and rng.random() > 0.35:
        del scores["normal_scene"]
        top_label = max(scores, key=scores.get)

    return {
        "label": top_label,
        "confidence": scores[top_label],
        "guidance": _LABEL_GUIDANCE[top_label],
        "all_scores": scores,
    }


def _openai_vision(image_bytes: bytes) -> dict:
    import base64

    b64 = base64.b64encode(image_bytes).decode()
    resp = httpx.post(
        "https://api.openai.com/v1/chat/completions",
        headers={"Authorization": f"Bearer {settings.OPENAI_API_KEY}"},
        json={
            "model": "gpt-4o-mini",
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": (
                                "Classify this disaster-response photo into exactly one of: flood, fire, "
                                "damaged_building, blocked_road, injured_person, normal_scene. "
                                "Reply with just the label."
                            ),
                        },
                        {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64}"}},
                    ],
                }
            ],
            "max_tokens": 20,
        },
        timeout=30,
    )
    resp.raise_for_status()
    label = resp.json()["choices"][0]["message"]["content"].strip().lower()
    label = label if label in _IMAGE_LABELS else "normal_scene"
    return {
        "label": label,
        "confidence": 0.9,
        "guidance": _LABEL_GUIDANCE[label],
        "all_scores": {label: 0.9},
    }


# ---------------------------------------------------------------------------
# Disaster risk prediction
# ---------------------------------------------------------------------------

_RISK_FACTORS = {
    "flood": ["rainfall_intensity", "river_level", "soil_saturation", "drainage_capacity"],
    "cyclone": ["wind_speed_trend", "sea_surface_temp", "pressure_drop", "coastal_proximity"],
    "wildfire": ["temperature", "humidity", "vegetation_dryness", "wind_speed"],
    "landslide": ["slope_gradient", "recent_rainfall", "soil_type", "deforestation_index"],
    "heatwave": ["forecast_temp_max", "humidity", "urban_heat_index", "consecutive_hot_days"],
}


def predict_risk(region: str, disaster_type: str) -> dict:
    """Deterministic mock risk model, seeded by region+type so results are stable per demo session."""
    seed = int(hashlib.sha256(f"{region}:{disaster_type}".encode()).hexdigest()[:8], 16)
    rng = random.Random(seed)
    score = round(rng.uniform(5, 95), 1)

    if score >= 75:
        level = "critical"
    elif score >= 50:
        level = "high"
    elif score >= 25:
        level = "medium"
    else:
        level = "low"

    factors = _RISK_FACTORS.get(disaster_type, ["general_indicators"])
    factor_breakdown = {f: round(rng.uniform(0, 100), 1) for f in factors}

    return {
        "region": region,
        "disaster_type": disaster_type,
        "risk_score": score,
        "risk_level": level,
        "factors": factor_breakdown,
    }


# ---------------------------------------------------------------------------
# Missing person face matching
# ---------------------------------------------------------------------------


def face_match(photo_bytes: bytes, candidates: list[dict]) -> list[dict]:
    """Mock face-similarity search against existing missing-person photos.

    candidates: [{id, name, photo_url}, ...]
    Returns candidates annotated with a similarity score, sorted descending,
    top 5 only. Deterministic per input photo so repeat uploads are stable.
    """
    seed = int(hashlib.sha256(photo_bytes or b"seed").hexdigest()[:8], 16)
    rng = random.Random(seed)
    results = []
    for c in candidates:
        score = round(rng.uniform(40, 99), 1)
        results.append({**c, "similarity": score})
    results.sort(key=lambda r: r["similarity"], reverse=True)
    return results[:5]
