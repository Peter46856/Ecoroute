import React, { useState } from 'react';
import { Leaf, Clock, MapPin, Search, Navigation, Zap, Landmark } from 'lucide-react';
import useRouteStore from '../store/useRouteStore';
import axios from 'axios';

const Sidebar = () => {
  // Extract data from store - make sure names match the store exactly
  const { routes, loading, vehicle, setVehicle, fetchRoutes, setLocation, locations } = useRouteStore();
  
  const [inputs, setInputs] = useState({ start: '', end: '' });

  const handleSearchLocation = async (type) => {
    const query = inputs[type];
    if (!query) return;

    try {
      const res = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=1`);
      if (res.data && res.data.length > 0) {
        const { lat, lon, display_name } = res.data[0];
        // Call the singular setLocation
        setLocation(type, { 
          name: display_name, 
          lat: parseFloat(lat), 
          lon: parseFloat(lon) 
        });
      }
    } catch (err) {
      console.error("Geocoding failed", err);
    }
  };

  // Safety check: if locations is undefined for some reason, don't crash the render
  if (!locations) return null;

  return (
    <div className="w-96 h-screen bg-white border-r border-slate-200 flex flex-col p-6 overflow-y-auto shadow-xl z-[1001]">
      <div className="flex items-center gap-3 mb-10">
        <div className="p-2.5 bg-green-600 rounded-2xl shadow-lg">
          <Leaf className="text-white" size={24} />
        </div>
        <div>
          <h1 className="text-xl font-black text-slate-800">EcoRoute</h1>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Nairobi Green Transit</p>
        </div>
      </div>

      <div className="space-y-4 mb-8">
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Origin</label>
          <div className="relative">
            <input 
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-green-500"
              placeholder="e.g., Nairobi CBD"
              value={inputs.start}
              onChange={(e) => setInputs({...inputs, start: e.target.value})}
              onBlur={() => handleSearchLocation('start')}
            />
            <button onClick={() => handleSearchLocation('start')} className="absolute right-3 top-3 text-slate-400">
              <Search size={16} />
            </button>
          </div>
          {locations.start?.lat && <p className="text-[10px] text-green-600 font-bold mt-1">✓ Location Set</p>}
        </div>

        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Destination</label>
          <div className="relative">
            <input 
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-green-500"
              placeholder="e.g., Westlands"
              value={inputs.end}
              onChange={(e) => setInputs({...inputs, end: e.target.value})}
              onBlur={() => handleSearchLocation('end')}
            />
            <button onClick={() => handleSearchLocation('end')} className="absolute right-3 top-3 text-slate-400">
              <Search size={16} />
            </button>
          </div>
          {locations.end?.lat && <p className="text-[10px] text-green-600 font-bold mt-1">✓ Destination Set</p>}
        </div>
      </div>

      <div className="mb-8">
        <select 
          value={vehicle}
          onChange={(e) => setVehicle(e.target.value)}
          className="w-full p-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="standard_ev">Standard EV</option>
          <option value="small_petrol">Small Petrol Car</option>
          <option value="large_suv">Large SUV</option>
        </select>
      </div>

      <button 
        onClick={fetchRoutes}
        disabled={loading || !locations.start?.lat || !locations.end?.lat}
        className={`w-full py-4 rounded-2xl font-black text-sm uppercase flex items-center justify-center gap-3 transition-all ${
          loading ? 'bg-slate-100 text-slate-300' : 'bg-slate-900 text-white hover:bg-black'
        }`}
      >
        {loading ? <Zap className="animate-spin" size={18} /> : <Navigation size={18} />}
        {loading ? 'Analyzing...' : 'Calculate Eco-Paths'}
      </button>

      <div className="mt-8 space-y-4">
        {routes.map((route) => (
          <div key={route.route_id} className={`p-4 rounded-2xl border-2 ${route.is_eco_friendly ? 'border-green-500 bg-green-50' : 'border-slate-100 bg-white'}`}>
             <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-black uppercase text-slate-400">
                    {route.is_eco_friendly ? '🍃 Efficiency Winner' : 'Standard Path'}
                </span>
                <span className="text-lg font-black">{route.fuel_estimate}</span>
             </div>
             <div className="flex justify-between text-[11px] font-bold text-slate-500">
                <span>{route.time_mins} mins</span>
                <span>{route.distance_km} km</span>
                <span>KES {(route.raw_fuel * 24).toFixed(2)}</span>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;