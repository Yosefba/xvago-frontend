import { lazy, Suspense, ComponentType } from 'react';
import { Loader2 } from 'lucide-react';

// Fallback component for loading
const LoadingFallback = () => <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />;

// Type for Lucide icons
type LucideIcon = ComponentType<{ className?: string }>;

// Function to get amenity icon component
const getAmenityIcon = (amenity: string) => {
  return function AmenityIconComponent(props: { className?: string }) {
    return <AmenityIcon amenity={amenity} {...props} />;
  };
};

// Lazy-loaded icon imports
const iconImports = {
  // Building & Facilities
  Gym: lazy(() => import('lucide-react').then(mod => ({ default: mod.Dumbbell }))),
  Pool: lazy(() => import('lucide-react').then(mod => ({ default: mod.Waves }))),
  Spa: lazy(() => import('lucide-react').then(mod => ({ default: mod.Flower2 }))),
  Business: lazy(() => import('lucide-react').then(mod => ({ default: mod.Briefcase }))),
  Conference: lazy(() => import('lucide-react').then(mod => ({ default: mod.Users }))),

  // Rooms & Accommodation
  RoomService: lazy(() => import('lucide-react').then(mod => ({ default: mod.Bell }))),
  Cleaning: lazy(() => import('lucide-react').then(mod => ({ default: mod.Sparkles }))),
  Family: lazy(() => import('lucide-react').then(mod => ({ default: mod.Users }))),
  Accessibility: lazy(() => import('lucide-react').then(mod => ({ default: mod.Accessibility }))),
  NonSmoking: lazy(() => import('lucide-react').then(mod => ({ default: mod.AlarmSmoke }))),

  // Food & Drink
  Restaurant: lazy(() => import('lucide-react').then(mod => ({ default: mod.Utensils }))),
  Bar: lazy(() => import('lucide-react').then(mod => ({ default: mod.GlassWater }))),
  Breakfast: lazy(() => import('lucide-react').then(mod => ({ default: mod.Coffee }))),
  Kitchen: lazy(() => import('lucide-react').then(mod => ({ default: mod.Refrigerator }))),

  // Transportation
  Shuttle: lazy(() => import('lucide-react').then(mod => ({ default: mod.Bus }))),
  Parking: lazy(() => import('lucide-react').then(mod => ({ default: mod.Car }))),
  Airport: lazy(() => import('lucide-react').then(mod => ({ default: mod.Plane }))),
  EVCharging: lazy(() => import('lucide-react').then(mod => ({ default: mod.BatteryCharging }))),

  // Technology
  WiFi: lazy(() => import('lucide-react').then(mod => ({ default: mod.Wifi }))),
  TV: lazy(() => import('lucide-react').then(mod => ({ default: mod.Tv }))),
  AirConditioning: lazy(() => import('lucide-react').then(mod => ({ default: mod.Snowflake }))),
  Safe: lazy(() => import('lucide-react').then(mod => ({ default: mod.Lock }))),

  // Recreation
  Sports: lazy(() => import('lucide-react').then(mod => ({ default: mod.Trophy }))),
  Beach: lazy(() => import('lucide-react').then(mod => ({ default: mod.Umbrella }))),
  Garden: lazy(() => import('lucide-react').then(mod => ({ default: mod.TreePine }))),
  Entertainment: lazy(() => import('lucide-react').then(mod => ({ default: mod.Music }))),

  // Services
  Laundry: lazy(() => import('lucide-react').then(mod => ({ default: mod.Shirt }))),
  Concierge: lazy(() => import('lucide-react').then(mod => ({ default: mod.ConciergeBell }))),
  Security: lazy(() => import('lucide-react').then(mod => ({ default: mod.Shield }))),
  Medical: lazy(() => import('lucide-react').then(mod => ({ default: mod.HeartPulse }))),

  // Default
  Default: lazy(() => import('lucide-react').then(mod => ({ default: mod.Star }))),
};

