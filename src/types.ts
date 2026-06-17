export interface FileNode {
  name: string;
  type: "file" | "directory";
  children?: FileNode[];
  content?: string;
  language?: string;
}

export interface CampusHub {
  name: string;
  lat: number;
  lng: number;
  description: string;
  postGPS: string; // Ghana Post GPS Digital Address
}

export interface CampusData {
  id: string;
  name: string;
  location: string;
  center: { lat: number; lng: number };
  hubs: CampusHub[];
  landmarks: string[];
}

export interface RideCategory {
  id: string;
  name: string;
  tagline: string;
  capacity: string;
  basePriceGHS: number;
  etaMinutes: number;
  iconName: string;
}

export interface ActiveRideState {
  riderName: string;
  driverName: string;
  driverRating: number;
  driverCar: string;
  driverPlate: string;
  pickupName: string;
  destinationName: string;
  status: "searching" | "accepted" | "arriving" | "live_tracking" | "arrived";
  driverLat: number;
  driverLng: number;
  pickupLat: number;
  pickupLng: number;
  destinationLat: number;
  destinationLng: number;
  eta: string;
  distanceKm: number;
  progress: number; // 0 to 1
}
