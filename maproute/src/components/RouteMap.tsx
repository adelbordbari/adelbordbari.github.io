/// <reference types="google.maps" />

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Country } from "@/src/lib/countries";

type RouteMapProps = {
  route: Country[];
  target: Country;
};

type MapState = "loading" | "google" | "fallback" | "error";

let googleMapsPromise: Promise<void> | null = null;

function loadGoogleMaps(apiKey: string): Promise<void> {
  if (window.google?.maps) return Promise.resolve();
  if (googleMapsPromise) return googleMapsPromise;

  googleMapsPromise = new Promise((resolve, reject) => {
    const callbackName = "__atlasRunGoogleMapsReady";
    const atlasWindow = window as typeof window & { [callbackName]?: () => void };
    atlasWindow[callbackName] = () => {
      delete atlasWindow[callbackName];
      resolve();
    };

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&loading=async&v=weekly&callback=${callbackName}`;
    script.async = true;
    script.onerror = () => {
      googleMapsPromise = null;
      reject(new Error("Google Maps failed to load"));
    };
    document.head.append(script);
  });

  return googleMapsPromise;
}

const darkMapStyle: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#111210" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8e8c84" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#111210" }] },
  { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#50504a" }] },
  { featureType: "administrative.country", elementType: "geometry.stroke", stylers: [{ color: "#817e74" }, { weight: 1.15 }] },
  { featureType: "administrative.province", elementType: "geometry.stroke", stylers: [{ color: "#353632" }] },
  { featureType: "landscape", elementType: "geometry", stylers: [{ color: "#161714" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "road", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#080b0c" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#4f5554" }] },
];

function position(country: Country): google.maps.LatLngLiteral {
  return { lat: country.latlng[0], lng: country.latlng[1] };
}

function project(country: Country): { x: number; y: number } {
  return {
    x: ((country.latlng[1] + 180) / 360) * 1000,
    y: ((90 - country.latlng[0]) / 180) * 500,
  };
}

function FallbackMap({ route, target, state }: RouteMapProps & { state: MapState }) {
  const points = route.map(project);
  const targetPoint = project(target);
  const routePoints = points.map((point) => `${point.x},${point.y}`).join(" ");
  const current = points.at(-1)!;

  return (
    <div className="fallback-map">
      <svg viewBox="0 0 1000 500" role="img" aria-label="Route orientation map">
        <defs>
          <pattern id="map-grid" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(216,212,202,.08)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="1000" height="500" fill="url(#map-grid)" />
        <g className="fallback-land">
          <path d="M44 102c42-58 112-86 174-66 34 11 54 39 92 44 31 4 43 30 29 54-17 28-57 33-68 67-10 31 14 65-13 90-31 28-63-10-93 12-27 20-37 73-71 68-31-5-27-55-43-80-24-38-68-57-67-107 0-31 36-51 60-82Z" />
          <path d="M245 286c31-11 69 12 81 44 11 30-2 66 17 94 18 27 50 40 53 76H276c-4-36-38-55-47-89-11-39 26-86 16-125Z" />
          <path d="M411 76c44-27 100 1 143-18 39-17 79-44 119-18 29 18 45 48 81 52 40 5 76-22 113-5 36 16 68 57 49 94-16 32-64 31-88 58-23 26-20 68-54 83-38 16-75-22-112-7-31 13-39 54-70 66-38 15-64-28-96-42-37-16-83 7-110-27-21-26 2-58-8-89-9-28-40-42-28-73 11-28 37-47 61-74Z" />
          <path d="M491 285c34-22 83-9 104 27 19 32 3 71 21 104 16 30 51 49 50 84H498c10-34-27-58-36-92-12-46 28-83 29-123Z" />
          <path d="M785 348c31-23 77-20 106 5 24 20 38 59 17 84-22 27-63 22-84 49-7 9-13 12-20 14h-57c-5-22-31-35-31-61 0-39 41-65 69-91Z" />
        </g>
        {routePoints && <polyline className="fallback-route-line" points={routePoints} />}
        <line className="fallback-bearing-line" x1={current.x} y1={current.y} x2={targetPoint.x} y2={targetPoint.y} />
        {points.map((point, index) => (
          <g key={`${point.x}-${point.y}-${index}`}>
            <circle className={index === points.length - 1 ? "fallback-point fallback-point--current" : "fallback-point"} cx={point.x} cy={point.y} r={index === points.length - 1 ? 7 : 4} />
          </g>
        ))}
        <circle className="fallback-point fallback-point--target" cx={targetPoint.x} cy={targetPoint.y} r="7" />
      </svg>
      <div className="map-provider-note">
        {state === "error" ? "Google Maps could not load — showing coordinate preview" : "Coordinate preview — add a Google Maps key for live boundaries"}
      </div>
    </div>
  );
}

export function RouteMap({ route, target }: RouteMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const overlaysRef = useRef<Array<google.maps.Circle | google.maps.Polyline>>([]);
  const [state, setState] = useState<MapState>("loading");
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID;
  const routeKey = useMemo(() => route.map((country) => country.code).join("-"), [route]);

  useEffect(() => {
    if (!apiKey) {
      setState("fallback");
      return;
    }

    let cancelled = false;
    loadGoogleMaps(apiKey)
      .then(() => {
        if (cancelled || !containerRef.current) return;
        const options: google.maps.MapOptions = {
          center: position(route[0]),
          zoom: 3,
          backgroundColor: "#080b0c",
          disableDefaultUI: true,
          zoomControl: true,
          fullscreenControl: true,
          gestureHandling: "cooperative",
          clickableIcons: false,
          ...(mapId ? { mapId } : { styles: darkMapStyle }),
        };
        mapRef.current = new google.maps.Map(containerRef.current, options);
        setState("google");
      })
      .catch(() => {
        if (!cancelled) setState("error");
      });

    return () => {
      cancelled = true;
    };
  }, [apiKey, mapId]);

  useEffect(() => {
    if (state !== "google" || !mapRef.current) return;

    overlaysRef.current.forEach((overlay) => overlay.setMap(null));
    overlaysRef.current = [];

    const routePath = route.map(position);
    const currentPosition = routePath[routePath.length - 1];
    const targetPosition = position(target);
    const routeLine = new google.maps.Polyline({
      map: mapRef.current,
      path: routePath,
      geodesic: true,
      strokeColor: "#d7d1c4",
      strokeOpacity: 0.82,
      strokeWeight: 2,
    });
    const bearingLine = new google.maps.Polyline({
      map: mapRef.current,
      path: [currentPosition, targetPosition],
      geodesic: true,
      strokeColor: "#c75d4b",
      strokeOpacity: 0,
      icons: [{
        icon: { path: "M 0,-1 0,1", strokeOpacity: 0.8, scale: 2 },
        offset: "0",
        repeat: "12px",
      }],
    });
    overlaysRef.current.push(routeLine, bearingLine);

    route.forEach((country, index) => {
      const isCurrent = index === route.length - 1;
      const marker = new google.maps.Circle({
        map: mapRef.current!,
        center: position(country),
        radius: isCurrent ? 90000 : 52000,
        fillColor: isCurrent ? "#f0ece2" : "#8f8d85",
        fillOpacity: 1,
        strokeColor: "#080808",
        strokeWeight: 2,
      });
      overlaysRef.current.push(marker);
    });

    const targetMarker = new google.maps.Circle({
      map: mapRef.current,
      center: targetPosition,
      radius: 90000,
      fillColor: "#c75d4b",
      fillOpacity: 1,
      strokeColor: "#080808",
      strokeWeight: 2,
    });
    overlaysRef.current.push(targetMarker);

    const bounds = new google.maps.LatLngBounds();
    routePath.forEach((point) => bounds.extend(point));
    bounds.extend(targetPosition);
    mapRef.current.fitBounds(bounds, 62);

    return () => {
      overlaysRef.current.forEach((overlay) => overlay.setMap(null));
      overlaysRef.current = [];
    };
  }, [routeKey, state, target]);

  if (state === "fallback" || state === "error") {
    return <FallbackMap route={route} target={target} state={state} />;
  }

  return (
    <div className="google-map-wrap">
      <div ref={containerRef} className="google-map" aria-label="Interactive Google map showing your route" />
      {state === "loading" && <div className="map-loading">Loading boundary map…</div>}
      {state === "google" && <div className="map-provider-note map-provider-note--live">Boundary display by Google Maps</div>}
    </div>
  );
}
