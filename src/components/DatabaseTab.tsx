import React, { useState } from "react";
import { Copy, Check, Info, Coins, ShieldAlert, Wifi } from "lucide-react";

export function DatabaseTab() {
  const [activeSubTab, setActiveSubTab] = useState<"sql" | "ws" | "momo">("sql");
  const [copiedType, setCopiedType] = useState<string | null>(null);

  // Dynamic state for WebSocket simulation
  const [wsDriverId, setWsDriverId] = useState("dr_9901");
  const [wsRideLat, setWsRideLat] = useState(5.6510);
  const [wsRideLng, setWsRideLng] = useState(-0.1865);
  const [wsEta, setWsEta] = useState(3);
  const [wsDistance, setWsDistance] = useState(0.48);

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const sqlSchema = `-- =========================================================
-- CAMPUS RIDE GHANA DATABASE SCHEMA
-- Target Engine: PostgreSQL with PostGIS Spatial Extension
-- =========================================================

-- Enable PostGIS spatial routing extensions
CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. ENUM DEFINITIONS
CREATE TYPE user_role AS ENUM ('student', 'driver', 'campus_security');
CREATE TYPE ride_status AS ENUM ('searching', 'accepted', 'arriving', 'live_tracking', 'completed', 'cancelled');
CREATE TYPE payment_gateway AS ENUM ('cash', 'momo_mtn', 'momo_telecel', 'momo_at', 'card_paystack');

-- 2. USERS TABLE (Riders & Campus Drivers)
CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role DEFAULT 'student',
    student_id VARCHAR(20) UNIQUE, -- Required for verify matching
    phone_number VARCHAR(15) NOT NULL, -- e.g. +233241234567
    verification_pin VARCHAR(4),
    is_verified BOOLEAN DEFAULT FALSE,
    rating DECIMAL(3,2) DEFAULT 5.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. GHANA CAMPUS HUBS TABLE (PostGIS Geofenced Safezones)
CREATE TABLE campus_hubs (
    id SERIAL PRIMARY KEY,
    campus_name VARCHAR(100) NOT NULL, -- UG Legon, KNUST, UCC, Ashesi
    name VARCHAR(100) NOT NULL,
    description TEXT,
    post_gps_address VARCHAR(15) UNIQUE, -- Ghana Post GPS (e.g., GA-490-6221)
    location GEOGRAPHY(Point, 4326) NOT NULL, -- Spatial coordinates
    is_active BOOLEAN DEFAULT TRUE
);

-- Index for high-performance spatial nearest-hub queries
CREATE INDEX idx_campus_hubs_location ON campus_hubs USING GIST (location);

-- 4. ACTIVE & COMPLETED RIDES
CREATE TABLE rides (
    id VARCHAR(50) PRIMARY KEY,
    rider_id VARCHAR(50) REFERENCES users(id),
    driver_id VARCHAR(50) REFERENCES users(id),
    status ride_status DEFAULT 'searching',
    
    pickup_name VARCHAR(150) NOT NULL,
    pickup_location GEOGRAPHY(Point, 4326) NOT NULL,
    pickup_post_gps VARCHAR(15), -- Ghana Post GPS fallback address
    
    destination_name VARCHAR(150) NOT NULL,
    destination_location GEOGRAPHY(Point, 4326) NOT NULL,
    
    fare_ghs NUMERIC(8, 2) NOT NULL,
    payment_method payment_gateway NOT NULL,
    payment_status VARCHAR(20) DEFAULT 'pending',
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Index geo lookup pathing
CREATE INDEX idx_rides_pickup ON rides USING GIST (pickup_location);

-- 5. REAL-TIME COORDINATES ARCHIVE (For safety trace / auditing)
CREATE TABLE driver_history_points (
    id BIGSERIAL PRIMARY KEY,
    ride_id VARCHAR(50) REFERENCES rides(id) ON DELETE CASCADE,
    driver_id VARCHAR(50) REFERENCES users(id),
    location GEOGRAPHY(Point, 4326) NOT NULL,
    bearing REAL, -- Heading angle in degrees
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);`;

  const momoPayloads = `// =========================================================
// Paystack Mobile Money API (GHS) Integration Schemas
// Reference API endpoints for Mobile Money Collections (Ghana)
// =========================================================

// 1. GHS Initiate Payment Request Payload (MTN MoMo, Telecel, AT)
// Endpoint: POST https://api.paystack.co/transaction/initialize
const paystackMoMoInitRequest = {
  "email": "student@university.edu.gh",
  "amount": "1850", // Amount in pesewas (18.50 GHS)
  "currency": "GHS",
  "channels": ["mobile_money"],
  "metadata": {
    "custom_fields": [
      {
        "display_name": "Campus Ride Type",
        "variable_name": "ride_category",
        "value": "economy"
      },
      {
        "display_name": "Pickup Hub GPS",
        "variable_name": "post_gps",
        "value": "GA-490-6221"
      }
    ]
  },
  "mobile_money": {
    "phone": "0241234567", // Subscriber telephone
    "provider": "mtn" // "mtn", "vodafone" (Telecel), or "airteltigo" (AT)
  }
};

// 2. Paystack Mobile Money Charge Webhook Response (POST endpoint)
// Listened server-side to instantly authorize or log ride payouts
const momoWebhookPayload = {
  "event": "charge.success",
  "data": {
    "id": 440912108,
    "domain": "test",
    "status": "success",
    "reference": "CR-7772-XT91",
    "amount": 1850,
    "gateway_response": "Approved by MTN Mobile Money",
    "channel": "mobile_money",
    "currency": "GHS",
    "ip_address": "8.8.8.8",
    "metadata": {
      "ride_category": "economy",
      "post_gps": "GA-490-6221"
    },
    "customer": {
      "id": 910283,
      "first_name": "Alex",
      "last_name": "Rivera",
      "email": "student@university.edu.gh",
      "phone": "0241234567"
    },
    "authorization": {
      "authorization_code": "AUTH_momo_mtn_9921",
      "bin": "024123",
      "last4": "4567",
      "exp_month": "12",
      "exp_year": "9999",
      "channel": "mobile_money",
      "card_type": "MTN Mobile Money",
      "bank": "MTN GHS Mobile Money",
      "signature": "SIG_mmo_90d21a22f",
      "brand": "MTN"
    }
  }
};`;

  // WebSocket Live Code representation
  const wsDriverPayloadString = `{
  "event": "broadcastDriverLocation",
  "data": {
    "rideId": "cr_8820",
    "driverId": "${wsDriverId}",
    "latitude": ${wsRideLat.toFixed(5)},
    "longitude": ${wsRideLng.toFixed(5)},
    "bearing": 142.50,
    "timestamp": ${Date.now()}
  }
}`;

  const wsStudentPayloadString = `{
  "event": "rideTelemetryReceived",
  "data": {
    "rideId": "cr_8820",
    "driverId": "${wsDriverId}",
    "status": "en_route",
    "driverLatitude": ${wsRideLat.toFixed(5)},
    "driverLongitude": ${wsRideLng.toFixed(5)},
    "bearing": 142.50,
    "etaMinutes": ${wsEta},
    "distanceRemainingKm": ${wsDistance.toFixed(2)},
    "nextInstruction": "En route via main campus avenue - Car Arriving in ${wsEta} Mins",
    "timestamp": ${Date.now()}
  }
}`;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6" id="database-tab-workspace">
      {/* Sidebar Controls Column */}
      <div className="xl:col-span-3 bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex flex-col justify-between">
        <div>
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
            Core Backend Schemas
          </h4>
          <nav className="space-y-1">
            <button
              onClick={() => setActiveSubTab("sql")}
              className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                activeSubTab === "sql"
                  ? "bg-emerald-500 text-white font-semibold shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Info className="w-4 h-4 shrink-0" />
              <span>PostgreSQL + PostGIS Schema</span>
            </button>
            <button
              onClick={() => setActiveSubTab("ws")}
              className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                activeSubTab === "ws"
                  ? "bg-emerald-500 text-white font-semibold shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Wifi className="w-4 h-4 shrink-0" />
              <span>WebSockets (Telemetry Payloads)</span>
            </button>
            <button
              onClick={() => setActiveSubTab("momo")}
              className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                activeSubTab === "momo"
                  ? "bg-emerald-500 text-white font-semibold shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Coins className="w-4 h-4 shrink-0" />
              <span>Mobile Money Paystack GHS</span>
            </button>
          </nav>
        </div>

        {/* Tip section */}
        <div className="mt-6 bg-slate-50 border border-slate-100 p-3.5 rounded-lg">
          <h5 className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Ghana Spatial Adaptations</span>
          </h5>
          <p className="text-[10px] text-slate-500 leading-relaxed mt-1">
            Using PostGIS coordinates allows Campus Ride to calculate nearest safe-hubs (e.g., Gateways, Hostel Entrances) dynamically without rendering costly street routing queries.
          </p>
        </div>
      </div>

      {/* Code Display Area Column */}
      <div className="xl:col-span-9 flex flex-col gap-6">
        {activeSubTab === "sql" && (
          <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-800 shadow-md">
            <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <span className="text-xs font-mono text-emerald-400 font-bold flex items-center gap-1.5">
                <span>ddl_postgis_schema.sql</span>
              </span>
              <button
                onClick={() => handleCopy(sqlSchema, "sql")}
                className="text-xs flex items-center gap-1.5 py-1 px-2.5 bg-slate-800 text-slate-300 hover:text-white rounded border border-slate-700 transition-all font-medium"
              >
                {copiedType === "sql" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Schema SQL</span>
                  </>
                )}
              </button>
            </div>
            <div className="p-4 overflow-auto max-h-[480px] font-mono text-xs text-slate-300 bg-slate-950 scrollbar-thin">
              <pre>
                <code>{sqlSchema}</code>
              </pre>
            </div>
          </div>
        )}

        {activeSubTab === "momo" && (
          <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-800 shadow-md">
            <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <span className="text-xs font-mono text-amber-400 font-bold">momo_paystack_integration.js</span>
              <button
                onClick={() => handleCopy(momoPayloads, "momo")}
                className="text-xs flex items-center gap-1.5 py-1 px-2.5 bg-slate-800 text-slate-300 hover:text-white rounded border border-slate-700 transition-all font-medium"
              >
                {copiedType === "momo" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy API Structures</span>
                  </>
                )}
              </button>
            </div>
            <div className="p-4 overflow-auto max-h-[480px] font-mono text-xs text-slate-300 bg-slate-950 scrollbar-thin animate-fadeIn">
              <pre>
                <code>{momoPayloads}</code>
              </pre>
            </div>
          </div>
        )}

        {activeSubTab === "ws" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
            {/* Driver Emission Payload */}
            <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-sm flex flex-col">
              <div className="bg-slate-950 px-3.5 py-2.5 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-rose-400 font-mono">1. Driver Coordinates Broadcast</span>
                <button
                  onClick={() => handleCopy(wsDriverPayloadString, "driver")}
                  className="text-[11px] bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-slate-300 hover:text-white transition-all font-medium"
                >
                  {copiedType === "driver" ? "Copied" : "Copy JSON"}
                </button>
              </div>

              {/* Dynamic Workspace controls to adjust live values */}
              <div className="p-3 bg-slate-850 border-b border-slate-800 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[10px] text-slate-400 font-medium font-mono mb-1">Driver Profile ID</label>
                  <input
                    type="text"
                    value={wsDriverId}
                    onChange={(e) => setWsDriverId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 px-2 py-1 text-slate-200 rounded text-[11px] font-mono focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-medium font-mono mb-1">Estimated Driving ETA (m)</label>
                  <input
                    type="number"
                    value={wsEta}
                    onChange={(e) => setWsEta(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 px-2 py-1 text-slate-200 rounded text-[11px] font-mono focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-medium font-mono mb-1">Latitude Coordinate</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={wsRideLat}
                    onChange={(e) => setWsRideLat(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 px-2 py-1 text-slate-200 rounded text-[11px] font-mono focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-medium font-mono mb-1">Distance Remaining (km)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={wsDistance}
                    onChange={(e) => setWsDistance(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 px-2 py-1 text-slate-200 rounded text-[11px] font-mono focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="p-4 overflow-auto max-h-[280px] font-mono text-xs text-slate-300 bg-slate-950 relative flex-1">
                <pre>
                  <code>{wsDriverPayloadString}</code>
                </pre>
              </div>
            </div>

            {/* Student Receiver Payload */}
            <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-sm flex flex-col">
              <div className="bg-slate-950 px-3.5 py-2.5 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-400 font-mono">2. Student Live Telemetry Pipeline</span>
                <button
                  onClick={() => handleCopy(wsStudentPayloadString, "student")}
                  className="text-[11px] bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-slate-300 hover:text-white transition-all font-medium"
                >
                  {copiedType === "student" ? "Copied" : "Copy JSON"}
                </button>
              </div>

              <div className="bg-emerald-950/40 px-3 py-2 border-b border-emerald-900/40 text-[10px] text-emerald-400 flex items-center gap-2 font-mono">
                <Wifi className="w-3.5 h-3.5 animate-pulse text-emerald-400 shrink-0" />
                <span>Simulated stream update dispatch mapping. Calculated with Haversine.</span>
              </div>

              <div className="p-4 overflow-auto max-h-[360px] font-mono text-xs text-slate-300 bg-slate-950 flex-1">
                <pre>
                  <code>{wsStudentPayloadString}</code>
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
