import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import * as arc from "arc";
import airportsList from "../data/airportsList.json";
import ReactDOMServer from "react-dom/server";
import { ImLocation2 } from "react-icons/im";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function getAirportCoordinates(airportNameOrCode) {
  if (!airportNameOrCode) return null;
  const query = airportNameOrCode.toLowerCase();
  let airport = airportsList.find((a) => a.code.toLowerCase() === query);
  if (!airport) {
    airport = airportsList.find((a) => a.name.toLowerCase().includes(query));
  }
  return airport || null;
}

//  Haversine distance (in KM)
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

//  Fit map to markers
function FitBounds({ airports }) {
  const map = useMap();
  useEffect(() => {
    if (airports.length === 2) {
      const bounds = L.latLngBounds(airports.map((a) => [a.lat, a.lng]));
      map.fitBounds(bounds, { padding: [50, 50] });
    } else if (airports.length === 1) {
      map.setView([airports[0].lat, airports[0].lng], 6);
    } else {
      map.setView([20.5937, 78.9629], 5);
    }
  }, [airports, map]);
  return null;
}

//  Create Custom Icon with IATA code below
function createAirportIcon(code) {
  return new L.DivIcon({
    html: ReactDOMServer.renderToString(
      <div style={{ textAlign: "center" }}>
        <ImLocation2 size={28} color="#fd1d04ff" />
        <div
          style={{
            fontSize: "10px",
            fontWeight: "600",
            marginTop: "-4px",
            color: "#333",
            background: "white",
            padding: "1px 4px",
            borderRadius: "3px",
            display: "inline-block",
          }}
        >
          {code}
        </div>
      </div>
    ),
    className: "custom-div-icon",
    iconSize: [30, 40],
    iconAnchor: [15, 40], // ensures the bottom aligns with location
  });
}

export default function FlightMap({ height = "300px", flight, status }) {
  let airports = [];

  if (["scheduled", "landed", "active", "cancelled"].includes(status)) {
    const departureCode = flight?.departure?.iata || flight?.estDepartureAirport;
    const arrivalCode = flight?.arrival?.iata || flight?.estArrivalAirport;

    let departure = getAirportCoordinates(departureCode);
    let arrival = getAirportCoordinates(arrivalCode);

    if (departure?.lat && departure?.lng) airports.push(departure);
    if (arrival?.lat && arrival?.lng) airports.push(arrival);
  }

  //  Arc Path + Distance
  let arcCoords = [];
  let distance = null;
  if (airports.length === 2) {
    const start = { x: airports[0].lng, y: airports[0].lat };
    const end = { x: airports[1].lng, y: airports[1].lat };

    distance = calculateDistance(
      airports[0].lat,
      airports[0].lng,
      airports[1].lat,
      airports[1].lng
    );

    try {
      const generator = new arc.GreatCircle(start, end);
      const line = generator.Arc(100, { offset: 10 });
      if (line.geometries?.length > 0) {
        arcCoords = line.geometries[0].coords.map(([lng, lat]) => [lat, lng]);
      }
    } catch (err) {
      console.error("Arc generation failed:", err);
    }
  }

  return (
    <div style={{ width: "100%", height: height, position: "relative" }}>
      {/*  Floating Distance Overlay */}
      {distance && (
        <div
          style={{
            position: "absolute",
            top: "10px",
            left: "50%",
            transform: "translateX(-50%)",
            background: "rgba(1, 1, 1, 0.57)",
            color: "white",
            padding: "6px 12px",
            borderRadius: "6px",
            fontSize: "14px",
            fontWeight: "500",
            zIndex: 1000,
          }}
        >
          Distance: {distance.toFixed(1)} km
        </div>
      )}

      <MapContainer
        center={[20.5937, 78.9629]}
        zoom={5}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        <FitBounds airports={airports} />

        {airports.map((airport, idx) => (
          <Marker
            key={idx}
            position={[airport.lat, airport.lng]}
            icon={createAirportIcon(airport.code)}
          >
            <Popup>
              <b>{airport.name}</b> ({airport.code})
              <br />
              Lat: {airport.lat}, Lng: {airport.lng}
            </Popup>
          </Marker>
        ))}

        {/*  Curved Path */}
        {arcCoords.length > 0 && (
          <Polyline positions={arcCoords} color="#5faefd" weight={2} />
        )}
      </MapContainer>
    </div>
  );
}