import requests
import os
import polyline
from dotenv import load_dotenv

# 1. Load the .env file
load_dotenv()

# 2. Get the API Key
ORS_API_KEY = os.getenv("ORS_API_KEY")
# Note: Using the /geojson endpoint makes it easier to handle multiple features (routes)
ORS_BASE_URL = "https://api.openrouteservice.org/v2/directions/driving-car/geojson"

def get_route_details(start_coords, end_coords):
    """
    Fetches multiple route alternatives and decodes polylines.
    start_coords: [longitude, latitude]
    end_coords: [longitude, latitude]
    """
    if not ORS_API_KEY:
        print("DEBUG ERROR: ORS_API_KEY is not found in your .env file!")
        return None

    # Standardize headers (using Bearer prefix is the modern ORS standard)
    headers = {
        'Authorization': ORS_API_KEY if "Bearer" in ORS_API_KEY else f"Bearer {ORS_API_KEY}",
        'Content-Type': 'application/json; charset=utf-8',
        'Accept': 'application/json, application/geo+json'
    }
    
    # Updated body to request alternatives
    body = {
        "coordinates": [start_coords, end_coords],
        "elevation": True,
        "instructions": False,
        "alternative_routes": {
            "target_count": 3,    # Request up to 3 routes
            "share_factor": 0.6   # How different the routes should be
        }
    }

    try:
        response = requests.post(ORS_BASE_URL, json=body, headers=headers)
        print(f"DEBUG: Requesting Multi-Route from {start_coords} to {end_coords}")
        print(f"DEBUG: ORS Status Code: {response.status_code}")

        if response.status_code == 200:
            data = response.json()
            all_routes = []
            
            # ORS /geojson endpoint returns routes inside 'features'
            for feature in data['features']:
                # The coordinates in GeoJSON 'geometry' are ALREADY decoded as [lon, lat, elev]
                # However, if ORS returns a string 'geometry', we decode it:
                geometry = feature['geometry']
                
                if geometry['type'] == 'LineString':
                    # If ORS sends raw coordinates in GeoJSON format:
                    coords = geometry['coordinates']
                else:
                    # Fallback if it sends an encoded string
                    coords = polyline.decode(geometry, precision=5)
                
                summary = feature['properties']['summary']
                
                all_routes.append({
                    "coords": coords, 
                    "total_dist": summary['distance'],
                    "total_duration": summary['duration']
                })
            
            return all_routes # Now returns a LIST of routes
        
        else:
            print(f"DEBUG: ORS Error Response: {response.text}")
            return None

    except Exception as e:
        print(f"DEBUG: Connection Error: {str(e)}")
        return None