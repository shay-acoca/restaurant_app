// leaflet.markercluster reads Leaflet from the global scope.
import L from 'leaflet';

if (typeof window !== 'undefined') window.L = L;
export default L;
