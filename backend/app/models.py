class VehicleProfile:
    def __init__(self, name, fuel_type, mass, drag_coef, frontal_area, rolling_res):
        self.name = name
        self.fuel_type = fuel_type  # 'EV', 'Petrol', 'Hybrid'
        self.mass = mass            # kg
        self.drag_coef = drag_coef  # Aerodynamics (Cd)
        self.frontal_area = frontal_area # m^2
        self.rolling_res = rolling_res # Crr

# Standard profiles for testing our simulation
VEHICLE_PROFILES = {
    "small_petrol": VehicleProfile("Small Petrol", "Petrol", 1200, 0.30, 2.1, 0.015),
    "standard_ev": VehicleProfile("Standard EV", "EV", 1800, 0.24, 2.3, 0.012),
    "heavy_van": VehicleProfile("Heavy Van", "Petrol", 2800, 0.45, 3.5, 0.020)
}