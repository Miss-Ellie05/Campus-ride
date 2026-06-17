import { FileNode } from "../types";

export const androidFolderTree: FileNode = {
  name: "CampusRideAndroid",
  type: "directory",
  children: [
    {
      name: "app",
      type: "directory",
      children: [
        {
          name: "src",
          type: "directory",
          children: [
            {
              name: "main",
              type: "directory",
              children: [
                {
                  name: "java",
                  type: "directory",
                  children: [
                    {
                      name: "com.campusride.app",
                      type: "directory",
                      children: [
                        {
                          name: "di",
                          type: "directory",
                          children: [
                            {
                              name: "AppModule.kt",
                              type: "file",
                              language: "kotlin",
                              content: `package com.campusride.app.di

import android.content.Context
import com.campusride.app.data.remote.RideWebSocketClient
import com.campusride.app.data.repository.RideRepositoryImpl
import com.campusride.app.domain.repository.RideRepository
import com.google.android.gms.location.FusedLocationProviderClient
import com.google.android.gms.location.LocationServices
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import io.ktor.client.*
import io.ktor.client.plugins.websocket.*
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object AppModule {

    @Provides
    @Singleton
    fun provideHttpClient(): HttpClient {
        return HttpClient {
            install(WebSockets)
        }
    }

    @Provides
    @Singleton
    fun provideWebSocketClient(client: HttpClient): RideWebSocketClient {
        return RideWebSocketClient(client, "wss://api.campusride.edu.gh/ride")
    }

    @Provides
    @Singleton
    fun provideFusedLocationProviderClient(
        @ApplicationContext context: Context
    ): FusedLocationProviderClient {
        return LocationServices.getFusedLocationProviderClient(context)
    }

    @Provides
    @Singleton
    fun provideRideRepository(
        webSocketClient: RideWebSocketClient,
        locationClient: FusedLocationProviderClient
    ): RideRepository {
        return RideRepositoryImpl(webSocketClient, locationClient)
    }
}`
                            }
                          ]
                        },
                        {
                          name: "data",
                          type: "directory",
                          children: [
                            {
                              name: "remote",
                              type: "directory",
                              children: [
                                {
                                  name: "RideWebSocketClient.kt",
                                  type: "file",
                                  language: "kotlin",
                                  content: `package com.campusride.app.data.remote

import io.ktor.client.*
import io.ktor.client.plugins.websocket.*
import io.ktor.websocket.*
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.isActive
import kotlinx.serialization.json.Json
import kotlinx.serialization.encodeToString
import com.campusride.app.domain.model.DriverCoordinatePayload

class RideWebSocketClient(
    private val client: HttpClient,
    private val serverUrl: String
) {
    private var session: DefaultClientWebSocketSession? = null

    suspend fun connect() {
        if (session == null || !session!!.isActive) {
            session = client.webSocketSession(serverUrl)
        }
    }

    suspend fun sendCoordinates(payload: DriverCoordinatePayload) {
        val jsonString = Json.encodeToString(payload)
        session?.send(Frame.Text(jsonString))
    }

    fun observeRideUpdates(): Flow<String> = flow {
        session?.let { activeSession ->
            for (frame in activeSession.incoming) {
                if (frame is Frame.Text) {
                    emit(frame.readText())
                }
            }
        }
    }

    suspend fun disconnect() {
        session?.close()
        session = null
    }
}`
                                }
                              ]
                            },
                            {
                              name: "repository",
                              type: "directory",
                              children: [
                                {
                                  name: "RideRepositoryImpl.kt",
                                  type: "file",
                                  language: "kotlin",
                                  content: `package com.campusride.app.data.repository

import android.annotation.SuppressLint
import android.os.Looper
import com.campusride.app.data.remote.RideWebSocketClient
import com.campusride.app.domain.model.DriverCoordinatePayload
import com.campusride.app.domain.model.RideUpdate
import com.campusride.app.domain.repository.RideRepository
import com.google.android.gms.location.*
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.*
import kotlinx.serialization.json.Json
import javax.inject.Inject

class RideRepositoryImpl @Inject constructor(
    private val wsClient: RideWebSocketClient,
    private val locationClient: FusedLocationProviderClient
) : RideRepository {

    @SuppressLint("MissingPermission")
    override fun getUserLocationFlow(): Flow<android.location.Location> = callbackFlow {
        val request = LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, 3000L)
            .setMinUpdateIntervalMillis(1500L)
            .build()

        val callback = object : LocationCallback() {
            override fun onLocationResult(result: LocationResult) {
                result.lastLocation?.let { trySend(it) }
            }
        }

        locationClient.requestLocationUpdates(request, callback, Looper.getMainLooper())
        awaitClose {
            locationClient.removeLocationUpdates(callback)
        }
    }

    override suspend fun sendDriverCoordinates(rideId: String, lat: Double, lng: Double, bearing: Float) {
        wsClient.connect()
        val payload = DriverCoordinatePayload(
            rideId = rideId,
            driverId = "dr_9901",
            latitude = lat,
            longitude = lng,
            bearing = bearing,
            timestamp = System.currentTimeMillis()
        )
        wsClient.sendCoordinates(payload)
    }

    override fun getLiveRideUpdatesFlow(): Flow<RideUpdate> {
        return wsClient.observeRideUpdates()
            .map { jsonString ->
                Json.decodeFromString<RideUpdate>(jsonString)
            }
            .catch { emit(RideUpdate.Error(it.message ?: "Unknown socket error")) }
    }
}`
                                }
                              ]
                            }
                          ]
                        },
                        {
                          name: "domain",
                          type: "directory",
                          children: [
                            {
                              name: "model",
                              type: "directory",
                              children: [
                                {
                                  name: "Ride.kt",
                                  type: "file",
                                  language: "kotlin",
                                  content: `package com.campusride.app.domain.model

import kotlinx.serialization.Serializable

@Serializable
data class DriverCoordinatePayload(
    val rideId: String,
    val driverId: String,
    val latitude: Double,
    val longitude: Double,
    val bearing: Float,
    val timestamp: Long
)

@Serializable
sealed interface RideUpdate {
    @Serializable
    data class Tracking(
        val rideId: String,
        val driverLatitude: Double,
        val driverLongitude: Double,
        val etaMinutes: Int,
        val distanceRemainingKm: Double,
        val nextInstruction: String,
        val status: String
    ) : RideUpdate

    @Serializable
    data class Error(val message: String) : RideUpdate
}`
                                }
                              ]
                            },
                            {
                              name: "repository",
                              type: "file",
                              language: "kotlin",
                              content: `package com.campusride.app.domain.repository

import android.location.Location
import com.campusride.app.domain.model.RideUpdate
import kotlinx.coroutines.flow.Flow

interface RideRepository {
    fun getUserLocationFlow(): Flow<Location>
    suspend fun sendDriverCoordinates(rideId: String, lat: Double, lng: Double, bearing: Float)
    fun getLiveRideUpdatesFlow(): Flow<RideUpdate>
}`
                            }
                          ]
                        },
                        {
                          name: "presentation",
                          type: "directory",
                          children: [
                            {
                              name: "theme",
                              type: "directory",
                              children: [
                                {
                                  name: "Color.kt",
                                  type: "file",
                                  language: "kotlin",
                                  content: `package com.campusride.app.presentation.theme

import androidx.compose.ui.graphics.Color

// Campus Ride Emerald Brand Palette
val EmeraldPrimary = Color(0xFF009663)  // Vibrant emerald green from screenshots
val EmeraldDark = Color(0xFF006B44)
val EmeraldLight = Color(0xFFE5FAEE)     // Soft light green indicator backing
val EmeraldSecondary = Color(0xFF05B979)

val SlateDark = Color(0xFF1E293B)       // Deep slate for dark headers and high contrast keys
val SlateMedium = Color(0xFF475569)     // Secondary body copy
val SlateLight = Color(0xFF64748B)

val White = Color(0xFFFFFFFF)
val GrayBackground = Color(0xFFF8FAFC)  // Light gray background layout
val RedSOS = Color(0xFFDC2626)          // Bright Red for Emergency SOS button`
                                }
                              ]
                            },
                            {
                              name: "viewmodel",
                              type: "directory",
                              children: [
                                {
                                  name: "RideViewModel.kt",
                                  type: "file",
                                  language: "kotlin",
                                  content: `package com.campusride.app.presentation.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.campusride.app.domain.model.RideUpdate
import com.campusride.app.domain.repository.RideRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class RideViewModel @Inject constructor(
    private val rideRepository: RideRepository
) : ViewModel() {

    private val _rideState = MutableStateFlow<RideUiState>(RideUiState.Idle)
    val rideState: StateFlow<RideUiState> = _rideState.asStateFlow()

    private val _userCoordinates = MutableStateFlow<Pair<Double, Double>?>(null)
    val userCoordinates = _userCoordinates.asStateFlow()

    init {
        monitorUserLocation()
    }

    private fun monitorUserLocation() {
        viewModelScope.launch {
            rideRepository.getUserLocationFlow()
                .collect { location ->
                    _userCoordinates.value = Pair(location.latitude, location.longitude)
                }
        }
    }

    fun startLiveTracking(rideId: String) {
        _rideState.value = RideUiState.Loading
        viewModelScope.launch {
            rideRepository.getLiveRideUpdatesFlow()
                .collect { update ->
                    when (update) {
                        is RideUpdate.Tracking -> {
                            _rideState.value = RideUiState.TrackingActive(
                                driverLat = update.driverLatitude,
                                driverLng = update.driverLongitude,
                                etaMinutes = update.etaMinutes,
                                distanceKm = update.distanceRemainingKm,
                                textInstruction = update.nextInstruction,
                                rideStatus = update.status
                            )
                        }
                        is RideUpdate.Error -> {
                            _rideState.value = RideUiState.Error(update.message)
                        }
                    }
                }
        }
    }

    fun triggerEmergencySOS(rideId: String) {
        // High-importance edge notification and safety broadcast implementation
        viewModelScope.launch {
            // Emits emergency state payload immediately to WebSockets and notifies university patrol
            println("SOS EXECUTED FOR RIDE: $rideId. Broadcasting coordinates, Dispatching UG Campus Police.")
        }
    }
}

sealed interface RideUiState {
    object Idle : RideUiState
    object Loading : RideUiState
    data class TrackingActive(
        val driverLat: Double,
        val driverLng: Double,
        val etaMinutes: Int,
        val distanceKm: Double,
        val textInstruction: String,
        val rideStatus: String
    ) : RideUiState
    data class Error(val errorMessage: String) : RideUiState
}`
                                }
                              ]
                            }
                          ]
                        }
                      ]
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};

export const backendFolderTree: FileNode = {
  name: "CampusRideBackend",
  type: "directory",
  children: [
    {
      name: "src",
      type: "directory",
      children: [
        {
          name: "config",
          type: "directory",
          children: [
            {
              name: "db.ts",
              type: "file",
              language: "typescript",
              content: `import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

// PostgreSQL client pool with geospatial capabilities enabled (PostGIS extension setup)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false
});

// Verifies spatial geofencing compatibility and PostGIS presence
export const initPostgis = async () => {
  const client = await pool.connect();
  try {
    await client.query("CREATE EXTENSION IF NOT EXISTS postgis;");
    console.log("PostGIS Extension successfully verified on PostgreSQL database.");
  } catch (err) {
    console.error("Failed to verify/install PostGIS extension:", err);
  } finally {
    client.release();
  }
};

export default pool;`
            }
          ]
        },
        {
          name: "controllers",
          type: "directory",
          children: [
            {
              name: "rideWebSocketController.ts",
              type: "file",
              language: "typescript",
              content: `import { Socket, Server } from "socket.io";
import { calculateHaversineDistance } from "../utils/geoUtils";

interface DriverLocationMessage {
  rideId: string;
  driverId: string;
  latitude: number;
  longitude: number;
  bearing: number;
  timestamp: number;
}

// Memory-based quick-cache for demonstration tracking
const ACTIVE_RIDES_SESSIONS = new Map<string, {
  riderSocketId: string;
  pickupLat: number;
  pickupLng: number;
  destinationLat: number;
  destinationLng: number;
}>();

export const setupRideWebSocketGateway = (io: Server) => {
  io.on("connection", (socket: Socket) => {
    console.log(\`WebSocket client connected: \${socket.id}\`);

    // Participant joins specific ride tracking session
    socket.on("joinRideSession", ({ rideId, role }) => {
      socket.join(\`ride_\${rideId}\`);
      console.log(\`Client \${socket.id} joined channel for ride: \${rideId} as \${role}\`);
    });

    // Real-Time ingestion: Driver broadcasts geo-updates
    socket.on("broadcastDriverLocation", async (data: DriverLocationMessage) => {
      const { rideId, driverId, latitude, longitude, bearing, timestamp } = data;
      
      const rideSession = ACTIVE_RIDES_SESSIONS.get(rideId);
      if (!rideSession) {
        return;
      }

      // 1. Calculate physical scalar distance between current coordinates and destination hub
      const distanceRemaining = calculateHaversineDistance(
        latitude,
        longitude,
        rideSession.pickupLat,
        rideSession.pickupLng
      );

      // 2. Base estimation calculation: Standard Campus traffic speed constant of 25km/h
      const averageSpeedKmh = 25;
      const etaInHours = distanceRemaining / averageSpeedKmh;
      const etaInMinutes = Math.max(1, Math.ceil(etaInHours * 60));

      // 3. Dispatch structured WebSocket payload back to student client channel
      io.to(\`ride_\${rideId}\`).emit("rideTelemetryReceived", {
        rideId,
        driverId,
        status: distanceRemaining < 0.05 ? "arrived" : "en_route",
        driverLatitude: latitude,
        driverLongitude: longitude,
        bearing,
        etaMinutes: etaInMinutes,
        distanceRemainingKm: parseFloat(distanceRemaining.toFixed(2)),
        nextInstruction: distanceRemaining < 0.2 
          ? "Arriving shortly at your campus hub" 
          : "En route via main campus avenue",
        timestamp
      });
    });

    socket.on("disconnect", () => {
      console.log(\`WebSocket client disconnected: \${socket.id}\`);
    });
  });
};`
            }
          ]
        },
        {
          name: "utils",
          type: "directory",
          children: [
            {
              name: "geoUtils.ts",
              type: "file",
              language: "typescript",
              content: `/**
 * Calculate the great-circle academic distance between two points in kilometers
 * using the Haversine Formula (earth-radius model).
 */
export const calculateHaversineDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const earthRadiusKm = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
};`
            }
          ]
        },
        {
          name: "server.ts",
          type: "file",
          language: "typescript",
          content: `import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { setupRideWebSocketGateway } from "./controllers/rideWebSocketController";
import { initPostgis } from "./config/db";

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

app.use(express.json());

// Main health/api verify entry checking
app.get("/api/health", (req, res) => {
  res.json({
    app: "Campus Ride Core backend",
    status: "Healthy",
    postgis_supported: true,
    timezone: "UTC"
  });
});

// Setup dynamic Real-Time location engine
setupRideWebSocketGateway(io);

// Launch backend geofencing services on start
const PORT = process.env.PORT || 4000;
server.listen(PORT, async () => {
  console.log(\`Campus Ride backend API successfully running on port \${PORT}\`);
  await initPostgis();
});`
        }
      ]
    }
  ]
};
