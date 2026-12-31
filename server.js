const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT) || 3000;
// PINs come from the environment only. No defaults: if unset, protected APIs return 503.
const DRIVER_PIN = process.env.DRIVER_PIN || '';
const ADMIN_PIN = process.env.ADMIN_PIN || '';
const COMMISSION_PERCENT = (() => { const n = Number(process.env.COMMISSION_PERCENT); return Number.isFinite(n) && n >= 0 && n <= 100 ? n : 10; })();
const HOST = '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'bookings.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Brand Configuration directly sourced from Riddhi Shiddhi Cab Service flyer
const BRAND_CONFIG = {
  name: 'Riddhi Shiddhi Cab Service',
  shortName: 'Riddhi Shiddhi',
  taglineTop: 'ON TIME EXPRESS',
  taglineBottom: 'YOUR TRUSTED TRAVEL PARTNER',
  whatsapp: '+91 8860518404',
  whatsappRaw: '918860518404',
  phone: '+91 9810248288',
  phoneRaw: '+919810248288',
  currency: '₹',
  supportHours: '24×7 Express Dispatch',
  serviceAreas: 'Faridabad ↔ Greater Noida (All Colleges & Knowledge Park I–V) · Delhi NCR'
};

const FLEET = [
  {
    id: 'hatchback',
    name: 'Express Hatchback',
    models: 'Swift / WagonR / Celerio',
    badge: 'Best Value',
    seats: 4,
    luggage: 2,
    ac: true,
    etaMin: null,
    image: '/assets/fleet-hatchback.jpg',
    localBase: 60,
    localIncludedKm: 2,
    localPerKm: 13,
    airportFixed: 749,
    outstationPerKm: 11,
    rental4hr40km: 799,
    rental8hr80km: 1499,
    rental12hr120km: 2099,
    driverAllowance: 250
  },
  {
    id: 'sedan',
    name: 'Swift Dzire Sedan',
    models: 'Dzire / Aura / Amaze',
    badge: 'Most Popular',
    seats: 4,
    luggage: 3,
    ac: true,
    etaMin: null,
    image: '/assets/fleet-sedan.jpg',
    localBase: 75,
    localIncludedKm: 2,
    localPerKm: 15,
    airportFixed: 899,
    outstationPerKm: 12.5,
    rental4hr40km: 949,
    rental8hr80km: 1799,
    rental12hr120km: 2499,
    driverAllowance: 300
  },
  {
    id: 'ertiga',
    name: 'Ertiga Express SUV',
    models: 'Maruti Suzuki Ertiga (6+1)',
    badge: 'Signature Fleet',
    featured: true,
    seats: 6,
    luggage: 4,
    ac: true,
    etaMin: null,
    image: '/assets/fleet-ertiga.jpg',
    localBase: 100,
    localIncludedKm: 2,
    localPerKm: 19,
    airportFixed: 1199,
    outstationPerKm: 15,
    rental4hr40km: 1249,
    rental8hr80km: 2299,
    rental12hr120km: 3199,
    driverAllowance: 350
  },
  {
    id: 'innova',
    name: 'Innova Crysta Prime',
    models: 'Toyota Innova Crysta / Hycross',
    badge: 'Luxury MPV',
    seats: 7,
    luggage: 5,
    ac: true,
    etaMin: null,
    image: '/assets/fleet-innova.jpg',
    localBase: 140,
    localIncludedKm: 2,
    localPerKm: 24,
    airportFixed: 1699,
    outstationPerKm: 20,
    rental4hr40km: 1699,
    rental8hr80km: 3199,
    rental12hr120km: 4499,
    driverAllowance: 450
  }
];

const SEED_DRIVERS = [
  {
    id: 'drv-1',
    name: 'Ratnesh',
    phone: '+91 9810248288',
    rating: null,
    trips: 0,
    vehicleId: 'ertiga',
    vehicleModel: 'Riddhi Shiddhi Cab',
    plate: '',
    experience: '',
    photo: 'assets/driver-ratnesh.jpg'
  },
  {
    id: 'drv-2',
    name: 'Rishi Kumar',
    phone: '+91 8802807111',
    rating: null,
    trips: 0,
    vehicleId: 'ertiga',
    vehicleModel: 'Riddhi Shiddhi Cab',
    plate: '',
    experience: '',
    photo: 'assets/rishi.jpg'
  }
];

// Curated locations with normalized map coordinates (x: 0..600, y: 0..380)
// Focused on Faridabad <-> Greater Noida (All Colleges & Knowledge Park I-V) + Delhi NCR
const LOCATIONS = [
  // --- Faridabad Pickup Hubs ---
  { id: 'fbd-sec15', name: 'Faridabad Sector 15 (Metro / Market)', area: 'Faridabad, Haryana', category: 'faridabad', x: 215, y: 320 },
  { id: 'fbd-nit', name: 'Faridabad NIT (Railway Station / Hardware Chowk)', area: 'Faridabad, Haryana', category: 'faridabad', x: 238, y: 334 },
  { id: 'fbd-old', name: 'Old Faridabad (Metro & Railway Station)', area: 'Faridabad, Haryana', category: 'faridabad', x: 202, y: 306 },
  { id: 'fbd-ballabhgarh', name: 'Ballabhgarh (Bus Stand / Metro)', area: 'Faridabad, Haryana', category: 'faridabad', x: 228, y: 356 },
  { id: 'fbd-sec21', name: 'Faridabad Sector 21C / Escorts Mujesar', area: 'Faridabad, Haryana', category: 'faridabad', x: 248, y: 318 },
  { id: 'fbd-ajronda', name: 'Neelam Chowk Ajronda Metro', area: 'Faridabad, Haryana', category: 'faridabad', x: 222, y: 314 },
  { id: 'fbd-bypass', name: 'Faridabad Bypass Road (Sector 37 / Badarpur Border)', area: 'Faridabad, Haryana', category: 'faridabad', x: 265, y: 288 },

  // --- Greater Noida Knowledge Park & ALL Colleges ---
  { id: 'gn-kp3', name: 'Knowledge Park III (Sharda / GL Bajaj / ITS Hub)', area: 'Greater Noida · Knowledge Park', category: 'college', x: 525, y: 248 },
  { id: 'gn-kp2', name: 'Knowledge Park II (NIET / GNIOT / IILM / Metro)', area: 'Greater Noida · Knowledge Park', category: 'college', x: 506, y: 270 },
  { id: 'gn-kp1', name: 'Knowledge Park I (KP-1 Institutional Hub)', area: 'Greater Noida · Knowledge Park', category: 'college', x: 486, y: 282 },
  { id: 'gn-kp5', name: 'Knowledge Park V / Sector 17-A (Galgotias / NIU)', area: 'Greater Noida · Knowledge Park', category: 'college', x: 542, y: 300 },
  { id: 'gn-sharda', name: 'Sharda University (Knowledge Park III)', area: 'Plot 32-34, Greater Noida', category: 'college', x: 528, y: 245 },
  { id: 'gn-galgotias', name: 'Galgotias University (Sector 17-A / Yamuna Expy)', area: 'Greater Noida · Knowledge Park V', category: 'college', x: 546, y: 306 },
  { id: 'gn-niu', name: 'Noida International University (NIU)', area: 'Plot 1, Sector 17-A, Greater Noida', category: 'college', x: 540, y: 294 },
  { id: 'gn-bennett', name: 'Bennett University (Times of India Group)', area: 'Plot 8-11, TechZone II, Greater Noida', category: 'college', x: 554, y: 268 },
  { id: 'gn-niet', name: 'NIET (Noida Institute of Engineering & Technology)', area: 'Plot 19, Knowledge Park II, Greater Noida', category: 'college', x: 510, y: 268 },
  { id: 'gn-gniot', name: 'GNIOT (Greater Noida Institute of Technology)', area: 'Plot 7, Knowledge Park II, Greater Noida', category: 'college', x: 502, y: 265 },
  { id: 'gn-glbajaj', name: 'GL Bajaj Institute of Technology & Management', area: 'Plot 2, Knowledge Park III, Greater Noida', category: 'college', x: 522, y: 252 },
  { id: 'gn-iilm', name: 'IILM University Greater Noida', area: 'Plot 16-18, Knowledge Park II', category: 'college', x: 512, y: 274 },
  { id: 'gn-its', name: 'ITS Engineering & Dental College', area: 'Plot 46, Knowledge Park III, Greater Noida', category: 'college', x: 531, y: 254 },
  { id: 'gn-accurate', name: 'Accurate Institute of Management & Technology', area: 'Plot 49, Knowledge Park III, Greater Noida', category: 'college', x: 526, y: 242 },
  { id: 'gn-mangalmay', name: 'Mangalmay Institute of Engineering & Tech', area: 'Plot 8, Knowledge Park II, Greater Noida', category: 'college', x: 504, y: 276 },
  { id: 'gn-lloyd', name: 'Lloyd Law College & Lloyd Institute', area: 'Plot 11, Knowledge Park II, Greater Noida', category: 'college', x: 516, y: 262 },
  { id: 'gn-dronacharya', name: 'Dronacharya Group of Institutions', area: 'Plot 27, Knowledge Park III, Greater Noida', category: 'college', x: 533, y: 249 },
  { id: 'gn-jims', name: 'JIMS Greater Noida / Janhit College of Law', area: 'Knowledge Park III, Greater Noida', category: 'college', x: 519, y: 258 },
  { id: 'gn-parchowk', name: 'Pari Chowk (Alpha / Knowledge Park Gateway)', area: 'Greater Noida, UP', category: 'hub', x: 468, y: 254 },
  { id: 'gn-expomart', name: 'India Expo Mart (Knowledge Park II)', area: 'Greater Noida, UP', category: 'hub', x: 494, y: 286 },

  // --- Noida, Delhi NCR & Airport Hubs ---
  { id: 'noida18', name: 'Noida Sector 18 (Atta Market / Metro)', area: 'Noida, UP', category: 'hub', x: 392, y: 196 },
  { id: 'noida62', name: 'Noida Sector 62', area: 'Noida, UP', category: 'business', x: 412, y: 138 },
  { id: 'cp', name: 'Connaught Place (Rajiv Chowk)', area: 'Central Delhi', category: 'hub', x: 295, y: 165 },
  { id: 'igi-t3', name: 'IGI Airport Terminal 3', area: 'Palam, New Delhi', category: 'airport', x: 130, y: 240 },
  { id: 'igi-t1', name: 'IGI Airport Terminal 1', area: 'Mahipalpur, Delhi', category: 'airport', x: 158, y: 264 },
  { id: 'ndls', name: 'New Delhi Railway Station', area: 'Paharganj, Ajmeri Gate', category: 'railway', x: 318, y: 150 },
  { id: 'hazrat', name: 'Hazrat Nizamuddin Railway Station', area: 'South Central Delhi', category: 'railway', x: 332, y: 222 },
  { id: 'cyberhub', name: 'DLF Cyber City', area: 'Gurugram, Haryana', category: 'business', x: 135, y: 315 },
  { id: 'dwarka', name: 'Dwarka Sector 21', area: 'West Delhi', category: 'hub', x: 90, y: 215 },
];

