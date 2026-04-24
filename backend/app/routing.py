import math
from .models import VEHICLE_PROFILES




def calculate_energy_consumption(vehicle_key, distance_m, elevation_gain_m, speed_mps=13.89):
    v = VEHICLE_PROFILES.get(vehicle_key)
    if not v or distance_m < 0.1:
        return 0
    
    # 1. Rolling Resistance (The force of tires on road)
    # F = m * g * Crr
    f_rolling = v.mass * 9.81 * v.rolling_res
    
    # 2. Aerodynamic Drag (The force of air)
    # F = 0.5 * 1.225 * Cd * A * v^2
    f_drag = 0.5 * 1.225 * v.drag_coef * v.frontal_area * (speed_mps**2)
    
    # 3. Grade Force (The force of the hill)
    # Only calculate if there is an actual slope
    f_gravity = 0
    if abs(elevation_gain_m) > 0.01:
        grade = elevation_gain_m / distance_m
        theta = math.atan(grade)
        f_gravity = v.mass * 9.81 * math.sin(theta)
    
    # Total Force in Newtons
    f_total = f_rolling + f_drag + f_gravity
    
    # Energy in Joules = Force (N) * Distance (m)
    energy_joules = f_total * distance_m
    
    # Efficiency logic
    if v.fuel_type == "EV" and energy_joules < 0:
        return energy_joules * 0.6 # Regen
        
    return energy_joules

def joules_to_fuel(energy_joules, fuel_type):
    """Converts Joules to Liters or kWh with efficiency factors"""
    if fuel_type == "EV":
        # 1 kWh = 3,600,000 Joules
        # Electric motor efficiency is usually ~90%
        return (energy_joules / 3600000) / 0.9
    else:
        # 1 Liter Petrol = 34.2 MJ. Engine efficiency is ~30%
        return energy_joules / (34200000 * 0.3)