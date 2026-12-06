// Interactive map: Leaflet + OpenStreetMap tiles (free, with the attribution
// their usage policy requires) and marker clustering. Loaded lazily.
import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from './leaflet-global';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import { routeLinks } from './geo';

const pin = (active) =>
  L.divIcon({
    className: '',
    html: `<span style="display:block;width:${active ? 30 : 22}px;height:${active ? 30 : 22}px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${active ? '#B65D43' : '#392920'};border:2px solid #F7F4EE;box-shadow:0 4px 10px rgba(0,0,0,.35)"></span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 24],
    popupAnchor: [0, -22],
  });

const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );

function Cluster({ items, activeId, onOpen, labels }) {
  const map = useMap();
  const layer = useRef(null);
  useEffect(() => {
    layer.current = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 48 });
    map.addLayer(layer.current);
    return () => {
      map.removeLayer(layer.current);
    };
  }, [map]);
  useEffect(() => {
    const group = layer.current;
    if (!group) return;
    group.clearLayers();
    for (const r of items) {
      const links = routeLinks(r.coordinates, r.name);
      const m = L.marker([r.coordinates.lat, r.coordinates.lon], {
        icon: pin(r.id === activeId),
        title: r.name,
        keyboard: true,
      });
      m.bindPopup(`<div style="min-width:180px;font-family:Inter,system-ui">
        <strong style="font-size:14px">${esc(r.name)}</strong><br/>
        <span style="color:#5c5c56;font-size:12px">${esc(labels.sub(r))}</span><br/>
        <a href="/restaurants/${encodeURIComponent(r.id)}" data-open="${esc(r.id)}" style="color:#9A4A33;font-weight:600">${esc(labels.open)}</a> ·
        <a href="${links.google}" target="_blank" rel="noreferrer">Google Maps</a> ·
        <a href="${links.waze}" target="_blank" rel="noreferrer">Waze</a></div>`);
      m.on('popupopen', (e) => {
        e.popup
          .getElement()
          ?.querySelector('[data-open]')
          ?.addEventListener(
            'click',
            (ev) => {
              ev.preventDefault();
              onOpen(r.id);
            },
            { once: true }
          );
      });
      group.addLayer(m);
    }
  }, [items, activeId, onOpen, labels]);
  return null;
}

function Viewport({ items, fitKey, onBounds, origin }) {
  const map = useMap();
  useEffect(() => {
    if (!items.length) return;
    const b = L.latLngBounds(items.map((r) => [r.coordinates.lat, r.coordinates.lon]));
    map.fitBounds(b.pad(0.15), { maxZoom: 15 });
    // fitKey changes when the filters change, not on every render
  }, [fitKey]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (origin) map.setView([origin.lat, origin.lon], 14);
  }, [origin, map]);
  useMapEvents({
    moveend: () => {
      const b = map.getBounds();
      onBounds?.({
        south: b.getSouth(),
        west: b.getWest(),
        north: b.getNorth(),
        east: b.getEast(),
      });
    },
  });
  return null;
}

export default function MapView({
  items,
  activeId,
  onOpen,
  onBounds,
  fitKey,
  labels,
  origin,
  className = 'h-[60vh]',
}) {
  const center = useMemo(() => [31.9, 34.95], []);
  return (
    <MapContainer
      center={center}
      zoom={8}
      scrollWheelZoom
      className={`w-full overflow-hidden rounded-3xl ring-1 ring-champagne-300 ${className}`}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <Cluster items={items} activeId={activeId} onOpen={onOpen} labels={labels} />
      <Viewport items={items} fitKey={fitKey} onBounds={onBounds} origin={origin} />
    </MapContainer>
  );
}
