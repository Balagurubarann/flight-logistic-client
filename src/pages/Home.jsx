import React, { useState } from "react";
import {
  AiOutlineLoading3Quarters,
  AiOutlineClockCircle,
} from "react-icons/ai";
import {
  FaPlaneArrival,
  FaPlaneDeparture,
  FaRegSadTear,
} from "react-icons/fa";
import { MdErrorOutline } from "react-icons/md";
import { Plane, MapPin, ChevronDown } from 'lucide-react';
import FlightList from "../components/FlightList";
import useFlights from "../hooks/useFlights";

const airports = [
  { code: "BLR", name: "Bangalore" },
  { code: "DEL", name: "Delhi" },
  { code: "HYD", name: "Hyderabad" },
  { code: "PNQ", name: "Pune" },
  { code: "CCU", name: "Kolkata" },
];

export default function Home() {
  const [selectedAirport, setSelectedAirport] = useState("BLR");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  //  Use custom hook
  const { arrivals, departures, loading, error } = useFlights(selectedAirport);

  const selectedAirportData = airports.find(a => a.code === selectedAirport);

  const LoadingSpinner = () => (
    <div className="w-full py-16">
      <div className="flex flex-col items-center justify-center gap-3">
        <AiOutlineLoading3Quarters className="animate-spin text-4xl text-blue-500" />
        <p className="text-gray-500 flex items-center gap-2 text-sm">
          <AiOutlineClockCircle /> Fetching latest flights...
        </p>
      </div>
    </div>
  );

  const EmptyState = ({ message }) => (
    <div className="w-full py-16">
      <div className="flex flex-col items-center justify-center text-gray-500">
        <FaRegSadTear className="text-4xl mb-2" />
        <p>{message}</p>
      </div>
    </div>
  );

  const ErrorState = ({ error }) => (
    <div className="w-full py-16">
      <div className="flex items-center justify-center">
        <div className="flex items-center gap-2 bg-red-50 p-4 rounded-lg border border-red-200 text-red-700 max-w-lg">
          <MdErrorOutline className="text-lg flex-shrink-0" />
          <div>
            <span className="font-medium">Error:</span> {error}
          </div>
        </div>
      </div>
    </div>
  );

  const SectionCard = ({ title, icon, color, flights }) => (
    <section className="bg-gradient-to-b from-white to-gray-50 rounded-2xl shadow-xl p-4 mb-8 border border-gray-100 transition hover:shadow-2xl w-full">
      {/* Header - Always visible */}
      <div className="flex items-center gap-3 mb-6">
        <div className={`p-2 rounded-full bg-${color}-100`}>{icon}</div>
        <h2 className="text-2xl font-bold text-gray-800">
          {title}{" "}
          <span className={`text-${color}-600`}>{selectedAirport}</span>
        </h2>
      </div>

      {/* Content Container - Full width, consistent layout */}
      <div className="w-full">
        {loading && <LoadingSpinner />}

        {error && !loading && <ErrorState error={error} />}

        {!loading && !error && flights.length === 0 && (
          <EmptyState
            message={`No ${title.toLowerCase()} found for this airport.`}
          />
        )}

        {!loading && !error && flights.length > 0 && (
          <FlightList title={title} flights={flights} />
        )}
      </div>
    </section>
  );

  return (
    <div className="min-h-screen w-full py-6 bg-gray-50">
      {/* App Header */}
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-blue-700 flex items-center justify-center gap-3">
          <Plane className="text-blue-600" />
          Flight Tracker
        </h1>
        <p className="text-gray-600 mt-2 text-lg">
          Real-time flight updates from major Indian airports 🚀
        </p>
      </div>

      {/* Airport Selector */}
      <div className="flex justify-center mb-12">
        <div className="relative">
          <div className="flex items-center gap-3 bg-white rounded-xl shadow-lg px-6 py-4 border border-gray-200 hover:shadow-xl transition-shadow duration-300">
            <label className="text-base font-medium text-gray-700 flex items-center gap-2">
              <MapPin size={18} className="text-blue-600" />
              Select Airport:
            </label>

            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg min-w-[180px] justify-between"
              >
                <span className="font-medium">
                  {selectedAirportData?.name} ({selectedAirport})
                </span>
                <ChevronDown
                  className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}
                  size={16}
                />
              </button>

              {/* Simple Dropdown */}
              {isDropdownOpen && (
                <>
                  {/* Backdrop */}
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setIsDropdownOpen(false)}
                  />

                  {/* Dropdown Menu */}
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden z-20">
                    {airports.map((airport) => (
                      <button
                        key={airport.code}
                        onClick={() => {
                          setSelectedAirport(airport.code);
                          setIsDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors duration-150 flex items-center justify-between ${
                          selectedAirport === airport.code ? 'bg-blue-100 text-blue-700' : 'text-gray-700'
                        }`}
                      >
                        <span>{airport.name} ({airport.code})</span>
                        {selectedAirport === airport.code && (
                          <div className="w-2 h-2 bg-blue-600 rounded-full" />
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Full Width Container for Flight Sections */}
      <div className="w-full max-w-none">
        {/* Arrivals Section */}
        <SectionCard
          title="Arrivals at"
          icon={<FaPlaneArrival className="text-green-600 text-xl" />}
          color="green"
          flights={arrivals}
        />

        {/* Departures Section */}
        <SectionCard
          title="Departures from"
          icon={<FaPlaneDeparture className="text-orange-600 text-xl" />}
          color="orange"
          flights={departures}
        />
      </div>
    </div>
  );
}