const POPULAR_ROUTES = [
  {
    id: 'route-fbd-kp3',
    label: 'Faridabad → Knowledge Park III (Sharda / GL Bajaj)',
    tag: 'College Express',
    tripType: 'local',
    pickupId: 'fbd-sec15',
    dropId: 'gn-kp3',
    distanceKm: 51.8,
    durationMin: 82
  },
  {
    id: 'route-fbd-kp2',
    label: 'Faridabad → Knowledge Park II (NIET / GNIOT / IILM)',
    tag: 'Top Student Route',
    tripType: 'local',
    pickupId: 'fbd-sec15',
    dropId: 'gn-kp2',
    distanceKm: 49.4,
    durationMin: 78
  },
  {
    id: 'route-fbd-galgotias',
    label: 'Faridabad → Galgotias / NIU (KP-5)',
    tag: 'Direct Cab',
    tripType: 'local',
    pickupId: 'fbd-nit',
    dropId: 'gn-galgotias',
    distanceKm: 54.6,
    durationMin: 86
  },
  {
    id: 'route-fbd-bennett',
    label: 'Faridabad → Bennett University / Pari Chowk',
    tag: 'Fast Highway',
    tripType: 'local',
    pickupId: 'fbd-old',
    dropId: 'gn-bennett',
    distanceKm: 53.2,
    durationMin: 84
  }
];

const PROMO_CODES = {}; // No active promos. Add codes here only when really offered.

const VALID_STATUSES = ['pending','confirmed',
  'driver_arriving',
  'arrived',
  'in_progress',
  'completed',
  'cancelled'
];

function haversineKm(locA, locB) {
  // Special exact corridor: Faridabad <-> Greater Noida (All Colleges & Knowledge Park I-V)
  const isFbdToGn =
    (locA.category === 'faridabad' && (locB.category === 'college' || locB.id.startsWith('gn-'))) ||
    (locB.category === 'faridabad' && (locA.category === 'college' || locA.id.startsWith('gn-')));

  if (isFbdToGn) {
    // Real road distance via Badarpur / Kalindi Kunj -> Noida-Greater Noida Expressway -> Knowledge Park
    const dx = locA.x - locB.x;
    const dy = locA.y - locB.y;
    const px = Math.hypot(dx, dy);
    // Typical Faridabad Sec 15 (215,320) -> KP-3 (525,248) is px=318 -> ~51.8 km
    const km = Math.round((44 + (px - 260) * 0.135) * 10) / 10;
    return Math.max(45.5, Math.min(62.5, km));
  }

  // Convert normalized SVG coords into realistic Delhi-NCR + Outstation km scale
  const dx = locA.x - locB.x;
  const dy = locA.y - locB.y;
  const px = Math.hypot(dx, dy);

  // Outstation locations represent intercity distances
  const isLong = locA.category === 'outstation' || locB.category === 'outstation';

  if (isLong) {
    const baseLong = Math.max(140, Math.round(px * 0.72));
    const localOffset = Math.round((px % 22) * 0.45 * 10) / 10;
    return Math.round((baseLong + localOffset) * 10) / 10;
  }

  // Non-linear metro scale matching realistic Delhi NCR distances (CP->IGI ~22km, CP->NDLS ~5km)
  const km = Math.max(3.2, Math.round((Math.pow(px, 1.25) * 0.032 + 2.8) * 10) / 10);
  return km;
}

