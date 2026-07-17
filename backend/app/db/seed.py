"""Seeds the database with realistic demo data on first run so the app is
fully explorable out of the box, with zero manual setup, for hackathon judges.
Coordinates are centered around a flood-prone coastal metro region for a
plausible, geographically coherent demo map.
"""

from app.core.security import hash_password
from app.db.database import SessionLocal
from app.db.models import (
    BlockedRoad,
    Disaster,
    Donation,
    EvacuationRoute,
    Hospital,
    MissingPerson,
    RescueTeam,
    Shelter,
    User,
    VolunteerTask,
)

BASE_LAT, BASE_LNG = 13.0827, 80.2707  # Chennai-area demo coordinates


def seed_if_empty():
    db = SessionLocal()
    try:
        if db.query(User).count() > 0:
            return  # already seeded

        _seed_users(db)
        _seed_disasters(db)
        _seed_shelters(db)
        _seed_hospitals(db)
        _seed_rescue_teams(db)
        _seed_blocked_roads(db)
        _seed_evacuation_routes(db)
        _seed_volunteer_tasks(db)
        _seed_donations(db)
        _seed_missing_persons(db)
        db.commit()
    finally:
        db.close()


def _seed_users(db):
    demo_users = [
        User(
            email="admin@genrescue.ai",
            hashed_password=hash_password("admin123"),
            full_name="Priya Sharma",
            role="admin",
            phone="+91-9800000001",
        ),
        User(
            email="volunteer@genrescue.ai",
            hashed_password=hash_password("volunteer123"),
            full_name="Arjun Mehta",
            role="volunteer",
            phone="+91-9800000002",
            skills="medical, first-aid, driving",
            lat=BASE_LAT + 0.01,
            lng=BASE_LNG + 0.01,
        ),
        User(
            email="citizen@genrescue.ai",
            hashed_password=hash_password("citizen123"),
            full_name="Kavya Reddy",
            role="citizen",
            phone="+91-9800000003",
            lat=BASE_LAT - 0.01,
            lng=BASE_LNG - 0.01,
        ),
        User(
            email="rahul.volunteer@genrescue.ai",
            hashed_password=hash_password("volunteer123"),
            full_name="Rahul Nair",
            role="volunteer",
            phone="+91-9800000004",
            skills="search-rescue, swimming, boat-operation",
            lat=BASE_LAT + 0.02,
            lng=BASE_LNG - 0.015,
        ),
        User(
            email="fatima.volunteer@genrescue.ai",
            hashed_password=hash_password("volunteer123"),
            full_name="Fatima Khan",
            role="volunteer",
            phone="+91-9800000005",
            skills="logistics, cooking, translation",
            availability="busy",
            lat=BASE_LAT - 0.02,
            lng=BASE_LNG + 0.02,
        ),
    ]
    db.add_all(demo_users)


def _seed_disasters(db):
    disasters = [
        Disaster(
            type="flood",
            title="Adyar River Overflow",
            description="Heavy monsoon rainfall has caused the Adyar river to overflow, flooding nearby residential blocks.",
            severity="critical",
            status="active",
            region="South Metro District",
            lat=BASE_LAT + 0.015,
            lng=BASE_LNG + 0.03,
            affected_population=18500,
        ),
        Disaster(
            type="fire",
            title="Industrial Warehouse Fire",
            description="A fire broke out at a textile warehouse, spreading to two adjacent structures.",
            severity="high",
            status="active",
            region="Northern Industrial Belt",
            lat=BASE_LAT - 0.04,
            lng=BASE_LNG - 0.02,
            affected_population=1200,
        ),
        Disaster(
            type="cyclone",
            title="Cyclone Nira — Landfall Warning",
            description="Cyclone Nira is expected to make landfall within 36 hours. Coastal evacuation advised.",
            severity="critical",
            status="monitoring",
            region="Coastal Delta Region",
            lat=BASE_LAT + 0.06,
            lng=BASE_LNG + 0.05,
            affected_population=42000,
        ),
        Disaster(
            type="landslide",
            title="Hill Road Landslide",
            description="Loose soil from prolonged rain caused a landslide blocking the hill access road.",
            severity="medium",
            status="active",
            region="Northern Hill District",
            lat=BASE_LAT - 0.07,
            lng=BASE_LNG + 0.04,
            affected_population=650,
        ),
        Disaster(
            type="heatwave",
            title="Prolonged Heatwave Advisory",
            description="Temperatures have exceeded 45°C for five consecutive days across the western plains.",
            severity="medium",
            status="monitoring",
            region="Western Plains",
            lat=BASE_LAT - 0.03,
            lng=BASE_LNG - 0.06,
            affected_population=95000,
        ),
    ]
    db.add_all(disasters)


