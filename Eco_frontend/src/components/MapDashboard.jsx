import { MapContainer, TileLayer, Polyline, Popup } from 'react-leaflet';
import useRouteStore from '../store/useRouteStore';

const MapDashboard = () => {
  const { routes } = useRouteStore();

  return (
    <div className="h-screen w-full flex flex-col">
      <div className="p-4 bg-slate-900 text-white flex justify-between">
        <h1 className="text-xl font-bold italic text-green-400">EcoRoute Nairobi</h1>
        {/* Add Vehicle Selector Component here */}
      </div>

      <MapContainer center={[-1.2921, 36.8219]} zoom={13} className="flex-grow">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        
        {routes.map((route) => (
          <Polyline 
            key={route.route_id}
            positions={/* We need to pass coords to frontend too */}
            color={route.is_eco_friendly ? '#22c55e' : '#3b82f6'}
            weight={route.is_eco_friendly ? 6 : 4}
          >
            <Popup>
              <div>
                <p className="font-bold">{route.is_eco_friendly ? '🍃 Eco-Friendly' : '⏱️ Fastest'}</p>
                <p>Energy: {route.fuel_estimate}</p>
                <p>Time: {route.time_mins} mins</p>
              </div>
            </Popup>
          </Polyline>
        ))}
      </MapContainer>
    </div>
  );
};