function estimateRoadRoute(pickupText, dropText) {
  const findLoc = (q) => {
    if (!q) return null;
    const norm = q.trim().toLowerCase();
    return (
      LOCATIONS.find((l) => l.name.toLowerCase() === norm) ||
      LOCATIONS.find((l) => l.name.toLowerCase().includes(norm) || norm.includes(l.id))
    );
  };

  const locA = findLoc(pickupText);
  const locB = findLoc(dropText);

  if (locA && locB && locA.id === locB.id) {
    return { distanceKm: 5.2, durationMin: 14, pickupLoc: locA, dropLoc: locB };
  }

  if (locA && locB) {
    const distanceKm = haversineKm(locA, locB);
    const isFbdGn =
      (locA.category === 'faridabad' && (locB.category === 'college' || locB.id.startsWith('gn-'))) ||
      (locB.category === 'faridabad' && (locA.category === 'college' || locA.id.startsWith('gn-')));
    const isHighway = locA.category === 'outstation' || locB.category === 'outstation';
    const avgSpeedKmh = isHighway ? 56 : isFbdGn ? 38 : distanceKm > 18 ? 34 : 26;
    const durationMin = Math.max(10, Math.round((distanceKm / avgSpeedKmh) * 60));
    return { distanceKm, durationMin, pickupLoc: locA, dropLoc: locB };
  }

  // Deterministic realistic estimate for custom typed addresses (including typed Faridabad / Knowledge Park)
  const combined = `${pickupText}|${dropText}`.toLowerCase();
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    hash = (hash * 31 + combined.charCodeAt(i)) >>> 0;
  }
  const mentionsFbd = /faridabad|ballabhgarh|nit|ajronda|mujesar|badarpur/i.test(combined);
  const mentionsGn = /greater noida|knowledge park|kp[- ]?[12345]|sharda|galgotias|bennett|niet|gniot|gl bajaj|iilm|its |niu|noida international|accurate|mangalmay|lloyd|dronacharya|jims|pari chowk/i.test(combined);

  let distanceKm;
  let durationMin;
  if (mentionsFbd && mentionsGn) {
    distanceKm = Math.round((47.5 + (hash % 85) / 10) * 10) / 10;
    durationMin = Math.round((distanceKm / 38) * 60);
  } else if (/chandigarh|haridwar|rishikesh|dehradun|shimla|mumbai|lucknow|mathura|vrindavan/i.test(combined)) {
    distanceKm = 165 + (hash % 130);
    durationMin = Math.round((distanceKm / 54) * 60);
  } else {
    distanceKm = 6 + (hash % 240) / 10;
    durationMin = Math.max(12, Math.round((distanceKm / 28) * 60));
  }

  return {
    distanceKm: Math.round(distanceKm * 10) / 10,
    durationMin,
    pickupLoc: locA || LOCATIONS[0],
    dropLoc: locB || LOCATIONS[7]
  };
}

function isNightTime(scheduledTime) {
  if (!scheduledTime) return false;
  const match = String(scheduledTime).match(/(\d{1,2}):(\d{2})/);
  if (!match) return false;
  const hour = Number(match[1]);
  return hour >= 23 || hour < 5;
}

function computeFareForVehicle(vehicle, params) {
  const {
    tripType = 'local',
    tripSubType = 'oneway',
    distanceKm = 12,
    rentalPackage = '8hr_80km',
    scheduledTime = '',
    promoCode = ''
  } = params;

  let baseFare = 0;
  let distanceFare = 0;
  let driverAllowance = 0;
  let airportFee = 0;
  let nightCharge = 0;
  let timeFare = 0;
  let surgeCharge = 0;

  const night = isNightTime(scheduledTime);

  if (tripType === 'airport') {
    baseFare = vehicle.airportFixed;
    airportFee = 150; // Airport parking & fastag pickup allowance
    if (night) nightCharge = 150;
  } else if (tripType === 'rental') {
    if (rentalPackage === '4hr_40km') {
      baseFare = vehicle.rental4hr40km;
      if (distanceKm > 40) distanceFare = Math.round((distanceKm - 40) * (vehicle.localPerKm * 0.85));
    } else if (rentalPackage === '12hr_120km') {
      baseFare = vehicle.rental12hr120km;
      if (distanceKm > 120) distanceFare = Math.round((distanceKm - 120) * (vehicle.localPerKm * 0.85));
    } else {
      baseFare = vehicle.rental8hr80km;
      if (distanceKm > 80) distanceFare = Math.round((distanceKm - 80) * (vehicle.localPerKm * 0.85));
    }
    if (night) nightCharge = 150;
  } else if (tripType === 'outstation') {
    const billedKm = tripSubType === 'roundtrip' ? Math.max(250, Math.round(distanceKm * 2)) : Math.max(130, Math.round(distanceKm));
    baseFare = Math.round(billedKm * vehicle.outstationPerKm);
    const days = Math.max(1, Math.ceil(billedKm / 300));
    driverAllowance = vehicle.driverAllowance * days;
    if (night) nightCharge = 250;
  } else {
    // Local city ride
    baseFare = vehicle.localBase;
    const extraKm = Math.max(0, distanceKm - vehicle.localIncludedKm);
    distanceFare = Math.round(extraKm * vehicle.localPerKm);
    const estMin = Math.max(10, Math.round((distanceKm / 28) * 60));
    timeFare = Math.round(estMin * 1.5);
    surgeCharge = 0; // No surge pricing.
    if (night) nightCharge = 100;
  }

  const subtotal = Math.round(baseFare + distanceFare + timeFare + surgeCharge + driverAllowance + airportFee + nightCharge);

  // Apply promo code if valid
  let discount = 0;
  let appliedPromo = null;
  const promoKey = String(promoCode || '').trim().toUpperCase();
  if (promoKey && PROMO_CODES[promoKey]) {
    const promo = PROMO_CODES[promoKey];
    if (!promo.minFare || subtotal >= promo.minFare) {
      if (promo.type === 'percent') {
        discount = Math.min(promo.maxDiscount || Infinity, Math.round((subtotal * promo.value) / 100));
      } else {
        discount = Math.min(subtotal - 50, promo.value);
      }
      appliedPromo = promo;
    }
  }

  const total = Math.max(99, subtotal - discount);
  const advancePayable = tripType === 'outstation' ? Math.round(total * 0.2) : 0;

  return {
    vehicleId: vehicle.id,
    vehicleName: vehicle.name,
    models: vehicle.models,
    badge: vehicle.badge,
    featured: Boolean(vehicle.featured),
    seats: vehicle.seats,
    luggage: vehicle.luggage,
    etaMin: vehicle.etaMin,
    image: vehicle.image,
    breakdown: {
      baseFare,
      distanceFare,
      driverAllowance,
      airportFee,
      nightCharge,
      timeFare,
      surgeCharge,
      discount,
      appliedPromo: appliedPromo ? appliedPromo.code : null,
      promoLabel: appliedPromo ? appliedPromo.label : null
    },
    total,
    advancePayable
  };
}

function seedInitialBookings() {
  return [];
}

function loadBookings() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const initial = seedInitialBookings();
      fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : seedInitialBookings();
  } catch (err) {
    console.error('Failed to read bookings DB:', err);
    return seedInitialBookings();
  }
}

