"use client";

import { useState, useEffect, useCallback } from "react";

export default function Home() {
  const [location, setLocation] = useState(null);
  const [places, setPlaces] = useState([]);
  const [command, setCommand] = useState("");

  // Get GPS location
  const getLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition((pos) => {
      setLocation({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      });
    });
  };

  // Fetch places (cafes, hospitals, etc.)
  const fetchPlaces = async (type) => {
  if (!location) {
    alert("Location not found");
    return;
  }

  try {
    const res = await fetch(`/api/places?lat=${location.lat}&lng=${location.lng}&type=${type}`);
    const data = await res.json();
    setPlaces(data.results || []);
  } catch (err) {
    console.error("API ERROR", err);
  }
};
  // Process voice or text commands
  const processCommand = (text) => {
    text = text.toLowerCase();

    if (text.includes("cafe") || text.includes("cafes near me")) {
      fetchPlaces("cafe");
    } 
    else if (text.includes("hospital")) {
      fetchPlaces("hospital");
    } 
    else if (text.includes("police")) {
      fetchPlaces("police");
    }
    else if (text.includes("college")) {
      fetchPlaces("university");
    }
    else if (text.includes("go to")) {
      let place = text.replace("go to", "").trim();
      window.open(`https://www.google.com/maps/search/${place}`, "_blank");
    }
    else {
      alert("Command not recognized");
    }
  };

  // Voice recognition
  const startVoiceRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Speech not supported");

    const recog = new SpeechRecognition();
    recog.lang = "en-US";
    recog.start();

    recog.onresult = (e) => {
      const spoken = e.results[0][0].transcript;
      setCommand(spoken);
      processCommand(spoken);
    };
  };

  useEffect(() => {
    getLocation();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h1>Voice Navigation System</h1>

      <button onClick={getLocation}>Get My Location</button>
      <button onClick={startVoiceRecognition} style={{ marginLeft: 10 }}>
        🎤 Speak
      </button>

      <div style={{ marginTop: 20 }}>
        <input
          type="text"
          placeholder="Type a command... (ex: cafes near me)"
          value={command}
          onChange={(e) => setCommand(e.target.value)}
        />
        <button onClick={() => processCommand(command)}>Submit</button>
      </div>

      <h2 style={{ marginTop: 20 }}>Nearby Places</h2>
      {places.length === 0 ? <p>No places found</p> : null}

      <ul>
        {places.map((p, i) => (
          <li key={i}>{p.name} — {p.vicinity}</li>
        ))}
      </ul>
    </div>
  );
}