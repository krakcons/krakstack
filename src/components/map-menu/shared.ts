import type { MapMenuSharedProps, MapMenuMessages } from "./schema";
export const mapMenuSelectionMatches = ({
  selectedLocation,
  input,
}: Pick<MapMenuSharedProps, "selectedLocation" | "input">) =>
  selectedLocation?.label === input.trim();

export const mapMenuRadiiKm = [
  1, 2, 5, 10, 20, 40, 50, 60, 80, 100, 250, 500,
] as const;

const labels = {
  en: {
    title: "Choose your location",
    location: "City or address",
    placeholder: "Search a city or address…",
    clear: "Clear location",
    close: "Close",
    currentLocation: "Use my location",
    searchWithin: "Search within",
    suggestions: "Location suggestions",
    loading: "Finding matching places…",
    noResults: "No matching places. Try a city or address.",
    searchHint:
      "Search for a place and choose a suggestion to preview it on the map.",
    ipNotice: "Using your approximate location from your IP address.",
    browserNotice: "Using your browser location.",
    radiusHint: "The circle shows your search area.",
    cancel: "Cancel",
    confirm: "Use this location",
    confirmError: "Your location could not be saved. Try again.",
  },
  fr: {
    title: "Choisir votre lieu",
    location: "Ville ou adresse",
    placeholder: "Rechercher une ville ou une adresse…",
    clear: "Effacer le lieu",
    close: "Fermer",
    currentLocation: "Utiliser ma position",
    searchWithin: "Rechercher dans un rayon de",
    suggestions: "Suggestions de lieux",
    loading: "Recherche de lieux…",
    noResults: "Aucun lieu correspondant. Essayez une ville ou une adresse.",
    searchHint:
      "Recherchez un lieu et choisissez une suggestion pour le voir sur la carte.",
    ipNotice: "Position approximative obtenue à partir de votre adresse IP.",
    browserNotice: "Position fournie par votre navigateur.",
    radiusHint: "Le cercle indique votre zone de recherche.",
    cancel: "Annuler",
    confirm: "Utiliser ce lieu",
    confirmError: "Votre lieu n’a pas pu être enregistré. Réessayez.",
  },
};
export const mapMenuMessages = (
  locale = "en",
  messages?: MapMenuSharedProps["messages"],
): MapMenuMessages => {
  const base = locale.split("-")[0] ?? locale;
  return {
    ...(base === "fr" ? labels.fr : labels.en),
    ...messages?.[base],
    ...messages?.[locale],
  };
};