function saveBookings(bookings) {
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(bookings, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

let bookingsStore = loadBookings();

const DRIVERS_DB_PATH = path.join(DATA_DIR, 'drivers.json');
function loadDrivers(){
  try{
    if(fs.existsSync(DRIVERS_DB_PATH)){
      const parsed=JSON.parse(fs.readFileSync(DRIVERS_DB_PATH,'utf8'));
      if(Array.isArray(parsed)&&parsed.length){
        let changed=false;
        for(const d of SEED_DRIVERS){
          const mob=String(d.phone||'').replace(/\D/g,'').slice(-10);
          if(!parsed.some(x=>String(x.mobile||x.phone||'').replace(/\D/g,'').slice(-10)===mob)){
            parsed.push({...d,mobile:mob,carNumber:d.plate||'',photo:d.photo.startsWith('/')?d.photo:'/'+d.photo});changed=true;
          }
        }
        if(changed){try{fs.writeFileSync(DRIVERS_DB_PATH,JSON.stringify(parsed,null,2),'utf8');}catch(e){}}
        return parsed;
      }
    }
  }catch(e){console.error('drivers load',e);}
  const seed=SEED_DRIVERS.map(d=>({...d,mobile:String(d.phone||'').replace(/\D/g,'').slice(-10),carNumber:d.plate||'',photo:d.photo.startsWith('/')?d.photo:'/'+d.photo}));
  try{fs.writeFileSync(DRIVERS_DB_PATH,JSON.stringify(seed,null,2),'utf8');}catch(e){}
  return seed;
}
function saveDrivers(){const t=DRIVERS_DB_PATH+'.tmp';fs.writeFileSync(t,JSON.stringify(driversStore,null,2),'utf8');fs.renameSync(t,DRIVERS_DB_PATH);}
let driversStore=loadDrivers();
const driverState={}; // id -> {online,lat,lon,at}
const STALE_MS = 180000; // driver presence/location older than 180s is stale
function normMobile(v){let d=String(v||'').replace(/\D/g,'');if(d.length===12&&d.startsWith('91'))d=d.slice(2);if(d.length===11&&d.startsWith('0'))d=d.slice(1);return d;}
function safeEq(a,b){if(!a||!b)return false;const ba=Buffer.from(String(a));const bb=Buffer.from(String(b));return ba.length===bb.length&&crypto.timingSafeEqual(ba,bb);}
function driverPinOk(req){return safeEq(req.headers['x-driver-pin'],DRIVER_PIN);}
// Admin PIN via x-admin-pin (x-driver-pin carrying the admin PIN also accepted for older admin UI).
function adminOk(req){return safeEq(req.headers['x-admin-pin'],ADMIN_PIN)||safeEq(req.headers['x-driver-pin'],ADMIN_PIN);}
function pinOk(req){return driverPinOk(req);}
// Returns true if allowed; otherwise sends 503 (not configured) / 401 and returns false.
function requireAdmin(req,res){
  if(!ADMIN_PIN){sendJson(res,503,{error:'Admin access not configured: set ADMIN_PIN environment variable.'});return false;}
  if(!adminOk(req)){sendJson(res,401,{error:'Admin PIN required'});return false;}
  return true;
}
function requireDriver(req,res){
  if(!DRIVER_PIN){sendJson(res,503,{error:'Driver access not configured: set DRIVER_PIN environment variable.'});return false;}
  if(!driverPinOk(req)){sendJson(res,401,{error:'Driver PIN required'});return false;}
  return true;
}
function driverFresh(st){return !!(st&&st.online&&st.at&&(Date.now()-st.at)<=STALE_MS);}
function publicDriver(d,full){
  const st=driverState[d.id]||{};
  const online=driverFresh(st);
  const out={id:d.id,name:d.name,phone:d.phone||('+91 '+d.mobile),mobile:d.mobile,rating:(d.rating==null?null:d.rating),trips:d.trips||0,vehicleId:d.vehicleId||'ertiga',vehicleModel:d.vehicleModel||'Riddhi Shiddhi Cab',plate:d.carNumber||d.plate||'',carNumber:d.carNumber||d.plate||'',experience:d.experience||'',photo:d.photo||'/assets/driver-ratnesh.jpg',online};
  if(full) out.location=(online&&st.lat!=null)?{lat:st.lat,lon:st.lon,at:st.at}:null;
  return out;
}
function hashToken(t){return crypto.createHash('sha256').update(String(t)).digest('hex');}
function customerTokenOk(req,b){
  const t=req.headers['x-customer-token'];
  return !!(t&&b&&b.customerTokenHash&&safeEq(hashToken(t),b.customerTokenHash));
}
function maskPhone(phone){
  const d=String(phone||'').replace(/\D/g,'').slice(-10);
  return d.length===10?('+91 ******'+d.slice(-3)):'******';
}
const CONFIRMED_PLUS=['confirmed','driver_arriving','arrived','in_progress','completed'];
// Role-sanitized booking view. role: 'customer' | 'driver' | 'admin'
// - OTP only for the customer-token holder. Token hash never leaves the server.
// - Driver detail only after confirmed+ (or cancelled after confirmation).
// - Pending bookings: customer phone masked for drivers.
function bookingView(b,role){
  const out=JSON.parse(JSON.stringify(b));
  delete out.customerTokenHash;
  if(role!=='customer') delete out.otp;
  if(role==='customer') delete out.rejectedBy;
  const rawDriver=b.driver&&b.driver.id?driversStore.find(d=>d.id===b.driver.id):null;
  const driverPub=rawDriver?publicDriver(rawDriver):(b.driver||null);
  if(role==='customer'){
    out.driver=(CONFIRMED_PLUS.includes(b.status)||(b.status==='cancelled'&&b.confirmedAt))?driverPub:null;
  }else if(role==='driver'){
    out.driver=b.status==='pending'?null:driverPub;
    if(b.status==='pending') out.customerPhone=maskPhone(b.customerPhone);
  }else{
    out.driver=driverPub;
  }
  return out;
}
// Simple in-memory rate limit: max hits per key per window.
const rateBuckets=new Map();
function rateOk(key,max,windowMs){
  const now=Date.now();
  const arr=(rateBuckets.get(key)||[]).filter(t=>now-t<windowMs);
  if(arr.length>=max){rateBuckets.set(key,arr);return false;}
  arr.push(now);rateBuckets.set(key,arr);
  if(rateBuckets.size>5000){for(const [k,v] of rateBuckets){if(!v.some(t=>now-t<windowMs))rateBuckets.delete(k);}}
  return true;
}
function clientIp(req){
  const xff=String(req.headers['x-forwarded-for']||'').split(',')[0].trim();
  return xff||req.socket.remoteAddress||'unknown';
}
function istDateStr(date){
  return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
}
function commissionOf(amount){return Math.round(amount*COMMISSION_PERCENT/100);}

function generateBookingId() {
  let candidate;
  do { candidate = 'RS-' + crypto.randomBytes(4).toString('hex').toUpperCase(); }
  while (bookingsStore.some((b) => b.id === candidate));
  return candidate;
}

function generateOtp() {
  return String(crypto.randomInt(1000, 9999));
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 100_000) {
        const e = new Error('Payload too large'); e.statusCode = 413; reject(e);
        req.destroy();
        return;
      }
      data += chunk.toString('utf8');
    });
    req.on('end', () => {
      if (!data.trim()) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch (parseErr) {
        const e = new Error('Invalid JSON payload'); e.statusCode = 400; reject(e);
      }
    });
    req.on('error', reject);
  });
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg'
};

