import React, { useEffect, useState } from 'react';
import { 
  MapContainer, 
  TileLayer, 
  Polyline, 
  Popup, 
  useMap, 
  Marker, 
  useMapEvents 
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Sidebar from '../components/Sidebar';
import useRouteStore from '../store/useRouteStore';
import { useAuthStore } from '../store/useAuthStore'; 
// 🌟 Connected to your global post store
import { usePostStore } from '../store/usePostStore'; 
import { Zap } from 'lucide-react';

// --- 1. LEAFLET ASSET FIX ---
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// --- 2. CUSTOM COMPONENTS & HELPERS ---
const createSocialIcon = (url, type) => {
  return L.divIcon({
    className: "custom-social-marker",
    html: `
      <div class="relative w-10 h-10 rounded-full border-2 border-white shadow-lg overflow-hidden bg-slate-200">
        <img src="${url || 'https://via.placeholder.com/40'}" class="w-full h-full object-cover" />
        <div class="absolute bottom-0 right-0 w-3 h-3 ${type === 'video' ? 'bg-blue-500' : 'bg-green-500'} rounded-full border border-white"></div>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
  });
};

function MapViewHandler({ routes, locations }) {
  const map = useMap();
  useEffect(() => {
    if (routes && routes.length > 0 && routes[0].coords.length > 0) {
      const bounds = L.polyline(routes[0].coords).getBounds();
      map.fitBounds(bounds, { padding: [50, 50], animate: true });
    } else if (locations.start.lat && !routes.length) {
      map.setView([locations.start.lat, locations.start.lon], 14);
    }
  }, [routes, locations, map]);
  return null;
}

function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click: (e) => {
      const { lat, lng } = e.latlng;
      console.log("Point selected:", lat, lng);
      onLocationSelect({ lat, lon: lng });
    },
  });
  return null;
}

// --- 3. MAIN APPLICATION COMPONENT ---
function Dashboard() {
  // Global Store States
  const { routes, loading, locations } = useRouteStore();
  const { authUser } = useAuthStore(); 
  
  // 🌟 Pull posts and fetch triggers directly from your Zustand store
  const { socialPosts, fetchPosts, toggleLikePost } = usePostStore();
  const [selectedUploadLocation, setSelectedUploadLocation] = useState({ lat: null, lon: null });

  // 🌟 Sync with your centralized Port 5000/Supabase data timeline on mount
  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleNewPost = () => {
    setSelectedUploadLocation({ lat: null, lon: null });
  };

  // 🌿 🛠️ THE CRITICAL HYBRID SAFETY FILTER:
  // Since your store uses 'latitude'/'longitude' for new posts, but Supabase returns 
  // 'location_lat'/'location_lng', this fallback handles both structures fluidly!
  const geoTaggedPosts = socialPosts.filter((post) => {
    const lat = parseFloat(post.location_lat || post.latitude);
    const lon = parseFloat(post.location_lng || post.longitude);
    return !isNaN(lat) && !isNaN(lon);
  });

  return (
    <div className="flex h-screen w-full bg-slate-100 overflow-hidden font-sans text-slate-900">
      
      {/* SIDEBAR */}
      <Sidebar 
        selectedLocation={selectedUploadLocation} 
        onUploadSuccess={handleNewPost}
      />

      {/* MAIN MAP AREA */}
      <main className="flex-grow relative">
        
        {/* LOADING OVERLAY */}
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

        {/* LEAFLET MAP CONTAINER */}
        <MapContainer 
          center={[-1.2921, 36.8219]} 
          zoom={13} 
          className="h-full w-full"
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          <MapViewHandler routes={routes} locations={locations} />
          <MapClickHandler onLocationSelect={setSelectedUploadLocation} />

          {/* UPLOAD SELECTION MARKER */}
          {selectedUploadLocation.lat && (
            <Marker position={[selectedUploadLocation.lat, selectedUploadLocation.lon]}>
              <Popup>Selected for upload</Popup>
            </Marker>
          )}

          {/* START & END MARKERS */}
          {locations.start.lat && (
            <Marker position={[locations.start.lat, locations.start.lon]}>
              <Popup><b className="text-green-600">Start:</b> {locations.start.name}</Popup>
            </Marker>
          )}
          {locations.end.lat && (
            <Marker position={[locations.end.lat, locations.end.lon]}>
              <Popup><b className="text-blue-600">Destination:</b> {locations.end.name}</Popup>
            </Marker>
          )}

          {/* 🌟 SOCIAL MEDIA MARKERS (Using hybrid coordinate lookups) */}
          {geoTaggedPosts.map((post) => {
            const validLat = parseFloat(post.location_lat || post.latitude);
            const validLon = parseFloat(post.location_lng || post.longitude);

            return (
              <Marker 
                key={post.id || post._id} 
                position={[validLat, validLon]} 
                icon={createSocialIcon(post.media_url, post.media_type)}
              >
                <Popup className="social-popup">
                  <div className="w-64 overflow-hidden rounded-xl">
                    {post.media_type === 'video' ? (
                      <video src={post.media_url} className="w-full h-32 object-cover" autoPlay muted loop />
                    ) : (
                      <img src={post.media_url} className="w-full h-32 object-cover" />
                    )}
                    <div className="p-3 bg-white">
                      <p className="text-xs font-bold text-slate-800 line-clamp-2">{post.description}</p>
                      <div className="mt-2 flex justify-between items-center text-[10px] text-slate-400 font-black uppercase">
                        <span>By {post.username}</span>
                        <button 
                          onClick={() => toggleLikePost(post.id || post._id)}
                          className="flex items-center gap-1 text-blue-500 hover:text-blue-700 transition-colors"
                        >
                          {post.likes?.length || 0} Likes
                        </button>
                      </div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* PHYSICS-BASED ROUTE POLYLINES */}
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
                <div className="p-3 min-w-[180px]">
                  <h3 className="font-black text-slate-800 uppercase text-[10px] mb-2">
                    {route.is_eco_friendly ? '🌿 Eco-Winner' : 'Alternative Route'}
                  </h3>
                  <div className="space-y-1">
                    <p className="text-sm font-black text-slate-700">{route.fuel_estimate}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">{route.distance_km} KM | {route.time_mins} MINS</p>
                  </div>
                </div>
              </Popup>
            </Polyline>
          ))}
        </MapContainer>

        {/* MAP OVERLAY: LEGEND */}
        {routes.length > 0 && (
          <div className="absolute bottom-8 right-8 z-[1000] bg-white/90 backdrop-blur-md p-5 rounded-3xl shadow-2xl border border-white/20">
            <h4 className="text-[10px] font-black uppercase text-slate-400 mb-3 tracking-widest text-center">Route Legend</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <div className="w-10 h-2 bg-green-500 rounded-full shadow-sm shadow-green-200"></div>
                <span className="text-xs font-bold text-slate-700">Optimal Eco-Path</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-10 h-2 bg-blue-600 rounded-full opacity-60 border-b-2 border-dashed border-white"></div>
                <span className="text-xs font-bold text-slate-700">Standard / Fastest</span>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;