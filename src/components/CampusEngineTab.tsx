import React, { useState, useEffect } from "react";
import { ghanaCampuses } from "../data/campusData";
import { Compass, Landmark, Waypoints, Cpu, Watch, Check, Copy } from "lucide-react";

export function CampusEngineTab() {
  const [selectedCampusId, setSelectedCampusId] = useState("ug_legon");
  const [selectedHubIndex, setSelectedHubIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  // Driver dynamic displacement relative to campus center
  const [latOffset, setLatOffset] = useState(-0.0035);
  const [lngOffset, setLngOffset] = useState(0.0025);

  const campus = ghanaCampuses.find((c) => c.id === selectedCampusId) || ghanaCampuses[0];
  const hub = campus.hubs[selectedHubIndex] || campus.hubs[0];

  const driverLat = campus.center.lat + latOffset;
  const driverLng = campus.center.lng + lngOffset;

  // Real-Time calculations with Haversine great-circle model
  const calculateHaversine = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) => {
    const rKm = 6371; // earth radius
    const dLat = ((lat2 - lat1) * Math.PI) / 185.0;
    const dLon = ((lon2 - lon1) * Math.PI) / 185.0;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return rKm * c;
  };

  const distanceKm = calculateHaversine(driverLat, driverLng, hub.lat, hub.lng);
  
  // Safe campus limit of 25km/h traffic speed
  const averageCampusSpeedKmh = 25;
  const etaMinutes = Math.max(1, Math.ceil((distanceKm / averageCampusSpeedKmh) * 60));
  const isArrived = distanceKm < 0.05; // 50 meters geofence threshold

  const backendCodeSnippet = `/**
 * @file campusRideMatchingAlgorithm.ts
 * @description Ingests real-time coordinate streaming, calculates geodesic great-circle coordinates
 * against verified campus hubs (with post_gps fallback routing), and dispatches updates via WebSockets.
 */

import { calculateHaversineDistance } from "./geoUtils";

interface RideMatchingRequest {
  rideId: string;
  driverId: string;
  latitude: number;
  longitude: number;
  bearing: number;
}

export async function processTelemetryTick(
  request: RideMatchingRequest,
  pickupHub: { lat: number; lng: number; postGPS: string }
) {
  const { rideId, driverId, latitude, longitude, bearing } = request;

  // 1. Great-Circle geodesic distance calculations
  const distanceKm = calculateHaversineDistance(
    latitude,
    longitude,
    pickupHub.lat,
    pickupHub.lng
  );

  // 2. Compute dynamic ETA relative to secure campus speed restrictions (25 km/h limit)
  const averageCampusSpeedKmh = 25;
  const rawEtaHours = distanceKm / averageCampusSpeedKmh;
  const finalEtaMinutes = Math.max(1, Math.ceil(rawEtaHours * 60));

  // 3. Geofencing Evaluation (50m arrived barrier)
  const isArrived = distanceKm <= 0.05;

  return {
    rideId,
    driverId,
    distanceKm: parseFloat(distanceKm.toFixed(3)),
    etaMinutes: finalEtaMinutes,
    status: isArrived ? "arrived" : "en_route",
    digitalAddress: pickupHub.postGPS, // Ghana Post GPS address for terminal safety dispatching
    bearing,
    timestamp: Date.now()
  };
}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(backendCodeSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8" id="campus-engine-workspace">
      
      {/* Simulation Workspace Panel */}
      <div className="xl:col-span-5 bg-white border border-slate-200 p-5 rounded-xl shadow-sm space-y-5 flex flex-col justify-between">
        
        {/* Selector Header inputs */}
        <div className="space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-extrabold text-slate-800 font-mono tracking-wide flex items-center gap-2">
              <Compass className="w-5 h-5 text-emerald-600" />
              <span>Campus Geofencing Node</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Select verified Ghana Campus hubs to simulate geofencing actions and dispatcher calculations.
            </p>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 font-mono uppercase mb-1">
              Select University Campus
            </label>
            <select
              value={selectedCampusId}
              onChange={(e) => {
                setSelectedCampusId(e.target.value);
                setSelectedHubIndex(0);
              }}
              className="w-full bg-slate-50 text-xs p-2.5 rounded border border-slate-200 font-bold text-slate-700 outline-none"
            >
              {ghanaCampuses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.location})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 font-mono uppercase mb-1">
              Campus Pickup Safe-Hub Node
            </label>
            <select
              value={selectedHubIndex}
              onChange={(e) => setSelectedHubIndex(Number(e.target.value))}
              className="w-full bg-slate-50 text-xs p-2.5 rounded border border-slate-200 font-bold text-slate-700 outline-none"
            >
              {campus.hubs.map((h, idx) => (
                <option key={idx} value={idx}>
                  {h.name} · ({h.postGPS})
                </option>
              ))}
            </select>
          </div>

          <div className="border border-slate-100 bg-slate-50 p-2.5 rounded-lg space-y-1 text-xs">
            <p className="text-slate-800 font-bold flex items-center gap-1.5 font-mono text-[10.5px]">
              <Landmark className="w-3.5 h-3.5 text-emerald-600" />
              <span>{hub.name} Address</span>
            </p>
            <p className="text-slate-500 text-[10px] leading-relaxed">
              {hub.description}
            </p>
            <p className="text-slate-600 font-mono text-[10px] bg-white border border-slate-200/50 p-1 px-1.5 rounded inline-block">
              Digital GPS: {hub.postGPS}
            </p>
          </div>
        </div>

        {/* Dynamic Sliders to move the driver on map */}
        <div className="space-y-4">
          <div className="border-t border-slate-100 pt-3">
            <h4 className="text-[11px] font-bold text-slate-400 font-mono uppercase mb-2">
              Move Driver Coordinates (Latitude & Longitude offsets)
            </h4>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-[11.5px] font-mono text-slate-650 mb-1">
                  <span>Lat Deviation Coords</span>
                  <span>{driverLat.toFixed(6)}</span>
                </div>
                <input
                  type="range"
                  min="-0.015"
                  max="0.015"
                  step="0.0001"
                  value={latOffset}
                  onChange={(e) => setLatOffset(Number(e.target.value))}
                  className="w-full accent-[#009663] bg-slate-100 h-1 rounded"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11.5px] font-mono text-slate-650 mb-1">
                  <span>Lng Deviation Coords</span>
                  <span>{driverLng.toFixed(6)}</span>
                </div>
                <input
                  type="range"
                  min="-0.015"
                  max="0.015"
                  step="0.0001"
                  value={lngOffset}
                  onChange={(e) => setLngOffset(Number(e.target.value))}
                  className="w-full accent-[#009663] bg-slate-100 h-1 rounded"
                />
              </div>
            </div>
          </div>

          {/* Core Dispatch Output results */}
          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
            <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-2.5 text-center text-emerald-800">
              <p className="text-[9px] font-bold font-mono text-emerald-600 uppercase">Geodesic Dist</p>
              <p className="text-lg font-extrabold font-mono text-emerald-900 mt-1">{distanceKm.toFixed(3)} km</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-lg p-2.5 text-center">
              <p className="text-[9px] font-bold font-mono text-slate-405 uppercase">Matching ETA</p>
              <p className="text-lg font-extrabold font-mono mt-1 text-emerald-400">
                {isArrived ? "ARRIVED" : `${etaMinutes} min`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Code documentation display representing mathematical computations */}
      <div className="xl:col-span-7 bg-slate-900 rounded-xl overflow-hidden border border-slate-800 shadow-md flex flex-col justify-between">
        
        {/* Code Header bar */}
        <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-mono font-semibold text-emerald-400 flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>matchingTelemetryAndRoutes.ts</span>
          </span>
          <button
            onClick={handleCopy}
            className="text-xs bg-slate-800 hover:text-white text-slate-350 border border-slate-700 px-3 py-1 rounded transition-all font-semibold flex items-center gap-1.5"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Algorithm</span>
              </>
            )}
          </button>
        </div>

        {/* Real-time description note depending on state */}
        <div className="bg-slate-950 px-4 py-2 border-b border-slate-850/60 text-[10.5px] font-mono text-slate-400 flex items-center gap-2">
          <Watch className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>
            {isArrived 
              ? "MATCH COMPLETED: Driver successfully crossed geofence boundary (under 50m)." 
              : `TEST LOG: Driver ${distanceKm.toFixed(2)}km from ${hub.postGPS} - Assumed Speed: 25km/h.`}
          </span>
        </div>

        {/* Algorithm Source Code */}
        <div className="p-4 overflow-auto max-h-[420px] font-mono text-xs text-slate-300 bg-slate-950 flex-1 scrollbar-thin">
          <pre>
            <code>{backendCodeSnippet}</code>
          </pre>
        </div>

        {/* Bottom indicator status */}
        <div className="bg-slate-950 px-4 py-2.5 border-t border-slate-800 text-[10px] font-mono text-slate-500 flex justify-between">
          <span>Mathematical Haversine Routing Model</span>
          <span>Node.js / Express Middleware API</span>
        </div>
      </div>
    </div>
  );
}