def _seed_shelters(db):
    shelters = [
        Shelter(
            name="Central Community Hall Relief Camp",
            address="12 Anna Salai, South Metro District",
            lat=BASE_LAT + 0.008,
            lng=BASE_LNG + 0.02,
            capacity=500,
            occupancy=340,
            food_available=True,
            water_available=True,
            medical_available=True,
            contact="+91-4400000101",
        ),
        Shelter(
            name="Govt. Higher Secondary School Shelter",
            address="45 Mount Road",
            lat=BASE_LAT + 0.02,
            lng=BASE_LNG + 0.01,
            capacity=300,
            occupancy=290,
            food_available=True,
            water_available=False,
            medical_available=False,
            contact="+91-4400000102",
        ),
        Shelter(
            name="Riverside Sports Complex Camp",
            address="8 Riverside Avenue",
            lat=BASE_LAT + 0.025,
            lng=BASE_LNG + 0.035,
            capacity=800,
            occupancy=800,
            food_available=True,
            water_available=True,
            medical_available=True,
            contact="+91-4400000103",
        ),
        Shelter(
            name="Northern Belt Municipal Shelter",
            address="3 Factory Road",
            lat=BASE_LAT - 0.035,
            lng=BASE_LNG - 0.015,
            capacity=200,
            occupancy=80,
            food_available=True,
            water_available=True,
            medical_available=False,
            contact="+91-4400000104",
        ),
        Shelter(
            name="Hill District Relief Center",
            address="Hilltop Road Junction",
            lat=BASE_LAT - 0.06,
            lng=BASE_LNG + 0.035,
            capacity=150,
            occupancy=95,
            food_available=False,
            water_available=True,
            medical_available=True,
            contact="+91-4400000105",
        ),
    ]
    db.add_all(shelters)


def _seed_hospitals(db):
    hospitals = [
        Hospital(name="City General Hospital", address="1 Gandhi Road", lat=BASE_LAT + 0.005, lng=BASE_LNG + 0.015, beds_available=42, contact="+91-4400000201"),
        Hospital(name="Metro Trauma Center", address="22 Wall Tax Road", lat=BASE_LAT - 0.01, lng=BASE_LNG - 0.005, beds_available=15, contact="+91-4400000202"),
        Hospital(name="Riverside Medical College", address="9 Riverside Avenue", lat=BASE_LAT + 0.028, lng=BASE_LNG + 0.032, beds_available=8, contact="+91-4400000203"),
        Hospital(name="Northern Belt Clinic", address="5 Factory Road", lat=BASE_LAT - 0.033, lng=BASE_LNG - 0.018, beds_available=20, contact="+91-4400000204"),
    ]
    db.add_all(hospitals)


def _seed_rescue_teams(db):
    teams = [
        RescueTeam(name="Alpha Flood Rescue Unit", type="flood", status="deployed", members_count=6, lat=BASE_LAT + 0.012, lng=BASE_LNG + 0.028),
        RescueTeam(name="Bravo Medical Response Team", type="medical", status="available", members_count=4, lat=BASE_LAT + 0.004, lng=BASE_LNG + 0.01),
        RescueTeam(name="Charlie Fire & Hazmat Squad", type="fire", status="deployed", members_count=8, lat=BASE_LAT - 0.038, lng=BASE_LNG - 0.022),
        RescueTeam(name="Delta Search & Rescue", type="search", status="available", members_count=5, lat=BASE_LAT - 0.05, lng=BASE_LNG + 0.03),
        RescueTeam(name="Echo Boat Rescue Team", type="flood", status="available", members_count=6, lat=BASE_LAT + 0.02, lng=BASE_LNG + 0.038),
        RescueTeam(name="Foxtrot General Response Unit", type="general", status="available", members_count=4, lat=BASE_LAT - 0.01, lng=BASE_LNG - 0.01),
    ]
    db.add_all(teams)


