// Major Indian cities & popular ride hubs for instant planner autocomplete
export const INDIA_LOCATIONS = [
  { name: 'New Delhi', state: 'Delhi', lat: 28.6139, lng: 77.2090 },
  { name: 'Mumbai', state: 'Maharashtra', lat: 19.0760, lng: 72.8777 },
  { name: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lng: 77.5946 },
  { name: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707 },
  { name: 'Kolkata', state: 'West Bengal', lat: 22.5726, lng: 88.3639 },
  { name: 'Hyderabad', state: 'Telangana', lat: 17.3850, lng: 78.4867 },
  { name: 'Jaipur', state: 'Rajasthan', lat: 26.9124, lng: 75.7873 },
  { name: 'Udaipur', state: 'Rajasthan', lat: 24.5854, lng: 73.7125 },
  { name: 'Jodhpur', state: 'Rajasthan', lat: 26.2389, lng: 73.0243 },
  { name: 'Jaisalmer', state: 'Rajasthan', lat: 26.9157, lng: 70.9083 },
  { name: 'Agra', state: 'Uttar Pradesh', lat: 27.1767, lng: 78.0081 },
  { name: 'Varanasi', state: 'Uttar Pradesh', lat: 25.3176, lng: 82.9739 },
  { name: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462 },
  { name: 'Manali', state: 'Himachal Pradesh', lat: 32.2432, lng: 77.1892 },
  { name: 'Shimla', state: 'Himachal Pradesh', lat: 31.1048, lng: 77.1734 },
  { name: 'Jispa', state: 'Himachal Pradesh', lat: 32.6377, lng: 77.1912 },
  { name: 'Spiti (Kaza)', state: 'Himachal Pradesh', lat: 32.2276, lng: 78.0714 },
  { name: 'Leh', state: 'Ladakh', lat: 34.1526, lng: 77.5771 },
  { name: 'Pangong Tso', state: 'Ladakh', lat: 33.7595, lng: 78.6674 },
  { name: 'Nubra Valley', state: 'Ladakh', lat: 34.6863, lng: 77.5673 },
  { name: 'Srinagar', state: 'Jammu & Kashmir', lat: 34.0837, lng: 74.7973 },
  { name: 'Amritsar', state: 'Punjab', lat: 31.6340, lng: 74.8723 },
  { name: 'Chandigarh', state: 'Chandigarh', lat: 30.7333, lng: 76.7794 },
  { name: 'Rishikesh', state: 'Uttarakhand', lat: 30.0869, lng: 78.2676 },
  { name: 'Nainital', state: 'Uttarakhand', lat: 29.3919, lng: 79.4542 },
  { name: 'Dehradun', state: 'Uttarakhand', lat: 30.3165, lng: 78.0322 },
  { name: 'Goa (Panaji)', state: 'Goa', lat: 15.4909, lng: 73.8278 },
  { name: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567 },
  { name: 'Lonavala', state: 'Maharashtra', lat: 18.7557, lng: 73.4091 },
  { name: 'Mahabaleshwar', state: 'Maharashtra', lat: 17.9307, lng: 73.6477 },
  { name: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lng: 72.5714 },
  { name: 'Bhuj / Rann of Kutch', state: 'Gujarat', lat: 23.2420, lng: 69.6669 },
  { name: 'Kochi', state: 'Kerala', lat: 9.9312, lng: 76.2673 },
  { name: 'Munnar', state: 'Kerala', lat: 10.0889, lng: 77.0595 },
  { name: 'Alleppey', state: 'Kerala', lat: 9.4981, lng: 76.3388 },
  { name: 'Wayanad', state: 'Kerala', lat: 11.6854, lng: 76.1320 },
  { name: 'Ooty', state: 'Tamil Nadu', lat: 11.4102, lng: 76.6950 },
  { name: 'Kodaikanal', state: 'Tamil Nadu', lat: 10.2381, lng: 77.4892 },
  { name: 'Madurai', state: 'Tamil Nadu', lat: 9.9252, lng: 78.1198 },
  { name: 'Puducherry', state: 'Puducherry', lat: 11.9416, lng: 79.8083 },
  { name: 'Coorg', state: 'Karnataka', lat: 12.3375, lng: 75.8069 },
  { name: 'Hampi', state: 'Karnataka', lat: 15.3350, lng: 76.4600 },
  { name: 'Mysuru', state: 'Karnataka', lat: 12.2958, lng: 76.6394 },
  { name: 'Gokarna', state: 'Karnataka', lat: 14.5479, lng: 74.3188 },
  { name: 'Darjeeling', state: 'West Bengal', lat: 27.0410, lng: 88.2663 },
  { name: 'Gangtok', state: 'Sikkim', lat: 27.3389, lng: 88.6065 },
  { name: 'Guwahati', state: 'Assam', lat: 26.1445, lng: 91.7362 },
  { name: 'Shillong', state: 'Meghalaya', lat: 25.5788, lng: 91.8933 },
  { name: 'Cherrapunji', state: 'Meghalaya', lat: 25.2702, lng: 91.7323 },
  { name: 'Tawang', state: 'Arunachal Pradesh', lat: 27.5860, lng: 91.8594 },
  { name: 'Bhubaneswar', state: 'Odisha', lat: 20.2961, lng: 85.8245 },
  { name: 'Puri', state: 'Odisha', lat: 19.8135, lng: 85.8312 },
  { name: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2599, lng: 77.4126 },
  { name: 'Indore', state: 'Madhya Pradesh', lat: 22.7196, lng: 75.8577 },
  { name: 'Port Blair', state: 'Andaman & Nicobar', lat: 11.6234, lng: 92.7265 },
  { name: 'Visakhapatnam', state: 'Andhra Pradesh', lat: 17.6868, lng: 83.2185 },
];

