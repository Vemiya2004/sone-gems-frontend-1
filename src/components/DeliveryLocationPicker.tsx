import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AlertCircle, Loader2, MapPin, Search, X } from "lucide-react";

const DEFAULT_LAT = 6.9271;
const DEFAULT_LNG = 79.8612;

interface SearchResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

interface DeliveryLocationPickerProps {
  latitude: string;
  longitude: string;
  detectedAddress: string;
  locationText: string;
  onLocationChange: (lat: string, lng: string, address?: string) => void;
  onLocationTextChange: (value: string) => void;
  onDetectedAddressChange: (value: string) => void;
  errorMessage?: string;
}

function createPinIcon() {
  return L.divIcon({
    className: "sone-gems-map-pin",
    html: `<div style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;transform:translate(-50%,-100%);">
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#b45309" stroke="#ffffff" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 2px 4px rgba(0,0,0,0.35));">
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
        <circle cx="12" cy="10" r="3" fill="#ffffff"/>
      </svg>
    </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export function isValidCoordinates(latStr: string, lngStr: string): boolean {
  if (!latStr.trim() || !lngStr.trim()) return false;
  const lat = Number(latStr);
  const lng = Number(lngStr);
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export function DeliveryLocationPicker({
  latitude,
  longitude,
  detectedAddress,
  locationText,
  onLocationChange,
  onLocationTextChange,
  onDetectedAddressChange,
  errorMessage,
}: DeliveryLocationPickerProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const reverseAbortRef = useRef<AbortController | null>(null);
  const searchAbortRef = useRef<AbortController | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  const [isReverseGeocoding, setIsReverseGeocoding] = useState(false);
  const [reverseError, setReverseError] = useState("");
  const [mapTileError, setMapTileError] = useState(false);

  const reverseGeocode = async (lat: number, lng: number) => {
    if (reverseAbortRef.current) {
      reverseAbortRef.current.abort();
    }
    const controller = new AbortController();
    reverseAbortRef.current = controller;

    setIsReverseGeocoding(true);
    setReverseError("");

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
        {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        }
      );
      if (!res.ok) {
        throw new Error(`Reverse geocoding failed (${res.status})`);
      }
      const data = await res.json();
      if (data?.display_name) {
        onDetectedAddressChange(data.display_name);
      } else {
        onDetectedAddressChange("");
        setReverseError("Could not detect a street address for this pin. You can still add delivery instructions below.");
      }
    } catch (err: any) {
      if (err?.name === "AbortError") return;
      setReverseError("Address lookup is unavailable right now. Please add delivery instructions below and confirm your pin.");
    } finally {
      setIsReverseGeocoding(false);
    }
  };

  const placeOrMoveMarker = (lat: number, lng: number, shouldReverse = true) => {
    const map = mapRef.current;
    if (!map) return;

    if (!markerRef.current) {
      const marker = L.marker([lat, lng], {
        draggable: true,
        icon: createPinIcon(),
      }).addTo(map);

      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        const nextLat = pos.lat.toFixed(6);
        const nextLng = pos.lng.toFixed(6);
        onLocationChange(nextLat, nextLng);
        reverseGeocode(pos.lat, pos.lng);
      });

      markerRef.current = marker;
    } else {
      markerRef.current.setLatLng([lat, lng]);
    }

    onLocationChange(lat.toFixed(6), lng.toFixed(6));
    if (shouldReverse) {
      reverseGeocode(lat, lng);
    }
  };

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const hasInitial = isValidCoordinates(latitude, longitude);
    const initialLat = hasInitial ? Number(latitude) : DEFAULT_LAT;
    const initialLng = hasInitial ? Number(longitude) : DEFAULT_LNG;

    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLng],
      zoom: hasInitial ? 15 : 12,
      zoomControl: true,
    });

    const tileLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    });

    tileLayer.on("tileerror", () => {
      setMapTileError(true);
    });
    tileLayer.on("load", () => {
      setMapTileError(false);
    });

    tileLayer.addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      placeOrMoveMarker(e.latlng.lat, e.latlng.lng, true);
    });

    mapRef.current = map;

    if (hasInitial) {
      placeOrMoveMarker(initialLat, initialLng, !detectedAddress);
    }

    // Ensure Leaflet recalculates dimensions after mount
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      clearTimeout(timer);
      reverseAbortRef.current?.abort();
      searchAbortRef.current?.abort();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      setSearchError("Please enter a city, street, address, or landmark to search.");
      setSearchResults([]);
      return;
    }

    if (searchAbortRef.current) {
      searchAbortRef.current.abort();
    }
    const controller = new AbortController();
    searchAbortRef.current = controller;

    setIsSearching(true);
    setSearchError("");

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=5&addressdetails=1`,
        {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        }
      );
      if (!res.ok) {
        throw new Error(`Search failed (${res.status})`);
      }
      const data: SearchResult[] = await res.json();
      setSearchResults(data);
      if (data.length === 0) {
        setSearchError("No matching locations found. Try a nearby city, street, or landmark.");
      }
    } catch (err: any) {
      if (err?.name === "AbortError") return;
      setSearchError("Unable to search locations right now. Please check your connection or tap the map directly.");
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectSearchResult = (item: SearchResult) => {
    const lat = Number(item.lat);
    const lng = Number(item.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    mapRef.current?.setView([lat, lng], 16, { animate: true });
    placeOrMoveMarker(lat, lng, false);
    onDetectedAddressChange(item.display_name);
    setReverseError("");
    setSearchResults([]);
  };

  const handleManualCoordChange = (field: "lat" | "lng", val: string) => {
    const nextLat = field === "lat" ? val : latitude;
    const nextLng = field === "lng" ? val : longitude;
    onLocationChange(nextLat, nextLng);

    if (isValidCoordinates(nextLat, nextLng)) {
      const latNum = Number(nextLat);
      const lngNum = Number(nextLng);
      mapRef.current?.setView([latNum, lngNum], 15);
      if (!markerRef.current && mapRef.current) {
        const marker = L.marker([latNum, lngNum], {
          draggable: true,
          icon: createPinIcon(),
        }).addTo(mapRef.current);
        marker.on("dragend", () => {
          const pos = marker.getLatLng();
          onLocationChange(pos.lat.toFixed(6), pos.lng.toFixed(6));
          reverseGeocode(pos.lat, pos.lng);
        });
        markerRef.current = marker;
      } else {
        markerRef.current?.setLatLng([latNum, lngNum]);
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Location Search */}
      <div className="relative">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (searchError) setSearchError("");
              }}
              placeholder="Search city, town, street, address, or landmark..."
              className="pl-9 pr-8"
              aria-label="Search delivery location"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSearchResults([]);
                  setSearchError("");
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <Button type="submit" variant="outline" disabled={isSearching}>
            {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
          </Button>
        </form>

        {searchError && (
          <p className="text-xs text-destructive mt-1.5 flex items-center gap-1">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{searchError}</span>
          </p>
        )}

        {searchResults.length > 0 && (
          <div className="absolute z-[1000] left-0 right-0 mt-1 bg-background border border-border rounded-md shadow-lg max-h-60 overflow-y-auto">
            {searchResults.map((item) => (
              <button
                key={item.place_id}
                type="button"
                onClick={() => handleSelectSearchResult(item)}
                className="w-full text-left px-3 py-2.5 text-sm hover:bg-muted transition-colors border-b border-border last:border-b-0 flex items-start gap-2"
              >
                <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span className="line-clamp-2">{item.display_name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Map */}
      <div className="relative w-full h-72 sm:h-80 md:h-96 rounded-md overflow-hidden border border-border bg-muted">
        <div ref={mapContainerRef} className="w-full h-full z-0" />
        {mapTileError && (
          <div className="absolute bottom-2 left-2 right-2 z-[500] bg-background/95 border border-destructive/40 text-destructive text-xs px-3 py-2 rounded flex items-center gap-2 shadow">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>Map tiles could not load. Please check your internet connection or enter coordinates below.</span>
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        Tap or click anywhere on the map to place your delivery pin, or drag the pin to adjust your exact location.
      </p>

      {/* Detected Address */}
      <div className="bg-muted/40 rounded-md p-4 border border-border space-y-3">
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-medium">Detected Delivery Address</Label>
            {isReverseGeocoding && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Loader2 className="h-3 w-3 animate-spin" /> Detecting address...
              </span>
            )}
          </div>
          {detectedAddress ? (
            <p className="text-sm text-foreground bg-background border border-border rounded px-3 py-2">
              {detectedAddress}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground italic">
              No pin selected yet. Search above or tap the map to detect your address.
            </p>
          )}
          {reverseError && (
            <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1 mt-1">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{reverseError}</span>
            </p>
          )}
        </div>

        {/* Coordinates */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label className="text-xs">Latitude</Label>
            <Input
              value={latitude}
              onChange={(e) => handleManualCoordChange("lat", e.target.value)}
              placeholder="6.927100"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Longitude</Label>
            <Input
              value={longitude}
              onChange={(e) => handleManualCoordChange("lng", e.target.value)}
              placeholder="79.861200"
            />
          </div>
        </div>

        {/* Delivery Instructions */}
        <div className="space-y-1">
          <Label className="text-xs">Location Description (landmark / directions)</Label>
          <Input
            value={locationText}
            onChange={(e) => onLocationTextChange(e.target.value)}
            placeholder="e.g. Near the temple, blue gate house, opposite the school"
          />
        </div>

        {errorMessage && (
          <div className="text-xs text-destructive flex items-center gap-1.5 pt-1">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
}
