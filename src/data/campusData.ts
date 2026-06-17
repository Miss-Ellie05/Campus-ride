import { CampusData, RideCategory } from "../types";

export const ghanaCampuses: CampusData[] = [
  {
    id: "ug_legon",
    name: "University of Ghana (UG Legon)",
    location: "Accra, Greater Accra",
    center: { lat: 5.6515, lng: -0.1873 },
    hubs: [
      {
        name: "Main Quad (Balme Library Hub)",
        lat: 5.6510,
        lng: -0.1865,
        description: "Central Academic Hub - 24/7 Monitored Pick-up",
        postGPS: "GA-490-6221"
      },
      {
        name: "Engineering Gate Hub",
        lat: 5.6542,
        lng: -0.1841,
        description: "Primary STEM Entry gate - Safe zone",
        postGPS: "GA-492-1080"
      },
      {
        name: "Night Market Hub",
        lat: 5.6475,
        lng: -0.1902,
        description: "Lively Campus food and grocery hub",
        postGPS: "GA-493-2200"
      },
      {
        name: "Pentagon Hall Hub",
        lat: 5.6585,
        lng: -0.1895,
        description: "Hostel Zone main passenger terminal",
        postGPS: "GA-495-4421"
      }
    ],
    landmarks: [
      "Balme Library Circle",
      "J.H. Nketia Archives",
      "UG Stadium Hub",
      "Vanguard Security Gate",
      "Commonwealth Hall (Vandal City)",
      "University Post Office"
    ]
  },
  {
    id: "knust",
    name: "Kwame Nkrumah University (KNUST)",
    location: "Kumasi, Ashanti Region",
    center: { lat: 6.6745, lng: -1.5714 },
    hubs: [
      {
        name: "Unity Hall (Conti) Hub",
        lat: 6.6760,
        lng: -1.5695,
        description: "High volume hostel district drop-off",
        postGPS: "AK-315-9902"
      },
      {
        name: "Commercial Area Hub",
        lat: 6.6730,
        lng: -1.5732,
        description: "Banking and telecom campus strip",
        postGPS: "AK-318-1025"
      },
      {
        name: "Engineering Gate Hub",
        lat: 6.6788,
        lng: -1.5701,
        description: "College of Engineering primary entrance",
        postGPS: "AK-320-1188"
      }
    ],
    landmarks: [
      "Royal Parade Grounds",
      "Great Hall Plaza",
      "Conti Roundabout",
      "KNUST Police Post",
      "Republic Hall Gate"
    ]
  },
  {
    id: "ucc",
    name: "University of Cape Coast (UCC)",
    location: "Cape Coast, Central Region",
    center: { lat: 5.1154, lng: -1.2789 },
    hubs: [
      {
        name: "Science Quad Hub",
        lat: 5.1165,
        lng: -1.2765,
        description: "Main Academic cluster entrance",
        postGPS: "CC-012-4411"
      },
      {
        name: "Casely Hayford Gate",
        lat: 5.1132,
        lng: -1.2825,
        description: "Primary South campus transit center",
        postGPS: "CC-015-8822"
      }
    ],
    landmarks: [
      "Old Library Quad",
      "UCC Beach Overlook",
      "Sasakawa Chalets",
      "Sam Jonah Library"
    ]
  },
  {
    id: "ashesi",
    name: "Ashesi University",
    location: "Berekuso, Eastern Region",
    center: { lat: 5.7602, lng: -0.2198 },
    hubs: [
      {
        name: "Archer Hall Hub",
        lat: 5.7598,
        lng: -0.2185,
        description: "Central administrative courtyard",
        postGPS: "EE-290-7714"
      },
      {
        name: "Warren Library Gate Hub",
        lat: 5.7611,
        lng: -0.2210,
        description: "Academic quad dropoff point",
        postGPS: "EE-291-1049"
      }
    ],
    landmarks: [
      "Ashesi Hilltop Gazebo",
      "Berekuso Town Junction",
      "Sports Pavilion",
      "Engineering Design Lab"
    ]
  }
];

export const rideCategories: RideCategory[] = [
  {
    id: "economy",
    name: "Economy",
    tagline: "Eco-lite compact",
    capacity: "4 seats",
    basePriceGHS: 18.5,
    etaMinutes: 3,
    iconName: "Car"
  },
  {
    id: "premium",
    name: "Premium",
    tagline: "Luxury Sedan (Elite aircon)",
    capacity: "4 seats",
    basePriceGHS: 35.0,
    etaMinutes: 4,
    iconName: "Award"
  },
  {
    id: "group",
    name: "Group Ride",
    tagline: "Shared Minivan & Pool",
    capacity: "6 seats",
    basePriceGHS: 12.0,
    etaMinutes: 7,
    iconName: "Users"
  }
];

export interface SavedRoute {
  id: string;
  name: string;
  pickup: string;
  destination: string;
}

export const savedRoutesSamples: SavedRoute[] = [
  {
    id: "r1",
    name: "Academic Dash",
    pickup: "Pentagon Hall Hub",
    destination: "Main Quad (Balme Library Hub)"
  },
  {
    id: "r2",
    name: "Midnight Snack",
    pickup: "Engineering Gate Hub",
    destination: "Night Market Hub"
  },
  {
    id: "r3",
    name: "Library Run",
    pickup: "Night Market Hub",
    destination: "Main Quad (Balme Library Hub)"
  }
];
