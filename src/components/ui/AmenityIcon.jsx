import { Bath, Car, Check, Droplets, Utensils, Wifi, Zap } from 'lucide-react';

const amenities = {
  'Wi-Fi': Wifi,
  'Attached Bath': Bath,
  'Tiffin / Mess': Utensils,
  '24x7 Water': Droplets,
  Parking: Car,
  'Power Backup': Zap,
};

export function AmenityIcon({ name }) {
  const Icon = Object.hasOwn(amenities, name) ? amenities[name] : Check;
  return <Icon size={16} />;
}