def _seed_blocked_roads(db):
    roads = [
        BlockedRoad(
            name="Anna Salai Bridge",
            reason="Submerged under floodwater",
            coordinates=[[BASE_LAT + 0.009, BASE_LNG + 0.018], [BASE_LAT + 0.011, BASE_LNG + 0.022]],
        ),
        BlockedRoad(
            name="Mount Road Junction",
            reason="Debris from warehouse fire",
            coordinates=[[BASE_LAT - 0.036, BASE_LNG - 0.019], [BASE_LAT - 0.034, BASE_LNG - 0.016]],
        ),
        BlockedRoad(
            name="Hilltop Access Road",
            reason="Landslide debris blocking both lanes",
            coordinates=[[BASE_LAT - 0.065, BASE_LNG + 0.038], [BASE_LAT - 0.068, BASE_LNG + 0.042]],
        ),
    ]
    db.add_all(roads)


def _seed_evacuation_routes(db):
    routes = [
        EvacuationRoute(
            name="South Metro Evacuation Route A",
            coordinates=[[BASE_LAT + 0.015, BASE_LNG + 0.03], [BASE_LAT + 0.011, BASE_LNG + 0.025], [BASE_LAT + 0.008, BASE_LNG + 0.02]],
            destination_shelter_id=1,
        ),
        EvacuationRoute(
            name="Coastal Delta Evacuation Route B",
            coordinates=[[BASE_LAT + 0.06, BASE_LNG + 0.05], [BASE_LAT + 0.04, BASE_LNG + 0.04], [BASE_LAT + 0.025, BASE_LNG + 0.035]],
            destination_shelter_id=3,
        ),
    ]
    db.add_all(routes)


def _seed_volunteer_tasks(db):
    tasks = [
        VolunteerTask(volunteer_id=2, title="Distribute food packets — Central Community Hall", description="Deliver and distribute 200 food packets to flood relief camp.", required_skill="logistics", location="Central Community Hall Relief Camp", status="assigned"),
        VolunteerTask(title="First-aid support at Riverside Camp", description="Provide basic first aid and triage support for incoming evacuees.", required_skill="medical", location="Riverside Sports Complex Camp", status="open"),
        VolunteerTask(title="Boat rescue support — Adyar overflow zone", description="Assist Echo Boat Rescue Team with evacuating stranded residents.", required_skill="swimming", location="South Metro District", status="open"),
        VolunteerTask(volunteer_id=5, title="Translation support for relief coordination", description="Provide Hindi/Tamil/English translation for relief camp coordination calls.", required_skill="translation", location="Northern Belt Municipal Shelter", status="in_progress"),
    ]
    db.add_all(tasks)


def _seed_donations(db):
    donations = [
        Donation(donor_name="Sanjay Gupta", type="money", amount=5000, quantity="$5,000", status="delivered", destination="Central Community Hall Relief Camp"),
        Donation(donor_name="Lakshmi Textiles Pvt Ltd", type="clothes", quantity="500 units", status="in_transit", destination="Riverside Sports Complex Camp"),
        Donation(donor_name="Anonymous", type="food", quantity="200 kg rice, 50 kg lentils", status="delivered", destination="Central Community Hall Relief Camp"),
        Donation(donor_name="MedLife Pharmacy", type="medicine", quantity="First-aid kits x100, ORS packets x500", status="collected", destination="Hill District Relief Center"),
        Donation(donor_name="Global Relief Fund", type="money", amount=25000, quantity="$25,000", status="pledged", destination="General Fund"),
    ]
    db.add_all(donations)


def _seed_missing_persons(db):
    persons = [
        MissingPerson(name="Deepak Verma", age=34, gender="male", last_seen_location="Anna Salai Bridge area", description="Last seen wearing a blue shirt near the flooded bridge.", status="missing"),
        MissingPerson(name="Meena Iyer", age=8, gender="female", last_seen_location="Central Community Hall Relief Camp", description="Separated from family during evacuation.", status="missing"),
        MissingPerson(name="Suresh Rao", age=61, gender="male", last_seen_location="Hilltop Road Junction", description="Elderly, may need medical assistance. Found safe at Hill District Relief Center.", status="found"),
    ]
    db.add_all(persons)
