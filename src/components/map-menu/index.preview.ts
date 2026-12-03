import type { MapMenuLocation } from "./schema";

export const initialPlace: MapMenuLocation = {
  id: "toronto",
  label: "Toronto, Ontario, Canada",
  title: "Toronto",
  details: "Ontario, Canada",
  center: { lat: 43.6532, lng: -79.3832 },
};
export const defaultPreviewRadius = 100;
const places: readonly MapMenuLocation[] = [
  initialPlace,
  {
    id: "calgary",
    label: "Calgary, Alberta, Canada",
    title: "Calgary",
    details: "Alberta, Canada",
    center: { lat: 51.0447, lng: -114.0719 },
  },
  {
    id: "montreal",
    label: "Montréal, Québec, Canada",
    title: "Montréal",
    details: "Québec, Canada",
    center: { lat: 45.5019, lng: -73.5674 },
  },
];
export const findPreviewPlaces = (input: string) => {
  const query = input.trim().toLocaleLowerCase();
  return query
    ? places.filter(({ label }) => label.toLocaleLowerCase().includes(query))
    : [];
};