function serveStatic(req, res, pathname) {
  let relPath = pathname === '/' ? '/index.html' : pathname === '/driver' ? '/driver.html' : pathname === '/admin' ? '/admin.html' : pathname;
  // Prevent directory traversal
  const safePath = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(PUBLIC_DIR, safePath);

  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(fullPath, (err, stat) => {
    if (err || !stat.isFile()) {
      // SPA fallback for unknown non-API GET routes
      const indexPath = path.join(PUBLIC_DIR, 'index.html');
      fs.readFile(indexPath, (readErr, content) => {
        if (readErr) {
          res.writeHead(404);
          res.end('Not Found');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(content);
      });
      return;
    }

    const ext = path.extname(fullPath).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': mime,
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600'
    });
    fs.createReadStream(fullPath).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  // Security headers on every response.
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(self)');
  // CORS: same-origin only. Reflect Origin only when it matches our Host; never '*'.
  const origin = req.headers.origin;
  let sameOrigin = false;
  if (origin) {
    try { sameOrigin = new URL(origin).host === req.headers.host; } catch (e) { sameOrigin = false; }
  }
  if (origin && sameOrigin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Driver-Pin, X-Admin-Pin, X-Driver-Id, X-Customer-Token');
  }
  if (req.method === 'OPTIONS') {
    if (origin && !sameOrigin) { res.writeHead(403); res.end(); return; }
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  try {
    // --- REST API ROUTES ---
    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJson(res, 200, { ok: true, service: BRAND_CONFIG.name });
    }

    if (pathname === '/api/config' && req.method === 'GET') {
      // Public config: no driver personal data, no promos.
      return sendJson(res, 200, {
        brand: BRAND_CONFIG,
        fleet: FLEET,
        drivers: [],
        locations: LOCATIONS,
        popularRoutes: POPULAR_ROUTES,
        promos: []
      });
    }

    if (pathname === '/api/estimate' && req.method === 'POST') {
      const body = await parseBody(req);
      const pickup = String(body.pickup || '').trim().slice(0, 200);
      const drop = String(body.drop || '').trim().slice(0, 200);
      const tripType = ['local', 'airport', 'outstation', 'rental'].includes(body.tripType)
        ? body.tripType
        : 'local';
      const tripSubType = body.tripSubType === 'roundtrip' ? 'roundtrip' : 'oneway';
      const rentalPackage = ['4hr_40km', '8hr_80km', '12hr_120km'].includes(body.rentalPackage)
        ? body.rentalPackage
        : '8hr_80km';
      if (pickup && drop && pickup.toLowerCase() === drop.toLowerCase()) {
        return sendJson(res, 400, { error: 'Pickup and drop cannot be the same.' });
      }
      // Distance/duration always computed server-side; client values ignored.
      let routeInfo;
      if (pickup && drop) {
        routeInfo = estimateRoadRoute(pickup, drop);
      } else {
        routeInfo = {
          distanceKm: tripType === 'airport' ? 21.4 : tripType === 'outstation' ? 220 : tripType === 'rental' ? 80 : 12.5,
          durationMin: tripType === 'airport' ? 38 : tripType === 'outstation' ? 240 : 25,
          pickupLoc: LOCATIONS[0],
          dropLoc: LOCATIONS[1]
        };
      }
      const estimates = FLEET.map((v) =>
        computeFareForVehicle(v, {
          tripType,
          tripSubType,
          distanceKm: routeInfo.distanceKm,
          rentalPackage,
          scheduledTime: body.scheduledTime || '',
          promoCode: ''
        })
      );
      return sendJson(res, 200, {
        route: {
          distanceKm: routeInfo.distanceKm,
          durationMin: routeInfo.durationMin,
          pickupLoc: routeInfo.pickupLoc,
          dropLoc: routeInfo.dropLoc
        },
        estimates
      });
    }

    if (pathname === '/api/bookings' && req.method === 'GET') {
      // Admin PIN: all bookings. Driver PIN + driverId: pending (not rejected by
      // this driver, phone masked, no OTP) + own assigned bookings only.
      const statusFilter = parsedUrl.searchParams.get('status');
      const search = (parsedUrl.searchParams.get('search') || '').trim().toLowerCase();
      let list;
      let role;
      if (ADMIN_PIN && adminOk(req)) {
        role = 'admin';
        list = [...bookingsStore];
      } else if (DRIVER_PIN && driverPinOk(req)) {
        const driverId = req.headers['x-driver-id'] || parsedUrl.searchParams.get('driverId');
        const driver = driversStore.find((d) => d.id === driverId);
        if (!driver) return sendJson(res, 400, { error: 'Valid driverId required (X-Driver-Id header or ?driverId=).' });
        role = 'driver';
        list = bookingsStore.filter((b) =>
          (b.status === 'pending' && !(b.rejectedBy || []).includes(driver.id)) ||
          (b.driver && b.driver.id === driver.id)
        );
      } else if (!ADMIN_PIN && !DRIVER_PIN) {
        return sendJson(res, 503, { error: 'Access not configured: set DRIVER_PIN and ADMIN_PIN environment variables.' });
      } else {
        return sendJson(res, 401, { error: 'Driver or Admin PIN required' });
      }
      if (statusFilter && statusFilter !== 'all') {
        if (statusFilter === 'active') {
          list = list.filter((b) => CONFIRMED_PLUS.includes(b.status) && b.status !== 'completed');
        } else {
          list = list.filter((b) => b.status === statusFilter);
        }
      }
      if (search) {
        list = list.filter(
          (b) =>
            b.id.toLowerCase().includes(search) ||
            String(b.customerName || '').toLowerCase().includes(search) ||
            (role === 'admin' && String(b.customerPhone || '').toLowerCase().includes(search)) ||
            String(b.pickup || '').toLowerCase().includes(search) ||
            String(b.drop || '').toLowerCase().includes(search)
        );
      }
      return sendJson(res, 200, { bookings: list.map((b) => bookingView(b, role)) });
    }

    if (pathname === '/api/bookings' && req.method === 'POST') {
      const body = await parseBody(req);
      const customerName = String(body.customerName || '').trim().slice(0, 60);
      const mobile = normMobile(body.customerPhone);
      const pickup = String(body.pickup || '').trim().slice(0, 200);
      const drop = String(body.drop || '').trim().slice(0, 200);
      const tripType = ['local', 'airport', 'outstation', 'rental'].includes(body.tripType)
        ? body.tripType
        : 'local';
      const tripSubType = body.tripSubType === 'roundtrip' ? 'roundtrip' : 'oneway';
      const rentalPackage = ['4hr_40km', '8hr_80km', '12hr_120km'].includes(body.rentalPackage)
        ? body.rentalPackage
        : '8hr_80km';

      if (customerName.length < 2 || !/[A-Za-z\u0900-\u097F]/.test(customerName)) {
        return sendJson(res, 400, { error: 'Please enter passenger full name.' });
      }
      if (!/^[6-9]\d{9}$/.test(mobile)) {
        return sendJson(res, 400, { error: 'Please enter a valid 10-digit mobile number starting with 6-9.' });
      }
      if (!pickup || !drop) {
        return sendJson(res, 400, { error: 'Please select both pickup and drop locations.' });
      }
      if (pickup.toLowerCase() === drop.toLowerCase()) {
        return sendJson(res, 400, { error: 'Pickup and drop cannot be the same.' });
      }
      let vehicle = FLEET[2];
      if (body.vehicleId) {
        vehicle = FLEET.find((v) => v.id === body.vehicleId);
        if (!vehicle) return sendJson(res, 400, { error: 'Invalid vehicle selected.' });
      }
      let passengers = 1;
      if (body.passengers !== undefined && body.passengers !== null && body.passengers !== '') {
        passengers = Number(body.passengers);
        if (!Number.isInteger(passengers) || passengers < 1 || passengers > vehicle.seats) {
          return sendJson(res, 400, { error: `Passengers must be between 1 and ${vehicle.seats} for this vehicle.` });
        }
      }
      const scheduleType = body.scheduleType === 'scheduled' ? 'scheduled' : 'now';
      const scheduledRaw = body.scheduledAt || body.scheduledTime || '';
      let scheduledTime = 'Pick Up Now';
      if (scheduleType === 'scheduled') {
        if (!String(scheduledRaw).trim()) {
          return sendJson(res, 400, { error: 'Please choose a scheduled date/time.' });
        }
        scheduledTime = String(scheduledRaw).trim().slice(0, 60);
        const t = Date.parse(scheduledTime);
        if (Number.isNaN(t) && /\d{4}-\d{2}-\d{2}/.test(scheduledTime)) {
          return sendJson(res, 400, { error: 'Invalid scheduled date/time.' });
        }
        if (!Number.isNaN(t) && t < Date.now() - 5 * 60 * 1000) {
          return sendJson(res, 400, { error: 'Scheduled time cannot be in the past.' });
        }
      }
      // Rate limit per IP and per phone (in-memory).
      if (!rateOk('booking-ip:' + clientIp(req), 20, 10 * 60 * 1000) ||
          !rateOk('booking-phone:' + mobile, 5, 10 * 60 * 1000)) {
        return sendJson(res, 429, { error: 'Too many booking attempts. Please wait a few minutes and try again.' });
      }
      // Duplicate: same phone + same route still pending within 10 minutes.
      const dup = bookingsStore.find((b) =>
        b.status === 'pending' &&
        normMobile(b.customerPhone) === mobile &&
        String(b.pickup || '').trim().toLowerCase() === pickup.toLowerCase() &&
        String(b.drop || '').trim().toLowerCase() === drop.toLowerCase() &&
        Date.now() - Date.parse(b.createdAt || 0) < 10 * 60 * 1000
      );
      if (dup) {
        return sendJson(res, 409, { error: 'A booking for this route is already pending for this number.', bookingId: dup.id });
      }

      // Fare/distance computed server-side only; client distance/duration/promo ignored.
      const routeInfo = estimateRoadRoute(pickup, drop);
      if (routeInfo.pickupLoc && routeInfo.dropLoc && routeInfo.pickupLoc.id === routeInfo.dropLoc.id &&
          pickup.toLowerCase() !== drop.toLowerCase() &&
          LOCATIONS.some((l) => l.name.toLowerCase() === pickup.toLowerCase()) &&
          LOCATIONS.some((l) => l.name.toLowerCase() === drop.toLowerCase())) {
        return sendJson(res, 400, { error: 'Pickup and drop cannot be the same.' });
      }
      const fareResult = computeFareForVehicle(vehicle, {
        tripType,
        tripSubType,
        distanceKm: routeInfo.distanceKm,
        rentalPackage,
        scheduledTime: scheduleType === 'scheduled' ? scheduledTime : '',
        promoCode: ''
      });

      const customerToken = crypto.randomBytes(32).toString('base64url');
      const newBooking = {
        id: generateBookingId(),
        otp: generateOtp(),
        customerTokenHash: hashToken(customerToken),
        createdAt: new Date().toISOString(),
        tripType,
        tripSubType,
        pickup,
        drop,
        distanceKm: routeInfo.distanceKm,
        durationMin: routeInfo.durationMin,
        scheduleType,
        scheduledTime,
        rentalPackage: tripType === 'rental' ? rentalPackage : null,
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        vehicleModel: vehicle.models,
        driver: null, // assigned only when a driver accepts
        rejectedBy: [],
        customerName,
        customerPhone: '+91 ' + mobile,
        passengers,
        paymentMethod: ['cash', 'upi', 'corporate'].includes(body.paymentMethod) ? body.paymentMethod : 'cash',
        notes: String(body.notes || '').trim().slice(0, 300),
        promoCode: '',
        fare: {
          baseFare: fareResult.breakdown.baseFare,
          distanceFare: fareResult.breakdown.distanceFare,
          driverAllowance: fareResult.breakdown.driverAllowance,
          airportFee: fareResult.breakdown.airportFee,
          nightCharge: fareResult.breakdown.nightCharge,
          discount: 0,
          total: fareResult.total,
          advancePayable: fareResult.advancePayable
        },
        status: 'pending',
        rating: null,
        feedback: '',
        confirmedAt: null,
        driverArrivingAt: null,
        arrivedAt: null,
        startedAt: null,
        completedAt: null,
        cancelledAt: null,
        cancelReason: '',
        cancelledBy: null
      };

      bookingsStore.unshift(newBooking);
      saveBookings(bookingsStore);

      // customerToken is returned once here; only its hash is stored.
      return sendJson(res, 201, { booking: bookingView(newBooking, 'customer'), customerToken });
    }

    // Match /api/bookings/:id/status or /api/bookings/:id/rate or /api/bookings/:id
    const bookingMatch = pathname.match(/^\/api\/bookings\/([A-Za-z0-9-]+)(?:\/(status|rate))?$/);
    if (bookingMatch) {
      const bookingId = bookingMatch[1];
      const action = bookingMatch[2];
      const hasAuthHeader = !!(req.headers['x-customer-token'] || req.headers['x-driver-pin'] || req.headers['x-admin-pin']);
      if (!hasAuthHeader) return sendJson(res, 401, { error: 'Authentication required' });
      const idx = bookingsStore.findIndex((b) => b.id === bookingId);
      if (idx === -1) return sendJson(res, 404, { error: 'Booking not found.' });
      const booking = bookingsStore[idx];
      const isCustomer = customerTokenOk(req, booking);
      const isAdmin = !!(ADMIN_PIN && adminOk(req));

      if (!action && req.method === 'GET') {
        if (isCustomer) return sendJson(res, 200, { booking: bookingView(booking, 'customer') });
        if (isAdmin) return sendJson(res, 200, { booking: bookingView(booking, 'admin') });
        const driverId = req.headers['x-driver-id'] || parsedUrl.searchParams.get('driverId');
        if (DRIVER_PIN && driverPinOk(req) && driverId && booking.driver && booking.driver.id === driverId &&
            driversStore.some((d) => d.id === driverId)) {
          return sendJson(res, 200, { booking: bookingView(booking, 'driver') });
        }
        if (!DRIVER_PIN && !ADMIN_PIN && !req.headers['x-customer-token']) {
          return sendJson(res, 503, { error: 'Access not configured: set DRIVER_PIN and ADMIN_PIN environment variables.' });
        }
        return sendJson(res, 401, { error: 'Valid customer token, assigned driver, or admin PIN required' });
      }

      if (action === 'rate' && req.method === 'POST') {
        if (!isCustomer) return sendJson(res, 401, { error: 'Valid customer token required' });
        const body = await parseBody(req);
        if (booking.status !== 'completed') {
          return sendJson(res, 409, { error: 'Only a completed ride can be rated.' });
        }
        if (booking.rating != null) {
          return sendJson(res, 409, { error: 'This ride has already been rated.' });
        }
        const rating = Number(body.rating);
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
          return sendJson(res, 400, { error: 'Rating must be a whole number from 1 to 5.' });
        }
        booking.rating = rating;
        booking.feedback = String(body.feedback || '').trim().slice(0, 300);
        saveBookings(bookingsStore);
        return sendJson(res, 200, { booking: bookingView(booking, 'customer') });
      }

      if (action === 'status' && req.method === 'PATCH') {
        const body = await parseBody(req);
        const requested = body.action === 'reject' ? 'rejected' : String(body.status || '');
        // Admin reassign: PATCH {driverId} with no status
        if (!requested && body.driverId && ADMIN_PIN && adminOk(req)) {
          const assignee = driversStore.find((d) => d.id === body.driverId);
          if (!assignee) return sendJson(res, 400, { error: 'Valid driverId required to reassign.' });
          if (['completed', 'cancelled', 'in_progress'].includes(booking.status)) {
            return sendJson(res, 409, { error: `Cannot reassign a booking that is ${booking.status}.` });
          }
          booking.driver = publicDriver(assignee);
          booking.vehicleModel = assignee.vehicleModel || booking.vehicleModel;
          booking.rejectedBy = (booking.rejectedBy || []).filter((id) => id !== assignee.id);
          if (booking.status === 'pending') { booking.status = 'confirmed'; booking.confirmedAt = new Date().toISOString(); }
          saveBookings(bookingsStore);
          return sendJson(res, 200, { booking: bookingView(booking, 'admin') });
        }
        if (!requested || (!VALID_STATUSES.includes(requested) && requested !== 'rejected')) {
          return sendJson(res, 400, { error: 'Invalid booking status.' });
        }
        const driverId = req.headers['x-driver-id'] || body.driverId || parsedUrl.searchParams.get('driverId');
        const driver = driverId ? driversStore.find((d) => d.id === driverId) : null;
        const isDriver = !!(DRIVER_PIN && driverPinOk(req) && driver);
        if (!isCustomer && !isAdmin && !isDriver) {
          if (!DRIVER_PIN && !ADMIN_PIN && !req.headers['x-customer-token']) {
            return sendJson(res, 503, { error: 'Access not configured: set DRIVER_PIN and ADMIN_PIN environment variables.' });
          }
          return sendJson(res, 401, { error: 'Valid customer token, driver PIN + driverId, or admin PIN required' });
        }
        const role = isAdmin ? 'admin' : isDriver ? 'driver' : 'customer';
        const nowIso = new Date().toISOString();
        const conflict = (msg) => sendJson(res, 409, { error: msg });

        // Customer may only cancel a pending/confirmed booking. No driverId changes.
        if (role === 'customer') {
          if (requested !== 'cancelled') return sendJson(res, 403, { error: 'Customer can only cancel this booking.' });
          if (!['pending', 'confirmed'].includes(booking.status)) {
            return conflict(`Cannot cancel a booking that is ${booking.status}.`);
          }
          booking.status = 'cancelled';
          booking.cancelledAt = nowIso;
          booking.cancelledBy = 'customer';
          booking.cancelReason = String(body.reason || body.cancelReason || '').trim().slice(0, 200);
          saveBookings(bookingsStore);
          return sendJson(res, 200, { booking: bookingView(booking, 'customer') });
        }

        if (['completed', 'cancelled'].includes(booking.status)) {
          return conflict(`Booking is already ${booking.status}.`);
        }
        const assignedId = booking.driver && booking.driver.id;
        const isAssigned = isAdmin || (driver && assignedId === driver.id);

        if (booking.status === 'pending') {
          if (requested === 'confirmed') {
            const assignee = isAdmin ? driversStore.find((d) => d.id === body.driverId) : driver;
            if (!assignee) return sendJson(res, 400, { error: 'Valid driverId required to confirm.' });
            if ((booking.rejectedBy || []).includes(assignee.id)) {
              return conflict('This driver already rejected this booking.');
            }
            booking.driver = publicDriver(assignee);
            booking.vehicleModel = assignee.vehicleModel || booking.vehicleModel;
            booking.status = 'confirmed';
            booking.confirmedAt = nowIso;
          } else if (requested === 'rejected' || (requested === 'cancelled' && !isAdmin)) {
            // Driver reject: stays pending for other drivers; cancelled only if all rejected.
            if (!driver) return sendJson(res, 400, { error: 'Valid driverId required to reject.' });
            booking.rejectedBy = booking.rejectedBy || [];
            if (!booking.rejectedBy.includes(driver.id)) booking.rejectedBy.push(driver.id);
            if (driversStore.length && driversStore.every((d) => booking.rejectedBy.includes(d.id))) {
              booking.status = 'cancelled';
              booking.cancelledAt = nowIso;
              booking.cancelledBy = 'system';
              booking.cancelReason = 'All drivers rejected';
            }
          } else if (requested === 'cancelled' && isAdmin) {
            booking.status = 'cancelled';
            booking.cancelledAt = nowIso;
            booking.cancelledBy = 'admin';
            booking.cancelReason = String(body.reason || body.cancelReason || '').trim().slice(0, 200);
          } else {
            return conflict(`Cannot move a pending booking to ${requested}.`);
          }
        } else if (requested === 'cancelled') {
          if (!isAssigned) return sendJson(res, 403, { error: 'Only the assigned driver or admin can cancel this booking.' });
          booking.status = 'cancelled';
          booking.cancelledAt = nowIso;
          booking.cancelledBy = isAdmin ? 'admin' : 'driver';
          booking.cancelReason = String(body.reason || body.cancelReason || '').trim().slice(0, 200);
        } else {
          if (!isAssigned) return sendJson(res, 403, { error: 'Only the assigned driver or admin can update this booking.' });
          const flow = {
            confirmed: ['driver_arriving'],
            driver_arriving: ['arrived'],
            arrived: ['in_progress'],
            in_progress: ['completed']
          };
          if (!(flow[booking.status] || []).includes(requested)) {
            return conflict(`Cannot move a ${booking.status} booking to ${requested}.`);
          }
          if (requested === 'in_progress') {
            if (!body.otp || String(body.otp) !== String(booking.otp)) {
              return sendJson(res, 403, { error: 'Incorrect OTP. Ask the customer for the ride OTP.' });
            }
            booking.startedAt = nowIso;
          }
          if (requested === 'driver_arriving') booking.driverArrivingAt = nowIso;
          if (requested === 'arrived') booking.arrivedAt = nowIso;
          if (requested === 'completed') booking.completedAt = nowIso;
          booking.status = requested;
        }
        saveBookings(bookingsStore);
        return sendJson(res, 200, { booking: bookingView(booking, role) });
      }
    }

    if (pathname === '/api/driver-location' && req.method === 'POST') {
      if (!requireDriver(req, res)) return;
      const body = await parseBody(req);
      const driverId = req.headers['x-driver-id'] || body.driverId;
      const driver = driversStore.find((d) => d.id === driverId);
      if (!driver) return sendJson(res, 400, { error: 'Valid driverId required.' });
      const lat = Number(body.lat);
      const lon = Number(body.lon);
      if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) {
        return sendJson(res, 400, { error: 'Valid lat/lon required.' });
      }
      driverState[driver.id] = { ...(driverState[driver.id] || {}), online: true, lat, lon, at: Date.now() };
      return sendJson(res, 200, { ok: true });
    }
    if (pathname === '/api/driver-location' && req.method === 'GET') {
      const bid = parsedUrl.searchParams.get('booking');
      if (!bid) return sendJson(res, 400, { error: 'booking id required' });
      if (!req.headers['x-customer-token']) return sendJson(res, 401, { error: 'Customer token required' });
      const bk = bookingsStore.find((b) => b.id === bid);
      if (!bk) return sendJson(res, 404, { error: 'Booking not found.' });
      if (!customerTokenOk(req, bk)) return sendJson(res, 401, { error: 'Valid customer token required' });
      if (!['confirmed', 'driver_arriving', 'arrived', 'in_progress'].includes(bk.status)) {
        return sendJson(res, 200, { location: null });
      }
      const st = bk.driver && bk.driver.id ? driverState[bk.driver.id] : null;
      const loc = driverFresh(st) && st.lat != null ? { lat: st.lat, lon: st.lon, at: st.at } : null;
      return sendJson(res, 200, { location: loc });
    }
    // --- Multi-driver + Admin ---
    if (pathname === '/api/driver-login' && req.method === 'POST') {
      if (!DRIVER_PIN) return sendJson(res, 503, { error: 'Driver access not configured: set DRIVER_PIN environment variable.' });
      if (!rateOk('login-ip:' + clientIp(req), 20, 10 * 60 * 1000)) {
        return sendJson(res, 429, { error: 'Too many login attempts. Please wait a few minutes.' });
      }
      const body = await parseBody(req);
      if (!safeEq(body.pin, DRIVER_PIN)) return sendJson(res, 401, { error: 'PIN galat hai' });
      const mob = normMobile(body.mobile);
      const d = driversStore.find((x) => normMobile(x.mobile || x.phone) === mob);
      if (!d) return sendJson(res, 404, { error: 'Ye number driver list mein nahi hai. Admin se number judwao.' });
      return sendJson(res, 200, { driver: publicDriver(d, true) });
    }
    if (pathname === '/api/driver-presence' && req.method === 'POST') {
      if (!requireDriver(req, res)) return;
      const body = await parseBody(req);
      const driverId = req.headers['x-driver-id'] || body.driverId;
      const d = driversStore.find((x) => x.id === driverId);
      if (!d) return sendJson(res, 400, { error: 'Valid driverId required.' });
      const prev = driverState[d.id] || {};
      const isOn = body.online !== undefined ? !!body.online : !!prev.online;
      const next = { ...prev, online: isOn, at: Date.now() };
      if (isOn && body.lat != null && body.lon != null) {
        const lat = Number(body.lat);
        const lon = Number(body.lon);
        if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) {
          return sendJson(res, 400, { error: 'Valid lat/lon required.' });
        }
        next.lat = lat;
        next.lon = lon;
      }
      if (!isOn) { delete next.lat; delete next.lon; }
      driverState[d.id] = next;
      return sendJson(res, 200, { ok: true, driver: publicDriver(d, true) });
    }
    if (pathname === '/api/drivers' && req.method === 'GET') {
      if (!requireAdmin(req, res)) return;
      const list = driversStore.map((d) => {
        const mine = bookingsStore.filter((b) => b.driver && b.driver.id === d.id);
        const done = mine.filter((b) => b.status === 'completed');
        const earn = done.reduce((s2, b) => s2 + (b.fare && b.fare.total || 0), 0);
        return { ...publicDriver(d, true), totalBookings: mine.length, completedTrips: done.length, earnings: earn, commission: commissionOf(earn), driverShare: earn - commissionOf(earn) };
      });
      return sendJson(res, 200, { drivers: list });
    }
    if (pathname === '/api/drivers' && req.method === 'POST') {
      if (!requireAdmin(req, res)) return;
      const body = await parseBody(req);
      const name = String(body.name || '').trim().slice(0, 60);
      const mob = normMobile(body.mobile);
      if (name.length < 2) return sendJson(res, 400, { error: 'Driver ka naam daalo' });
      if (!/^[6-9]\d{9}$/.test(mob)) return sendJson(res, 400, { error: '10 digit mobile number daalo' });
      if (driversStore.some((d) => normMobile(d.mobile || d.phone) === mob)) return sendJson(res, 409, { error: 'Ye number pehle se driver list mein hai' });
      const photo = String(body.photo || '').trim();
      const d = { id: 'drv-' + crypto.randomBytes(4).toString('hex'), name, mobile: mob, phone: '+91 ' + mob, rating: null, trips: 0,
        vehicleId: ['hatchback', 'sedan', 'ertiga', 'innova'].includes(body.vehicleId) ? body.vehicleId : 'ertiga',
        vehicleModel: String(body.vehicleModel || 'Riddhi Shiddhi Cab').trim().slice(0, 60),
        carNumber: String(body.carNumber || body.plate || '').trim().toUpperCase().slice(0, 20),
        plate: String(body.carNumber || body.plate || '').trim().toUpperCase().slice(0, 20),
        experience: '', photo: /^(https?:\/\/|\/)/.test(photo) ? photo : '/assets/driver-ratnesh.jpg' };
      driversStore.push(d);
      saveDrivers();
      return sendJson(res, 201, { driver: publicDriver(d, true) });
    }
    const drvMatch = pathname.match(/^\/api\/drivers\/([A-Za-z0-9-]+)$/);
    if (drvMatch && req.method === 'PATCH') {
      if (!requireAdmin(req, res)) return;
      const d = driversStore.find((x) => x.id === drvMatch[1]);
      if (!d) return sendJson(res, 404, { error: 'Driver not found' });
      const body = await parseBody(req);
      if (body.name) d.name = String(body.name).trim().slice(0, 60);
      if (body.mobile) {
        const m = normMobile(body.mobile);
        if (!/^[6-9]\d{9}$/.test(m)) return sendJson(res, 400, { error: '10 digit mobile number daalo' });
        if (driversStore.some((x) => x.id !== d.id && normMobile(x.mobile || x.phone) === m)) {
          return sendJson(res, 409, { error: 'Ye number pehle se driver list mein hai' });
        }
        d.mobile = m;
        d.phone = '+91 ' + m;
      }
      if (body.carNumber !== undefined) { d.carNumber = String(body.carNumber).trim().toUpperCase().slice(0, 20); d.plate = d.carNumber; }
      if (body.vehicleModel) d.vehicleModel = String(body.vehicleModel).trim().slice(0, 60);
      if (body.vehicleId && ['hatchback', 'sedan', 'ertiga', 'innova'].includes(body.vehicleId)) d.vehicleId = body.vehicleId;
      if (body.photo && /^(https?:\/\/|\/)/.test(String(body.photo).trim())) d.photo = String(body.photo).trim();
      saveDrivers();
      return sendJson(res, 200, { driver: publicDriver(d, true) });
    }
    if (drvMatch && req.method === 'DELETE') {
      if (!requireAdmin(req, res)) return;
      const idx = driversStore.findIndex((x) => x.id === drvMatch[1]);
      if (idx === -1) return sendJson(res, 404, { error: 'Driver not found' });
      const active = bookingsStore.some((b) => b.driver && b.driver.id === drvMatch[1] &&
        ['confirmed', 'driver_arriving', 'arrived', 'in_progress'].includes(b.status));
      if (active) return sendJson(res, 409, { error: 'Driver has an active ride. Complete or cancel it before deleting.' });
      const [removed] = driversStore.splice(idx, 1);
      delete driverState[removed.id];
      saveDrivers();
      return sendJson(res, 200, { ok: true, deleted: removed.id });
    }
    if (pathname === '/api/admin-backup' && req.method === 'GET') {
      if (!requireAdmin(req, res)) return;
      const payload = JSON.stringify({
        exportedAt: new Date().toISOString(),
        bookings: bookingsStore,
        drivers: driversStore
      }, null, 2);
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': 'attachment; filename="cab-backup.json"',
        'Cache-Control': 'no-store'
      });
      res.end(payload);
      return;
    }
    if (pathname === '/api/admin-stats' && req.method === 'GET') {
      if (!requireAdmin(req, res)) return;
      const todayIst = istDateStr(new Date());
      const todays = bookingsStore.filter((b) => b.createdAt && istDateStr(new Date(b.createdAt)) === todayIst);
      const completed = bookingsStore.filter((b) => b.status === 'completed');
      const completedToday = completed.filter((b) => b.completedAt && istDateStr(new Date(b.completedAt)) === todayIst);
      const earnOf = (list) => list.reduce((s2, b) => s2 + (b.fare && b.fare.total || 0), 0);
      const todayEarn = earnOf(completedToday);
      const totalEarn = earnOf(completed);
      return sendJson(res, 200, {
        todayBookings: todays.length, todayEarnings: todayEarn, todayCommission: commissionOf(todayEarn),
        totalBookings: bookingsStore.length, totalEarnings: totalEarn, totalCommission: commissionOf(totalEarn),
        commissionPercent: COMMISSION_PERCENT,
        driversOnline: driversStore.filter((d) => driverFresh(driverState[d.id])).length, driversTotal: driversStore.length,
        activeRides: bookingsStore.filter((b) => ['confirmed', 'driver_arriving', 'arrived', 'in_progress'].includes(b.status)).length,
        pendingBookings: bookingsStore.filter((b) => b.status === 'pending').length
      });
    }
    if (pathname === '/api/stats' && req.method === 'GET') {
      if (!requireAdmin(req, res)) return;
      const activeBookings = bookingsStore.filter((b) =>
        ['confirmed', 'driver_arriving', 'arrived', 'in_progress'].includes(b.status));
      const busyDriverIds = new Set(activeBookings.map((b) => b.driver && b.driver.id).filter(Boolean));
      const onlineDrivers = driversStore.filter((d) => driverFresh(driverState[d.id]));
      return sendJson(res, 200, {
        totalBookings: bookingsStore.length,
        activeRides: activeBookings.length,
        completedRides: bookingsStore.filter((b) => b.status === 'completed').length,
        cancelledRides: bookingsStore.filter((b) => b.status === 'cancelled').length,
        totalRevenue: bookingsStore
          .filter((b) => b.status === 'completed')
          .reduce((sum, b) => sum + (b.fare && b.fare.total || 0), 0),
        fleetTotal: driversStore.length,
        fleetAvailable: onlineDrivers.filter((d) => !busyDriverIds.has(d.id)).length
      });
    }

    if (pathname.startsWith('/api/')) {
      return sendJson(res, 404, { error: 'API endpoint not found.' });
    }

    // Static file serving
    serveStatic(req, res, pathname);
  } catch (err) {
    console.error('Server error:', err);
    if (!res.headersSent) return sendJson(res, err.statusCode || 500, { error: err.message || 'Internal server error' });
    res.end();
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Riddhi Shiddhi Cab Service app running at http://${HOST}:${PORT}`);
});
