/** The phone's own location has an empty name, so its label can follow the language. */
export type Place = { name: string; lat: number; lon: number; /** Time zone in ms. */ offset: number };

const PH = 8 * 3600000;

/** Used for golden hour when the person does not want to share a location. */
export const PLACES: Place[] = [
  { name: 'Manila', lat: 14.6, lon: 120.98, offset: PH },
  { name: 'Baguio', lat: 16.41, lon: 120.6, offset: PH },
  { name: 'Vigan', lat: 17.57, lon: 120.39, offset: PH },
  { name: 'Tagaytay', lat: 14.1, lon: 120.94, offset: PH },
  { name: 'Legazpi', lat: 13.14, lon: 123.74, offset: PH },
  { name: 'El Nido', lat: 11.18, lon: 119.39, offset: PH },
  { name: 'Puerto Princesa', lat: 9.74, lon: 118.74, offset: PH },
  { name: 'Boracay', lat: 11.97, lon: 121.92, offset: PH },
  { name: 'Iloilo', lat: 10.72, lon: 122.56, offset: PH },
  { name: 'Bacolod', lat: 10.67, lon: 122.95, offset: PH },
  { name: 'Cebu', lat: 10.32, lon: 123.89, offset: PH },
  { name: 'Bohol', lat: 9.65, lon: 123.85, offset: PH },
  { name: 'Siargao', lat: 9.78, lon: 126.16, offset: PH },
  { name: 'Cagayan de Oro', lat: 8.48, lon: 124.65, offset: PH },
  { name: 'Davao', lat: 7.07, lon: 125.61, offset: PH },
  { name: 'Zamboanga', lat: 6.91, lon: 122.07, offset: PH },
];