// Amenity to icon mapping
const amenityIconMap: Record<string, keyof typeof iconImports> = {
  // Gym & Fitness
  '24 - hour gym': 'Gym',
  'Fitness facilities': 'Gym',
  Gym: 'Gym',
  'Health club': 'Gym',

  // Pool
  'Swimming pool': 'Pool',
  'Indoor Pool': 'Pool',
  'Outdoor pool': 'Pool',
  'Heated swimming pool': 'Pool',
  'Indoor heated swimming pool': 'Pool',
  'Outdoor heated swimming pool': 'Pool',
  'Seasonal indoor swimming pool': 'Pool',
  'Seasonal outdoor swimming pool': 'Pool',
  'Children swimming pool': 'Pool',
  'Rooftop pool': 'Pool',
  'Pool facilities': 'Pool',

  // Spa & Wellness
  Spa: 'Spa',
  'Spa tub': 'Spa',
  Massage: 'Spa',
  'Massage (at extra charge)': 'Spa',
  Sauna: 'Spa',
  'Steam room': 'Spa',
  Hammam: 'Spa',
  Solarium: 'Spa',
  'Beauty services': 'Spa',

  // Business
  'Business center': 'Business',
  'Conference Hall': 'Conference',
  'Event facilities': 'Conference',
  'Meeting and presentation facilities': 'Conference',
  'Suitable for Events': 'Conference',

  // Room Features
  'Room service': 'RoomService',
  'Air conditioning': 'AirConditioning',
  Heating: 'AirConditioning',
  'Soundproof rooms': 'RoomService',
  'Interconnecting rooms available': 'RoomService',
  'Family room': 'Family',
  'Bridal suite': 'RoomService',
  'Design hotel': 'RoomService',

  // Accessibility
  'Accessibility features': 'Accessibility',
  'Wheelchair Accessible': 'Accessibility',
  'Wheelchair access to bar': 'Accessibility',
  'Wheelchair access to restaurant': 'Accessibility',
  'Toilets with grab bars': 'Accessibility',
  'Upper floors accessible by elevator': 'Accessibility',

  // Smoking
  'All Spaces Non-Smoking (public and private)': 'NonSmoking',
  'Non-smoking rooms': 'NonSmoking',
  'Smoke-free property': 'NonSmoking',

  // Food & Drink
  Restaurant: 'Restaurant',
  'Restaurant (buffet style)': 'Restaurant',
  Bar: 'Bar',
  'Poolside bar': 'Bar',
  'Snack bar': 'Restaurant',
  Cafe: 'Restaurant',
  Breakfast: 'Breakfast',
  'Buffet breakfast': 'Breakfast',
  'Breakfast in the room': 'Breakfast',
  'Breakfast/lunch to go': 'Breakfast',
  'Packed Lunches': 'Breakfast',
  'Half board rates available': 'Restaurant',
  'Full board rates available': 'Restaurant',

  // Kitchen
  Kitchen: 'Kitchen',
  Kitchenette: 'Kitchen',
  'Common kitchen': 'Kitchen',
  'Barbecue grill(s)': 'Kitchen',
  Barbeque: 'Kitchen',
  'Picnic area': 'Kitchen',
  'Outdoor furniture': 'Kitchen',

  // Transportation
  'Airport transportation': 'Airport',
  'Airport transportation (complimentary)': 'Airport',
  'Airport transportation - drop-off': 'Airport',
  'Airport transportation - pickup': 'Airport',
  'Area shuttle': 'Shuttle',
  'Area shuttle (complimentary)': 'Shuttle',
  'Free shuttle': 'Shuttle',
  'Beach shuttle': 'Shuttle',
  'Casino shuttle': 'Shuttle',
  'Casino shuttle (complimentary)': 'Shuttle',
  'Shopping center shuttle': 'Shuttle',
  'Shopping center shuttle (complimentary)': 'Shuttle',
  'Port shuttle': 'Shuttle',
  'Port shuttle (complimentary)': 'Shuttle',
  'Train station shuttle': 'Shuttle',
  'Free train station shuttle': 'Shuttle',
  'Ski shuttle': 'Shuttle',
  Shuttle: 'Shuttle',
  'Transfer services': 'Shuttle',
  'Transfer to the beach': 'Shuttle',
  'Transfer to the beach (free)': 'Shuttle',

  // Parking
  'Free Parking on Premises': 'Parking',
  'Free parking': 'Parking',
  'Free parking nearby': 'Parking',
  Parking: 'Parking',
  'Parking nearby': 'Parking',
  Garage: 'Parking',
  'No parking': 'Parking',
  'Offsite parking reservations required': 'Parking',
  'Electric car charging': 'EVCharging',

  // Technology
  'Free Wi-Fi': 'WiFi',
  'Free internet': 'WiFi',
  'In-room internet': 'WiFi',
  'Internet access': 'WiFi',
  'Wi-Fi in the hotel': 'WiFi',
  'Wi-Fi': 'WiFi',
  'Cable TV': 'TV',
  'Flat-screen TV': 'TV',
  "Kids' TV Networks": 'TV',
  'Television in lobby': 'TV',
  TV: 'TV',
  'Safe (in room)': 'Safe',
  'Safe-deposit box': 'Safe',
  'Laptop safe': 'Safe',

  // Recreation & Entertainment
  Entertainment: 'Entertainment',
  Nightclub: 'Entertainment',
  Karaoke: 'Entertainment',
  Casino: 'Entertainment',
  Theatre: 'Entertainment',
  'Music system': 'Entertainment',
  Library: 'Entertainment',
  'Game room': 'Entertainment',

  // Sports
  Tennis: 'Sports',
  'Tennis court': 'Sports',
  Golf: 'Sports',
  'Golf course': 'Sports',
  'Golf сourse (within 3 km)': 'Sports',
  'Mini golf': 'Sports',
  Skiing: 'Sports',
  'Ski facilities rental': 'Sports',
  'Ski passes available': 'Sports',
  'Ski school': 'Sports',
  'Ski storage': 'Sports',
  'Ski-to-Door Access': 'Sports',
  'Skiing Off-site': 'Sports',
  Snowboard: 'Sports',
  'Snowmobile and quad bikes rental': 'Sports',
  'Ice skating': 'Sports',
  Badminton: 'Sports',
  Bowling: 'Sports',
  Billiards: 'Sports',
  Darts: 'Sports',
  Squash: 'Sports',
  'Ping-Pong': 'Sports',
  'Table Tennis': 'Sports',

  // Water Activities
  Beach: 'Beach',
  'Next to the beach': 'Beach',
  'Public beach': 'Beach',
  'Private beach': 'Beach',
  'Beach facilities': 'Beach',
  'Beach/pool towels': 'Beach',
  'Water fun': 'Beach',
  'Water park': 'Beach',
  'Water sport facilities': 'Beach',
  Sailing: 'Beach',
  Boating: 'Beach',
  Windsurfing: 'Beach',
  Yachting: 'Beach',
  Diving: 'Beach',
  Snorkelling: 'Beach',
  Fishing: 'Beach',

  // Outdoor
  Garden: 'Garden',
  Terrace: 'Garden',
  Patio: 'Garden',
  'Sun Deck': 'Garden',

  // Services
  Laundry: 'Laundry',
  'Dry-cleaning': 'Laundry',
  'Concierge services': 'Concierge',
  '24-hour reception': 'Concierge',
  'Reception desk': 'Concierge',
  'Express check-in': 'Concierge',
  'Express check-out': 'Concierge',
  'Express check-in/check-out': 'Concierge',
  'Private check-in/check-out': 'Concierge',
  'Late check-out': 'Concierge',
  'Early check-in': 'Concierge',
  'Wake-up service': 'Concierge',
  'Luggage storage': 'Concierge',
  'Ticket assistance': 'Concierge',
  'Tour assistance': 'Concierge',
  'Taxi booking': 'Concierge',

  // Security & Safety
  'Security guard': 'Security',
  'Fire Extinguisher': 'Security',
  'Smoke Detector': 'Security',
  'Carbon Monoxide Detector': 'Security',
  'First Aid Kit': 'Medical',
  'Safety Card': 'Security',
  'Doctor on call': 'Medical',
  Doctor: 'Medical',
  Pharmacy: 'Medical',

  // Additional
  'Additional measures against COVID-19': 'Medical',
  'Extra decontamination measures': 'Medical',
  'Contactless check-in and/or check-out': 'Concierge',
  'Personal protection equipment for guests': 'Medical',
  'Personal protection equipment for staff': 'Medical',
  'Individually packaged food': 'Restaurant',
  'PCR testing for COVID-19': 'Medical',

  // Shopping
  'Gift shop': 'Concierge',
  'Shopping on site': 'Concierge',

  // Pets
  'Pets allowed': 'Default',
  'Pets allowed (free)': 'Default',
  'Pets allowed (over 5 kg)': 'Default',
  'Pets allowed (under 5 kg)': 'Default',
  'Pets Not Allowed': 'Default',
};

// Icon component with lazy loading
interface AmenityIconProps {
  amenity: string;
  className?: string;
  size?: number;
}

const AmenityIcon = ({ amenity, className = 'w-4 h-4', size }: AmenityIconProps) => {
  const iconKey = amenityIconMap[amenity] || 'Default';
  const LazyIcon = iconImports[iconKey];

  return (
    <Suspense fallback={<LoadingFallback />}>
      <LazyIcon className={className} size={size} />
    </Suspense>
  );
};

// Mapper function
const mapAmenityToIcon = (amenity: string): React.ReactElement => {
  return <AmenityIcon amenity={amenity} />;
};

// Hook version for more control
const useAmenityIcon = (amenity: string) => {
  const iconKey = amenityIconMap[amenity] || 'Default';
  const LazyIcon = iconImports[iconKey];

  return {
    Icon: LazyIcon,
    iconKey,
    isLoading: false, // You can enhance this with actual loading state if needed
  };
};

export { AmenityIcon, mapAmenityToIcon, useAmenityIcon, amenityIconMap, getAmenityIcon };
export type { AmenityIconProps };
