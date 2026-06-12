// import React from "react";
// import "./App.css";
// import FaceExpressionDetector from "./Components/FaceExpressionDetector";
// import MoodSong from "./Components/MoodSong";

// function App() {
//   return (
//     <div className="app-container">
//       {/* Navbar */}
//       <header className="app-header">
//         <span></span>
//         Moody Player
//       </header>

//       <main className="app-main">
//         {/* Live Mood Detection */}
//         <section className="card">
//           <h2>Live Mood Detection</h2>
//           <p>
//             Your current mood is being analyzed in real-time. Enjoy music
//             tailored to your feelings.
//           </p>
//           <FaceExpressionDetector />
//           <button className="start-btn">Start Listening</button>
//         </section>

//         {/* Recommended Tracks */}
//         <section className="card">
//           <h2>Recommended Tracks</h2>
//           {/* <MoodSong songs={songs} /> */}
//         </section>
//       </main>

//       <footer className="app-footer">
//         © {new Date().getFullYear()} Moody Player
//       </footer>
//     </div>
//   );
// }

// export default App;


import { useMemo, useState } from "react";
import FaceExpressionDetector from "./Components/FaceExpressionDetector";
import MoodSongs from "./Components/MoodSong";
import "./App.css";

const moodDescriptions = {
  happy: "You seem upbeat — a bright, energetic soundtrack fits the moment.",
  sad: "You seem reflective — a calm and gentle playlist could feel just right.",
  angry: "You seem tense — a grounding beat may help ease the energy.",
  surprised: "You seem energized — let’s try something bold and fresh.",
  fearful: "You seem cautious — a soft, steady rhythm may feel safer.",
  disgusted: "You seem unsettled — a lighter mood could help reset the vibe.",
  neutral: "You seem balanced — here is a gentle mix that matches your state.",
};

function App() {
  const [mood, setMood] = useState("");
  const [songs, setSongs] = useState([]);
  const [isLoadingSongs, setIsLoadingSongs] = useState(false);
  const [status, setStatus] = useState("Allow camera access, then detect your mood to begin.");
  const [error, setError] = useState("");

  const moodMessage = useMemo(
    () => moodDescriptions[mood?.toLowerCase()] || "Detect your mood to discover a fresh soundtrack.",
    [mood]
  );

  return (
    <div className="app">
      <header className="navbar">
        <div className="brand-mark">♪</div>
        <div>
          <h1>Moody Player</h1>
          <p>Face-based mood detection with a calm, cinematic music flow.</p>
        </div>
      </header>

      <div className="container">
        <section className="hero-card">
          <div className="hero-copy">
            <span className="pill">Live mood music</span>
            <h2>Let your face guide the soundtrack.</h2>
            <p>{status}</p>
          </div>

          <div className="hero-badge">
            <span className="hero-label">Current mood</span>
            <strong>{mood || "Waiting..."}</strong>
            <small>{mood ? moodMessage : "Camera ready when you are."}</small>
          </div>
        </section>

        <FaceExpressionDetector
          setMood={setMood}
          setSongs={setSongs}
          setStatus={setStatus}
          setError={setError}
          setIsLoadingSongs={setIsLoadingSongs}
        />

        <div className="mood-card">
          <h2>Current Mood</h2>
          <div className={`mood-badge ${mood ? "active" : ""}`}>{mood || "Detect your mood"}</div>
          {error ? <p className="helper-text error">{error}</p> : <p className="helper-text">{mood ? moodMessage : "Your mood will appear here after detection."}</p>}
        </div>

        <MoodSongs songs={songs} mood={mood} isLoadingSongs={isLoadingSongs} error={error} />
      </div>
    </div>
  );
}

export default App;