export const BIKE_MODELS = [
  { model: 'Royal Enfield Himalayan 450', mileage: 30 },
  { model: 'Royal Enfield Classic 350', mileage: 36 },
  { model: 'Royal Enfield Interceptor 650', mileage: 25 },
  { model: 'KTM 390 Adventure', mileage: 28 },
  { model: 'Bajaj Dominar 400', mileage: 27 },
  { model: 'Yamaha MT-15 / R15', mileage: 45 },
  { model: 'Hero XPulse 200 4V', mileage: 42 },
  { model: 'Triumph Scrambler 400X', mileage: 29 },
  { model: 'Honda CB350', mileage: 35 },
  { model: 'TVS Apache RTR 200', mileage: 39 },
];

export const CAR_MODELS = [
  { model: 'Maruti Swift / Baleno', fuel: 'PETROL', mileage: 21 },
  { model: 'Hyundai Creta', fuel: 'PETROL', mileage: 16.5 },
  { model: 'Tata Nexon', fuel: 'PETROL', mileage: 17 },
  { model: 'Mahindra Thar', fuel: 'DIESEL', mileage: 14 },
  { model: 'Mahindra XUV700', fuel: 'DIESEL', mileage: 15 },
  { model: 'Toyota Innova Crysta', fuel: 'DIESEL', mileage: 13.5 },
  { model: 'Maruti Ertiga CNG', fuel: 'CNG', mileage: 26 },
  { model: 'Tata Nexon EV (km/kWh eq)', fuel: 'ELECTRIC', mileage: 7.5 },
];

export function haversineRoadEstimate(points, mode = 'CAR') {
  const valid = points.filter((p) => p && Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lng)));
  if (valid.length < 2) return { distanceKm: 0, durationMin: 0, tollEstimate: 0 };
  const toRad = (d) => (d * Math.PI) / 180;
  let km = 0;
  for (let i = 0; i < valid.length - 1; i++) {
    const a = valid[i];
    const b = valid[i + 1];
    const dLat = toRad(Number(b.lat) - Number(a.lat));
    const dLng = toRad(Number(b.lng) - Number(a.lng));
    const s =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(Number(a.lat))) * Math.cos(toRad(Number(b.lat))) * Math.sin(dLng / 2) ** 2;
    km += 2 * 6371 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
  }
  const roadKm = Math.round(km * 1.28 * 10) / 10;
  const speed = mode === 'BIKE' ? 50 : 62;
  const durationMin = Math.round((roadKm / speed) * 60);
  const tollEstimate = mode === 'CAR' ? Math.round(roadKm * 1.65) : 0;
  return { distanceKm: roadKm, durationMin, tollEstimate };
}

export function findCityCoords(name) {
  if (!name) return null;
  const q = name.trim().toLowerCase();
  return (
    INDIA_LOCATIONS.find((c) => c.name.toLowerCase() === q) ||
    INDIA_LOCATIONS.find((c) => c.name.toLowerCase().includes(q) || q.includes(c.name.toLowerCase())) ||
    null
  );
}
