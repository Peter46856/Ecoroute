import { create } from 'zustand';
import axios from 'axios';

const useRouteStore = create((set, get) => ({
  routes: [],
  loading: false,
  vehicle: 'standard_ev',
  // Track locations for both UI and Map
  locations: {
    start: { name: '', lat: null, lon: null },
    end: { name: '', lat: null, lon: null },
  },
  
  setVehicle: (v) => set({ vehicle: v }),

  // Updates the coordinates when a user searches for a place
  setLocation: (type, data) => set((state) => ({
    locations: { ...state.locations, [type]: data }
  })),
  
  fetchRoutes: async () => {
    const { locations, vehicle } = get();
    
    // Safety check: Don't call backend if locations aren't set
    if (!locations.start.lat || !locations.end.lat) {
        console.error("Missing coordinates for search");
        return;
    }

    set({ loading: true });
    try {
      const res = await axios.get('http://127.0.0.1:8000/route-compare', { 
        params: {
            vehicle,
            start_lon: locations.start.lon,
            start_lat: locations.start.lat,
            end_lon: locations.end.lon,
            end_lat: locations.end.lat
        } 
      });
      set({ routes: res.data.routes, loading: false });
    } catch (err) {
      console.error("Backend Error:", err);
      set({ loading: false });
    }
  }
}));

export default useRouteStore;