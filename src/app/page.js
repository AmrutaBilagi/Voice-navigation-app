"use client";

import React, { useEffect, useState } from "react";
import { Map } from "@maptiler/sdk";
import "@maptiler/sdk/dist/maptiler-sdk.css";

export default function VoiceNavigation() {
  const [recognizedText, setRecognizedText] = useState("");
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const map = new Map({
      container: "map", // HTML element ID
      style:
        "https://api.maptiler.com/maps/streets/style.json?key=5AnQ5OEZq50EJCXgjjeJ",
      center: [77.5946, 12.9716], // Bangalore center
      zoom: 4,
    });
  }, []);

  const saveToHistory = (location) => {
    const time = new Date().toLocaleString();
    setHistory((prev) => [...prev, { location, time }]);
  };

  const startRecognition = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Your browser does not support voice recognition.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = false;

    recognition.start();

    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      setRecognizedText(text);

      let location = text
        .replace(/navigate to|go to|show me|search|take me to/i, "")
        .trim();

      if (location.length < 2) {
        setMessage("Please say a valid place name.");
        return;
      }

      setMessage(`Navigating to: ${location}`);
      saveToHistory(location);

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          const url =
            "https://www.google.com/maps/dir/?api=1&origin=" +
            latitude +
            "," +
            longitude +
            "&destination=" +
            encodeURIComponent(location) +
            "&travelmode=driving";

          window.open(url, "_blank");
        },
        () => {
          const url =
            "https://www.google.com/maps/search/?api=1&query=" +
            encodeURIComponent(location);
          window.open(url, "_blank");
        }
      );
    };

    recognition.onerror = () => {
      setMessage("I couldn't hear you. Please try again.");
    };
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>🎤 Voice Search Navigation</h2>

      <button
        onClick={startRecognition}
        style={{
          padding: "12px 20px",
          fontSize: "18px",
          background: "black",
          color: "white",
          borderRadius: "8px",
          cursor: "pointer",
          marginBottom: "20px",
        }}
      >
        Start Voice Recognition
      </button>

      <div>
        <b>Recognized:</b> {recognizedText}
      </div>
      <div style={{ color: "green" }}>{message}</div>

      <h3>🗺️ Map</h3>
      <div
        id="map"
        style={{
          width: "100%",
          height: "400px",
          marginBottom: "20px",
          borderRadius: "10px",
          overflow: "hidden",
        }}
      ></div>

      <h3>🕒 Previous Searches</h3>
      <ul>
        {history.map((item, i) => (
          <li key={i}>
            {item.location} (searched at: {item.time})
          </li>
        ))}
      </ul>
    </div>
  );
}