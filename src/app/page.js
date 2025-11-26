"use client";

import { useEffect, useState, useRef } from "react";
import { Map } from "@maptiler/sdk";
import "@maptiler/sdk/dist/maptiler-sdk.css";

export default function Page() {
  const [transcript, setTranscript] = useState("");
  const [history, setHistory] = useState([]);
  const mapRef = useRef(null);

  // Initialize Map
  useEffect(() => {
    mapRef.current = new Map({
      container: "map",
      style: `https://api.maptiler.com/maps/streets/style.json?key=${process.env.NEXT_PUBLIC_MAPTILER_KEY}`,
      center: [77.5946, 12.9716], // Default coordinates
      zoom: 12
    });

    return () => mapRef.current?.remove();
  }, []);

  // Voice Recognition
  useEffect(() => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Your browser does not support Speech Recognition.");
      return;
    }

    const recognition = new window.webkitSpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = async (event) => {
      const lastResult = event.results[event.results.length - 1][0].transcript;
      setTranscript(lastResult);

      try {
        // 1️⃣ Save search to backend
        await fetch("http://localhost:5000/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: lastResult })
        });

        // 2️⃣ Fetch updated history
        const res = await fetch("http://localhost:5000/history");
        const data = await res.json();
        setHistory(data);

        // 3️⃣ Geocode the spoken place to get coordinates
        const geoRes = await fetch(
          `https://api.maptiler.com/geocoding/${encodeURIComponent(lastResult)}.json?key=${process.env.NEXT_PUBLIC_MAPTILER_KEY}`
        );
        const geoData = await geoRes.json();

        if (geoData.features && geoData.features.length > 0) {
          const [lng, lat] = geoData.features[0].geometry.coordinates;
          mapRef.current.setCenter([lng, lat]);
          mapRef.current.setZoom(14); // Zoom in on searched location
        } else {
          console.log("Place not found:", lastResult);
        }

      } catch (err) {
        console.error("Error handling search or geocoding:", err);
      }
    };

    recognition.start();
    return () => recognition.stop();
  }, []);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Voice Navigation Search</h1>

      <p className="mb-2">
        Latest Voice Input: <strong>{transcript}</strong>
      </p>

      <h2 className="text-xl font-semibold mt-4">Search History</h2>
      <ul>
        {history.map((item) => (
          <li key={item._id}>
            {item.query} ({new Date(item.createdAt).toLocaleTimeString()})
          </li>
        ))}
      </ul>

      <div
        id="map"
        style={{
          width: "100%",
          height: "500px",
          marginTop: "20px",
          border: "1px solid #ccc",
        }}
      ></div>
    </div>
  );
}
