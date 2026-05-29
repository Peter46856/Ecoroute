from fastapi import FastAPI
from .social import router as social_router
from .models import VEHICLE_PROFILES

from .routing import calculate_energy_consumption, joules_to_fuel

from .utils import get_route_details

import math
from fastapi.middleware.cors import CORSMiddleware



app = FastAPI(title="EcoRoute API")





origins = [

    "http://localhost:5173",  # Your React/Vite dev server

    "http://127.0.0.1:5173",

]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,            # Allows your React dev server
    allow_credentials=True,
    allow_methods=["*"],              # Allows GET, POST, etc.
    allow_headers=["*"],              # Allows all headers
)

app.include_router(social_router)

def haversine_distance(lat1, lon1, lat2, lon2):

    R = 6371000  # Radius of Earth in meters

    phi1, phi2 = math.radians(lat1), math.radians(lat2)

    dphi = math.radians(lat2 - lat1)

    dlambda = math.radians(lon2 - lon1)

    a = math.sin(dphi / 2)**2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2)**2

    return R * (2 * math.atan2(math.sqrt(a), math.sqrt(1 - a)))



def normalize_gps(val):

    """Fixes library precision/decimal bugs."""

    while abs(val) > 180: val /= 10

    return val



@app.get("/route-compare")

def compare_routes(vehicle: str, start_lon: float, start_lat: float, end_lon: float, end_lat: float):

    if vehicle not in VEHICLE_PROFILES:

        return {"error": "Vehicle profile not found"}



    # 1. Fetch ALL available routes from utils.py

    routes_data = get_route_details([start_lon, start_lat], [end_lon, end_lat])

    if not routes_data:

        return {"error": "Could not fetch routes from ORS"}



    comparison_results = []



    # 2. Process each route individually

    for index, route in enumerate(routes_data):

        coords = route['coords']

        total_energy_j = 0

        total_climb_m = 0

        actual_dist_m = 0



        for i in range(len(coords) - 1):

            p1, p2 = coords[i], coords[i+1]

           

            # Identify Lat/Lon by magnitude

            if abs(p1[0]) > abs(p1[1]):

                lon1, lat1 = normalize_gps(p1[0]), normalize_gps(p1[1])

                lon2, lat2 = normalize_gps(p2[0]), normalize_gps(p2[1])

            else:

                lat1, lon1 = normalize_gps(p1[0]), normalize_gps(p1[1])

                lat2, lon2 = normalize_gps(p2[0]), normalize_gps(p2[1])



            step_dist = haversine_distance(lat1, lon1, lat2, lon2)

           

            # Thesis Filter

            if step_dist < 0.5 or step_dist > 150:

                continue

               

            actual_dist_m += step_dist



            # Elevation gain

            if len(p1) >= 3 and len(p2) >= 3:

                change = p2[2] - p1[2]

                if 0 < change < 50:

                    total_climb_m += change

                    seg_elev_gain = change

                else:

                    seg_elev_gain = 0

            else:

                seg_elev_gain = 0



            # Energy calculation (using your physics logic)

            total_energy_j += calculate_energy_consumption(vehicle, step_dist, seg_elev_gain, speed_mps=13.89)



        # 3. Data for this specific route

        fuel_val = joules_to_fuel(total_energy_j, VEHICLE_PROFILES[vehicle].fuel_type)

        unit = "kWh" if VEHICLE_PROFILES[vehicle].fuel_type == "EV" else "Liters"

        dist_km = actual_dist_m / 1000

        """

        comparison_results.append({

            "route_id": index,

            "coords": coords, # Add this so React-Leaflet can draw it!

           

            "is_fastest": index == 0, # ORS usually returns the fastest route first

            "distance_km": round(dist_km, 2),

            "total_climb_m": round(total_climb_m, 2),

            "time_mins": round(route['total_duration'] / 60, 2),

            "energy_joules": round(total_energy_j, 2),

            "fuel_estimate": f"{round(fuel_val, 4)} {unit}",

            "raw_fuel": fuel_val

        })

        """

        comparison_results.append({

            "route_id": index,

            "coords": [[normalize_gps(p[1]), normalize_gps(p[0])] for p in coords], # Clean coords for Leaflet

            "is_fastest": index == 0,

            "distance_km": round(dist_km, 2),

            "total_climb_m": round(total_climb_m, 2),

            "time_mins": round(route['total_duration'] / 60, 2),

            "energy_joules": round(total_energy_j, 2),

            "fuel_estimate": f"{round(fuel_val, 4)} {unit}",

            "raw_fuel": fuel_val

        })



    # 4. Identify the Eco-Winner (minimum fuel consumption)

    eco_winner = min(comparison_results, key=lambda x: x['raw_fuel'])

   

    # Tag the winner

    for res in comparison_results:

        res["is_eco_friendly"] = (res["route_id"] == eco_winner["route_id"])



    return {

        "vehicle": VEHICLE_PROFILES[vehicle].name,

        "routes": comparison_results

    }