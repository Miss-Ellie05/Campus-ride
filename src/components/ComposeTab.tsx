import React, { useState, useEffect } from "react";
import { 
  Plus, Search, Navigation, Compass, Shield, User, Star, ArrowRight, Phone, MessageSquare, 
  AlertOctagon, Check, RefreshCw, Smartphone, Code, HeartHandshake, Eye, Copy, Zap
} from "lucide-react";

export function ComposeTab() {
  const [activeScreen, setActiveScreen] = useState<"screen1" | "screen2">("screen1");
  const [viewMode, setViewMode] = useState<"simulator" | "code">("simulator");
  const [copied, setCopied] = useState(false);

  // Screen 1 State Engine
  const [pickupInput, setPickupInput] = useState("Engineering Quad Gate");
  const [dropoffInput, setDropoffInput] = useState("Main Library Circle");
  const [selectedCategory, setSelectedCategory] = useState("economy");
  const [paymentMethod, setPaymentMethod] = useState("MoMo MTN");
  const [bookingStatus, setBookingStatus] = useState<"idle" | "searching" | "confirmed">("idle");

  // Screen 2 State Engine (Driver Live Simulation)
  const [isSimulating, setIsSimulating] = useState(false);
  const [simProgress, setSimProgress] = useState(0.1); // range 0 to 1
  const [showSosModal, setShowSosModal] = useState(false);
  const [sosAck, setSosAck] = useState(false);

  // Auto-simulate car moving
  useEffect(() => {
    let intervalId: any;
    if (isSimulating) {
      intervalId = setInterval(() => {
        setSimProgress((prev) => {
          if (prev >= 1.0) {
            setIsSimulating(false);
            return 1.0;
          }
          return prev + 0.05;
        });
      }, 1000);
    }
    return () => clearInterval(intervalId);
  }, [isSimulating]);

  const handleCopyCode = () => {
    const code = activeScreen === "screen1" ? composeScreen1Code : composeScreen2Code;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getDistanceRemaining = () => {
    const totalDist = 4.2; // km
    const remaining = totalDist * (1.0 - simProgress);
    return remaining < 0.05 ? 0.0 : parseFloat(remaining.toFixed(2));
  };

  const getEtaMinutes = () => {
    const totalEta = 8;
    const remaining = Math.ceil(totalEta * (1.0 - simProgress));
    return remaining < 1 ? 0 : remaining;
  };

  // Raw Compose screen 1 Kotlin Code
  const composeScreen1Code = `package com.campusride.app.presentation.home

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.google.maps.android.compose.*
import com.campusride.app.presentation.theme.EmeraldPrimary
import com.campusride.app.presentation.theme.GrayBackground
import com.campusride.app.presentation.theme.SlateDark

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MainMapHomeScreen(
    onNavigateToTracking: (rideId: String) => Unit
) {
    val cameraPositionState = rememberCameraPositionState {
        position = com.google.android.gms.maps.model.CameraPosition.fromLatLngZoom(
            com.google.android.gms.maps.model.LatLng(5.6515, -0.1873), // Legon Center
            15f
        )
    }

    var pickupPoint by remember { mutableStateOf("Main Library Entrance") }
    var dropoffPoint by remember { mutableStateOf("Engineering Quad") }
    var selectedCategory by remember { mutableStateOf("Economy") }

    Box(modifier = Modifier.fillMaxSize()) {
        // 1. Google Map Layer Rendering
        GoogleMap(
            modifier = Modifier.fillMaxSize(),
            cameraPositionState = cameraPositionState,
            properties = MapProperties(isMyLocationEnabled = true)
        ) {
            Marker(
                state = MarkerState(position = com.google.android.gms.maps.model.LatLng(5.6510, -0.1865)),
                title = "Main Quad Hub"
            )
        }

        // 2. Custom Safe Campus Badge Header
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .statusBarsPadding()
                .padding(16.dp)
                .background(Color.White.copy(alpha = 0.9f), RoundedCornerShape(12.dp))
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(
                text = "Campus Ride · UG Legon",
                fontWeight = FontWeight.Bold,
                fontSize = 16.sp,
                color = SlateDark
            )
            Box(
                modifier = Modifier
                    .background(Color(0xFFE5FAEE), RoundedCornerShape(20.dp))
                    .padding(horizontal = 10.dp, vertical = 4.dp)
            ) {
                Text("SECURE GATEWAY", color = EmeraldPrimary, fontSize = 10.sp, fontWeight = FontWeight.Bold)
            }
        }

        // 3. Sliding Bottom Sheet / Plan Ride Panel
        Card(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .navigationBarsPadding(),
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White),
            elevation = CardDefaults.cardElevation(defaultElevation = 16.dp)
        ) {
            Column(modifier = Modifier.padding(20.dp)) {
                // Drag handle bar
                Box(
                    modifier = Modifier
                        .align(Alignment.CenterHorizontally)
                        .width(40.dp)
                        .height(4.dp)
                        .background(Color.LightGray, RoundedCornerShape(2.dp))
                        .padding(bottom = 16.dp)
                )

                Text(
                    text = "Request your ride",
                    fontWeight = FontWeight.Bold,
                    fontSize = 18.sp,
                    color = SlateDark,
                    modifier = Modifier.padding(bottom = 16.dp)
                )

                // Pickup Field
                OutlinedTextField(
                    value = pickupPoint,
                    onValueChange = { pickupPoint = it },
                    label = { Text("PICKUP POINT (CAMPUS HUB)") },
                    modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp),
                    shape = RoundedCornerShape(8.dp)
                )

                // Destination Field
                OutlinedTextField(
                    value = dropoffPoint,
                    onValueChange = { dropoffPoint = it },
                    label = { Text("DESTINATION") },
                    modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp),
                    shape = RoundedCornerShape(8.dp)
                )

                // Price Category Selectors (Horizontal Row)
                Row(
                    modifier = Modifier.fillMaxWidth().padding(bottom = 20.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    val categories = listOf("Economy", "Premium", "Group")
                    categories.forEach { category ->
                        val isSelected = selectedCategory == category
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .background(
                                    color = if (isSelected) EmeraldPrimary else Color(0xFFF1F5F9),
                                    shape = RoundedCornerShape(12.dp)
                                )
                                .clickable { selectedCategory = category }
                                .padding(vertical = 12.dp, horizontal = 8.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = category,
                                color = if (isSelected) Color.White else SlateDark,
                                fontWeight = FontWeight.Bold,
                                fontSize = 13.sp
                            )
                        }
                    }
                }

                // Call to Action
                Button(
                    onClick = { onNavigateToTracking("cr_8820") },
                    colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary),
                    modifier = Modifier.fillMaxWidth().height(52.dp),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Text("Confirm Ride Selection", color = Color.White, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}`;

  // Raw Compose screen 2 Kotlin Code
  const composeScreen2Code = `package com.campusride.app.presentation.tracking

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.google.maps.android.compose.*
import com.campusride.app.presentation.theme.EmeraldPrimary
import com.campusride.app.presentation.theme.RedSOS
import com.campusride.app.presentation.theme.SlateDark
import com.campusride.app.presentation.theme.SlateMedium

@Composable
fun LiveLocationTrackingScreen(
    rideId: String,
    onSosTriggered: () -> Unit,
    onBackToHome: () -> Unit
) {
    val cameraPositionState = rememberCameraPositionState {
        position = com.google.android.gms.maps.model.CameraPosition.fromLatLngZoom(
            com.google.android.gms.maps.model.LatLng(5.6515, -0.1873),
            15.5f
        )
    }

    Box(modifier = Modifier.fillMaxSize()) {
        // 1. Google Map tracking canvas
        GoogleMap(
            modifier = Modifier.fillMaxSize(),
            cameraPositionState = cameraPositionState
        ) {
            // Driver Vehicle Location
            Marker(
                state = MarkerState(position = com.google.android.gms.maps.model.LatLng(5.6512, -0.1868)),
                title = "Marcus Chen (Driver)"
            )
            
            // Student Destination Location
            Marker(
                state = MarkerState(position = com.google.android.gms.maps.model.LatLng(5.6550, -0.1830)),
                title = "Engineering Quad"
            )

            // Polyline connection
            Polyline(
                points = listOf(
                    com.google.android.gms.maps.model.LatLng(5.6512, -0.1868),
                    com.google.android.gms.maps.model.LatLng(5.6530, -0.1850),
                    com.google.android.gms.maps.model.LatLng(5.6550, -0.1830)
                ),
                color = EmeraldPrimary,
                width = 8f
            )
        }

        // 2. High-contrast Emergency SOS Overlay Button
        Button(
            onClick = { onSosTriggered() },
            colors = ButtonDefaults.buttonColors(containerColor = RedSOS),
            modifier = Modifier
                .align(Alignment.TopEnd)
                .statusBarsPadding()
                .padding(top = 16.dp, end = 16.dp)
                .size(width = 120.dp, height = 44.dp),
            shape = RoundedCornerShape(20.dp)
        ) {
            Text("EMERGENCY", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 11.sp)
        }

        // 3. Driver Profile & Live ETA Card
        Card(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .padding(16.dp)
                .navigationBarsPadding(),
            colors = CardDefaults.cardColors(containerColor = Color.White),
            shape = RoundedCornerShape(18.dp),
            elevation = CardDefaults.cardElevation(defaultElevation = 10.dp)
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                // Tracking Status text banner
                Row(
                    modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Arriving in 3 Mins",
                        color = EmeraldPrimary,
                        fontWeight = FontWeight.Bold,
                        fontSize = 16.sp
                    )
                    Text(
                        text = "0.8 miles away",
                        color = SlateMedium,
                        fontSize = 13.sp
                    )
                }

                Divider(color = Color(0xFFF1F5F9), modifier = Modifier.padding(bottom = 12.dp))

                // Driver Persona Rows
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // Small thumbnail mockup representation
                    Box(
                        modifier = Modifier
                            .size(48.dp)
                            .background(Color(0xFFE2E8F0), CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("MC", fontWeight = FontWeight.Bold, color = SlateDark)
                    }

                    Spacer(modifier = Modifier.width(12.dp))

                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Marcus Chen",
                            fontWeight = FontWeight.Bold,
                            fontSize = 15.sp,
                            color = SlateDark
                        )
                        Text(
                            text = "Silver Tesla Model 3 · TTU-882-GR",
                            fontSize = 12.sp,
                            color = SlateMedium
                        )
                    }
                    
                    // Star rating display bubble
                    Box(
                        modifier = Modifier
                            .background(Color(0xFFFEF08A), RoundedCornerShape(8.dp))
                            .padding(horizontal = 8.dp, vertical = 4.dp)
                    ) {
                        Text("★ 4.9", color = Color(0xFF854D0E), fontWeight = FontWeight.Bold, fontSize = 11.sp)
                    }
                }
            }
        }
    }
}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="compose-tab-workspace">
      {/* Design Color Profile & Guidelines Metadata Card */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-semibold tracking-wide uppercase text-slate-500 mb-3">
            Ghana Brand Color Profile
          </h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-50 border border-emerald-100">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-md bg-[#009663] block border border-emerald-600"></span>
                <div>
                  <p className="text-[11px] font-bold text-slate-800">Primary Emerald</p>
                  <p className="text-[10px] text-emerald-700 font-mono">0xFF009663</p>
                </div>
              </div>
              <span className="text-[9px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-extrabold">Active</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-md bg-[#1E293B] block border border-slate-400"></span>
                <div>
                  <p className="text-[11px] font-bold text-slate-800">Slate Dark Header</p>
                  <p className="text-[10px] text-slate-600 font-mono">0xFF1E293B</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#FFF2F2] border border-[#FFD8D8]">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-md bg-[#DC2626] block border border-rose-600"></span>
                <div>
                  <p className="text-[11px] font-bold text-slate-800">Emergency Red SOS</p>
                  <p className="text-[10px] text-rose-600 font-mono">0xFFDC2626</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100">
            <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2">Campus UI Guidelines</h4>
            <ul className="text-[10px] text-slate-500 space-y-1.5 list-disc pl-4 leading-normal">
              <li>Rounded bottom sliding sheets (24.dp) to present clean action buttons.</li>
              <li>Visible high-contrast safety badges mapping secure campus channels.</li>
              <li>Direct accessible SOS trigger with automatic student-GPS post logging.</li>
            </ul>
          </div>
        </div>

        {/* View Mode Switcher and Screen Switcher Column */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-4">
          <div>
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Compose Views</h4>
            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-lg">
              <button
                onClick={() => setViewMode("simulator")}
                className={`py-1.5 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  viewMode === "simulator" ? "bg-white text-emerald-800 shadow-sm" : "text-slate-500"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Simulate Frame</span>
              </button>
              <button
                onClick={() => setViewMode("code")}
                className={`py-1.5 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  viewMode === "code" ? "bg-white text-emerald-800 shadow-sm" : "text-slate-500"
                }`}
              >
                <Code className="w-3.5 h-3.5" />
                <span>Jetpack Kotlin</span>
              </button>
            </div>
          </div>

          <div>
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Select Active Screen</h4>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => setActiveScreen("screen1")}
                className={`w-full py-2 px-3 rounded-lg text-xs font-medium text-left transition-all border ${
                  activeScreen === "screen1" 
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800 font-bold" 
                    : "border-slate-100 hover:bg-slate-50 text-slate-600"
                }`}
              >
                1. Plan Ride / Main Map Home
              </button>
              <button
                onClick={() => setActiveScreen("screen2")}
                className={`w-full py-2 px-3 rounded-lg text-xs font-medium text-left transition-all border ${
                  activeScreen === "screen2" 
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800 font-bold" 
                    : "border-slate-100 hover:bg-slate-50 text-slate-600"
                }`}
              >
                2. Live Location Tracking
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Simulator Frame or Jetpack Code Editor Module Column */}
      <div className="lg:col-span-8">
        {viewMode === "simulator" ? (
          <div className="bg-slate-100 border-2 border-slate-200 rounded-2xl p-6 flex justify-center items-center shadow-inner min-h-[620px] relative overflow-hidden" id="simulator-frame">
            
            {/* Ambient map backing effect depending on screen */}
            <div className="absolute inset-0 z-0 opacity-15 select-none pointer-events-none">
              <div className="w-full h-full bg-[radial-gradient(#009663_1.5px,transparent_1.5px)] [background-size:24px_24px]"></div>
            </div>

            {/* Mobile Container Rendering */}
            <div className="w-[340px] h-[580px] bg-white rounded-[32px] border-[10px] border-slate-900 shadow-2xl relative overflow-hidden flex flex-col z-10 animate-scaleUp">
              
              {/* Speaker & camera notch element */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-[18px] bg-slate-900 rounded-b-2xl z-50 flex items-center justify-center">
                <span className="w-12 h-1 bg-slate-800 rounded"></span>
              </div>

              {/* Mobile Content Backing */}
              <div className="flex-1 flex flex-col relative pt-4 select-none">
                
                {/* 1. PLAN YOUR RIDE SCREEN MOCK */}
                {activeScreen === "screen1" ? (
                  <div className="flex-1 flex flex-col bg-slate-50 relative">
                    
                    {/* Simulated Map viewport */}
                    <div className="h-[240px] bg-emerald-50 relative flex items-center justify-center overflow-hidden border-b border-slate-100">
                      
                      {/* Grid background representing roads */}
                      <div className="absolute inset-0 opacity-20">
                        <div className="w-full h-full bg-[radial-gradient(#1e293b_1.5px,transparent_1.5px)] [background-size:20px_20px]"></div>
                        <div className="absolute top-1/2 left-0 right-0 h-4 bg-emerald-200 -rotate-12 transform-gpu"></div>
                        <div className="absolute left-1/3 top-0 bottom-0 w-4 bg-emerald-200 rotate-45 transform-gpu"></div>
                      </div>

                      {/* Map Icons */}
                      <div className="relative z-10 flex flex-col items-center">
                        <div className="p-2 bg-emerald-600 text-white rounded-full shadow-lg animate-bounce duration-1000">
                          <Compass className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] font-bold text-emerald-800 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded mt-1 shadow-sm font-mono border border-emerald-100">
                          UG LEGON CORE CAMPUS
                        </span>
                      </div>

                      {/* Header bar overlay */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                        <div className="bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-sm border border-slate-200">
                          <span className="w-2 h-2 rounded-full bg-[#009663] animate-pulse"></span>
                          <span className="text-[9px] font-extrabold text-slate-800 font-mono">CAMPUS RIDE</span>
                        </div>
                        <div className="p-1.5 bg-white/90 backdrop-blur-sm rounded-full shadow-sm border border-slate-200">
                          <Shield className="w-3.5 h-3.5 text-emerald-600" />
                        </div>
                      </div>
                    </div>

                    {/* Bottom Sheet mock panel */}
                    <div className="flex-1 bg-white px-4 py-3 flex flex-col border-t border-slate-100 relative">
                      <div className="w-10 h-1 bg-slate-200 rounded self-center mb-2 shrink-0"></div>
                      
                      <h4 className="text-xs font-extrabold text-slate-800 mb-2 font-mono uppercase tracking-wider">
                        Set Location & Vehicle
                      </h4>

                      {/* Inputs */}
                      <div className="space-y-1.5 mb-3 text-[11px] shrink-0">
                        <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-2.5 py-1 bg-slate-50 relative">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0"></span>
                          <input
                            type="text"
                            value={pickupInput}
                            onChange={(e) => setPickupInput(e.target.value)}
                            className="bg-transparent border-none text-[11px] focus:outline-none w-full text-slate-700"
                            placeholder="Campus Pickup Hub"
                          />
                        </div>
                        <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-2.5 py-1 bg-slate-50 relative">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-600 shrink-0"></span>
                          <input
                            type="text"
                            value={dropoffInput}
                            onChange={(e) => setDropoffInput(e.target.value)}
                            className="bg-transparent border-none text-[11px] focus:outline-none w-full text-slate-700"
                            placeholder="Destination"
                          />
                        </div>
                      </div>

                      {/* Category row list selector */}
                      <div className="grid grid-cols-3 gap-1.5 mb-3 shrink-0">
                        {[
                          { id: "economy", name: "Economy", price: "GHS 18.5" },
                          { id: "premium", name: "Premium", price: "GHS 35.0" },
                          { id: "group", name: "Group Pass", price: "GHS 12.0" }
                        ].map((cat) => (
                          <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`p-1.5 rounded-lg border text-center transition-all ${
                              selectedCategory === cat.id 
                                ? "bg-emerald-600 border-emerald-600 text-white font-bold" 
                                : "border-slate-100 hover:bg-slate-50 text-slate-700"
                            }`}
                          >
                            <p className="text-[10px] uppercase font-mono">{cat.name}</p>
                            <p className="text-[9px] font-bold opacity-90">{cat.price}</p>
                          </button>
                        ))}
                      </div>

                      {/* Payment Method Selector Dropdown */}
                      <div className="mb-3">
                        <label className="block text-[9px] font-bold text-slate-400 font-mono uppercase mb-0.5">Pay Gateway</label>
                        <select
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-full bg-slate-50 text-[10px] p-1.5 rounded border border-slate-200 font-bold text-slate-700 outline-none"
                        >
                          <option value="Cash">Cash (Collect at drop-off)</option>
                          <option value="MoMo MTN">Mobile Money (MTN GHS)</option>
                          <option value="MoMo Telecel">Telecel Cash (GHS Paystack)</option>
                          <option value="Card Paystack">Debit Card (GHS Hubtel)</option>
                        </select>
                      </div>

                      {/* Action trigger button */}
                      <div className="mt-auto">
                        {bookingStatus === "idle" && (
                          <button
                            onClick={() => {
                              setBookingStatus("searching");
                              setTimeout(() => {
                                setBookingStatus("confirmed");
                                setTimeout(() => {
                                  setActiveScreen("screen2");
                                  setBookingStatus("idle");
                                }, 1500);
                              }, 2000);
                            }}
                            className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1 shadow-sm font-mono tracking-wider transition-all"
                          >
                            <span>BOOK CAMPUS RIDE</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {bookingStatus === "searching" && (
                          <div className="w-full py-2 bg-slate-900 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-2 font-mono shadow-sm">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                            <span>MATCHING DRIVER...</span>
                          </div>
                        )}

                        {bookingStatus === "confirmed" && (
                          <div className="w-full py-2 bg-emerald-800 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 font-mono shadow-inner">
                            <Check className="w-4 h-4 text-emerald-300 shrink-0" />
                            <span className="text-emerald-200">RIDE MATCHED! SECURING...</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* 2. LIVE LOCATION TRACKING SCREEN MOCK */
                  <div className="flex-1 flex flex-col bg-slate-50 relative">
                    
                    {/* Maps viewport overlay with active car coordinate updates */}
                    <div className="h-[240px] bg-emerald-50 relative flex items-center justify-center overflow-hidden border-b border-slate-100">
                      
                      {/* Pathing graphics */}
                      <div className="absolute inset-0 opacity-20">
                        <div className="w-full h-full bg-[radial-gradient(#1e293b_1.5px,transparent_1.5px)] [background-size:20px_20px]"></div>
                        <svg className="absolute inset-0 w-full h-full">
                          <path
                            d="M 50,55 Q 160,180 290,140"
                            fill="transparent"
                            stroke="#009663"
                            strokeWidth="4"
                            strokeDasharray="6 4"
                          />
                        </svg>
                      </div>

                      {/* Map Icons (Simulating driving coordinate) */}
                      <div 
                        className="absolute z-20 transition-all duration-1000 ease-in-out"
                        style={{
                          left: `${50 + (simProgress * 240)}px`,
                          top: `${55 + (simProgress * 85)}px`,
                        }}
                      >
                        <div className="p-1 px-2.5 bg-emerald-600 text-white rounded-full shadow-lg flex items-center gap-1 text-[9px] font-bold">
                          <Smartphone className="w-2.5 h-2.5 shrink-0 animate-pulse text-emerald-300" />
                          <span>TTU-882-GR</span>
                        </div>
                      </div>

                      {/* Destination point marker flag */}
                      <div className="absolute left-[290px] top-[140px] z-10 shrink-0">
                        <span className="w-3.5 h-3.5 rounded-full bg-rose-600 block border-2 border-white shadow-lg animate-ping absolute"></span>
                        <span className="w-3.5 h-3.5 rounded-full bg-rose-600 block border-2 border-white shadow-lg relative"></span>
                      </div>

                      {/* Top status bar overlay */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                        <div className="bg-white/95 px-2 py-0.5 rounded-full shadow-sm border border-slate-200">
                          <p className="text-[8px] font-extrabold text-emerald-850 font-mono">LIVE TRACKING</p>
                        </div>

                        {/* Emergency red trigger */}
                        <button
                          onClick={() => setShowSosModal(true)}
                          className="px-2.5 py-1 bg-[#DC2626] text-white hover:bg-rose-700 text-[10px] font-extrabold rounded-full shadow-sm animate-pulse flex items-center gap-1 font-mono"
                        >
                          <AlertOctagon className="w-3 h-3 text-white" />
                          <span>SOS SQUAD</span>
                        </button>
                      </div>
                    </div>

                    {/* Live Driver Detail Content Panel */}
                    <div className="flex-1 bg-white px-4 py-3 flex flex-col border-t border-slate-100 relative">
                      <div className="w-10 h-1 bg-slate-200 rounded self-center mb-2 shrink-0"></div>

                      {/* Direction Header Card */}
                      <div className="p-2 border border-slate-100 rounded-lg bg-slate-50 mb-3 text-[11px] shrink-0">
                        <div className="flex items-center justify-between font-mono font-extrabold text-[#009663]">
                          <span>Car Arriving in {getEtaMinutes()} Mins</span>
                          <span className="text-slate-500 font-normal text-[10px]">{getDistanceRemaining()} km left</span>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5 truncate uppercase">
                          En route: {pickupInput}
                        </p>
                      </div>

                      {/* Driver Card Info */}
                      <div className="flex items-center gap-2.5 p-1 mb-2 shrink-0">
                        {/* Mock Avatar */}
                        <div className="w-11 h-11 bg-slate-100 rounded-full border border-slate-200 flex items-center justify-center font-bold text-slate-800 relative">
                          <span>MC</span>
                          <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border border-white"></span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-extrabold text-slate-800 font-mono truncate">Bright Ernest</h4>
                          <p className="text-[10px] text-slate-500 truncate mt-0.5">Toyota Corolla Hybrid</p>
                          <p className="text-[9px] text-[#009663] font-bold mt-0.5 bg-emerald-50/60 inline-block px-1 rounded">TTU-882-GR</p>
                        </div>

                        <div className="text-right">
                          <div className="flex items-center gap-0.5 p-1 bg-amber-50 text-amber-700 rounded text-[10px] font-bold">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500 shrink-0" />
                            <span>4.9</span>
                          </div>
                        </div>
                      </div>

                      {/* Interactive Drive Simulation controllers */}
                      <div className="mt-auto border-t border-slate-100 pt-3">
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => {
                              setIsSimulating(!isSimulating);
                            }}
                            className={`py-1.5 rounded text-[10px] font-bold font-mono uppercase tracking-wider transition-colors ${
                              isSimulating ? "bg-amber-600 text-white" : "bg-emerald-600 text-white"
                            }`}
                          >
                            {isSimulating ? "Pause Trip" : "Simulate Drive"}
                          </button>
                          <button
                            onClick={() => {
                              setIsSimulating(false);
                              setSimProgress(0.1);
                            }}
                            className="py-1.5 bg-slate-200 text-slate-700 hover:bg-slate-350 rounded text-[10px] font-bold font-mono uppercase tracking-wider"
                          >
                            Reset Trip
                          </button>
                        </div>
                        <div className="mt-2 text-[8px] text-center text-slate-400 font-mono">
                          Simulating great-circle coordinates over Legon grid nodes.
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom system pill bar element */}
              <div className="h-6 bg-slate-900 flex items-center justify-center shrink-0">
                <span className="w-24 h-1 bg-slate-700 rounded-full"></span>
              </div>
            </div>

            {/* Active Emergency SOS Panel Overlay Modal */}
            {showSosModal && (
              <div className="absolute inset-0 bg-slate-950/90 flex justify-center items-center p-6 z-40 animate-fadeIn">
                <div className="bg-white rounded-2xl p-5 border border-rose-100 shadow-2xl max-w-[300px] w-full text-center relative">
                  <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <AlertOctagon className="w-7 h-7 shrink-0 animate-ping absolute opacity-45 text-rose-500" />
                    <AlertOctagon className="w-7 h-7 shrink-0 relative" />
                  </div>

                  <h3 className="text-sm font-extrabold text-slate-900 font-mono mb-1">EMERGENCY SOS DESPATCHED</h3>
                  <p className="text-[11px] text-slate-500 leading-normal mb-4">
                    Immediate safety broadcast sent to UG Legon Security Ground Patrol. Telemetry logged at landmark node.
                  </p>

                  {/* Metadata safety breakdown */}
                  <div className="bg-rose-50 border border-rose-100 p-2 rounded-lg text-left text-[10.5px] text-rose-800 font-mono mb-4 space-y-1">
                    <p><strong>GPS Hub Block:</strong> GA-490-6221</p>
                    <p><strong>Rider Account:</strong> Sarah K. (No: +233241-118)</p>
                    <p><strong>Security Patrol Dispatch:</strong> En Route (Est. 1.2Mins)</p>
                  </div>

                  {/* Control Button Actions */}
                  <div className="space-y-1.5 shrink-0">
                    <button
                      onClick={() => setSosAck(true)}
                      className="w-full py-1.5 bg-rose-600 text-white font-bold rounded text-xs font-mono"
                    >
                      {sosAck ? "PATROL ACKNOWLEDGED" : "CONFIRM RESCUE SQUAD"}
                    </button>
                    <button
                      onClick={() => {
                        setShowSosModal(false);
                        setSosAck(false);
                      }}
                      className="w-full py-1.5 bg-slate-100 text-slate-600 font-bold rounded text-xs font-mono"
                    >
                      DISMISS EMERGENCY FALSE ALARM
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* KOTLIN JETPACK COMPOSE SOURCE CODE PANEL */
          <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-800 shadow-md">
            <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#009663] block"></span>
                <span className="text-xs font-mono font-semibold text-emerald-400">
                  {activeScreen === "screen1" ? "MainMapHome.kt" : "LiveTrackingScreen.kt"}
                </span>
              </div>
              <button
                onClick={handleCopyCode}
                className="text-xs bg-slate-800 text-slate-300 hover:text-white border border-slate-700 px-3 py-1 rounded transition-all font-semibold flex items-center gap-1.5"
                id="copy-code-compose"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Screen Code</span>
                  </>
                )}
              </button>
            </div>
            
            <div className="p-4 overflow-auto max-h-[520px] font-mono text-xs text-slate-300 bg-slate-950 scrollbar-thin">
              <pre>
                <code>{activeScreen === "screen1" ? composeScreen1Code : composeScreen2Code}</code>
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
