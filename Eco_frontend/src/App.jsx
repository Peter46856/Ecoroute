import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Polyline, Popup, useMap, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Sidebar from './components/Sidebar';
import useRouteStore from './store/useRouteStore';
import { Zap } from 'lucide-react';

// Fix for default Leaflet icon blurriness/missing in Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Helper: Fits the map to show the entire route
function MapViewHandler({ routes, locations }) {
  const map = useMap();

  useEffect(() => {
    if (routes.length > 0 && routes[0].coords.length > 0) {
      const bounds = L.polyline(routes[0].coords).getBounds();
      map.fitBounds(bounds, { padding: [50, 50], animate: true });
    } else if (locations.start.lat && !routes.length) {
      map.setView([locations.start.lat, locations.start.lon], 14);
    }
  }, [routes, locations, map]);

  return null;
}

function App() {
  const { routes, loading, locations } = useRouteStore();

  return (
    <div className="flex h-screen w-full bg-slate-100 overflow-hidden font-sans">
      {/* 1. Sidebar */}
      <Sidebar />

      {/* 2. Main Map Area */}
      <main className="flex-grow relative">
        {/* Modern Loading State */}
        {loading && (
          <div className="absolute inset-0 z-[2000] bg-white/40 backdrop-blur-md flex items-center justify-center">
            <div className="bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center gap-4 border border-slate-100">
              <div className="relative">
                <Zap className="text-green-600 animate-pulse" size={48} />
                <div className="absolute inset-0 text-green-400 animate-ping opacity-20">
                    <Zap size={48} />
                </div>
              </div>
              <div className="text-center">
                <p className="font-black text-slate-800 text-lg">Analyzing Topography</p>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Optimizing Energy Consumption</p>
              </div>
            </div>
          </div>
        )}

        <MapContainer 
          center={[-1.2921, 36.8219]} 
          zoom={13} 
          className="h-full w-full"
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          <MapViewHandler routes={routes} locations={locations} />

          {/* Start/End Markers */}
          {locations.start.lat && (
            <Marker position={[locations.start.lat, locations.start.lon]}>
              <Popup><b>Start:</b> {locations.start.name}</Popup>
            </Marker>
          )}
          {locations.end.lat && (
            <Marker position={[locations.end.lat, locations.end.lon]}>
              <Popup><b>Destination:</b> {locations.end.name}</Popup>
            </Marker>
          )}

          {/* Render Physics-Optimized Polylines */}
          {routes.map((route) => (
            <Polyline
              key={route.route_id}
              positions={route.coords}
              pathOptions={{
                color: route.is_eco_friendly ? '#22c55e' : route.is_fastest ? '#510eee' : '#0de45f',
                weight: route.is_eco_friendly ? 7 : 4,
                opacity: route.is_eco_friendly ? 1 : 0.6,
                dashArray: route.is_eco_friendly ? '' : '10, 15',
                lineJoin: 'round'
              }}
            >
              <Popup>
                <div className="p-3 min-w-[150px]">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-3 h-3 rounded-full ${route.is_eco_friendly ? 'bg-green-500' : 'bg-blue-500'}`}></div>
                    <h3 className="font-black text-slate-800 uppercase text-[10px] tracking-tight">
                        {route.is_eco_friendly ? 'Most Eco-Friendly' : 'Alternative Path'}
                    </h3>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                        <span className="text-slate-400 text-[10px] font-bold uppercase">Energy</span>
                        <span className="text-sm font-black text-slate-700">{route.fuel_estimate}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-400 text-[10px] font-bold uppercase">Elevation Gain</span>
                        <span className="text-sm font-black text-slate-700">{route.total_climb_m}m</span>
                    </div>
                  </div>
                </div>
              </Popup>
            </Polyline>
          ))}
        </MapContainer>

        {/* Legend Overlay */}
        {routes.length > 0 && (
          <div className="absolute bottom-8 right-8 z-[1000] bg-white/90 backdrop-blur-md p-5 rounded-3xl shadow-2xl border border-white/20">
            <h4 className="text-[10px] font-black uppercase text-slate-400 mb-3 tracking-widest">Physics Analysis</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <div className="w-10 h-1.5 bg-green-500 rounded-full shadow-sm shadow-green-200"></div>
                <span className="text-xs font-bold text-slate-700">Optimal (Low Wh/km)</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-10 h-1.5 bg-blue-500 rounded-full opacity-60" style={{ borderBottom: '2px dashed white' }}></div>
                <span className="text-xs font-bold text-slate-700">Fastest (High Drag)</span>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;