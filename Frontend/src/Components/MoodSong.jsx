import { useEffect, useRef, useState } from "react";
import "./MoodSong.css";

const MoodSongs = ({ songs = [], mood, isLoadingSongs, error }) => {
  const [activeSongId, setActiveSongId] = useState(null);
  const audioRef = useRef(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, []);

  const handlePlayPause = async (song, index) => {
    const currentId = song._id || index;

    if (activeSongId === currentId && audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      setActiveSongId(null);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }

    if (!song.audio) return;

    try {
      audioRef.current.src = song.audio;
      await audioRef.current.play();
      setActiveSongId(currentId);
    } catch (err) {
      console.error("Audio playback failed:", err);
      setActiveSongId(null);
    }
  };

  return (
    <div className="mood-songs">
      <div className="mood-songs-header">
        <h2>Recommended Songs</h2>
        <p>Enjoy a smooth handpicked list shaped by your detected mood.</p>
      </div>

      <audio ref={audioRef} preload="metadata" />

      {isLoadingSongs ? (
        <p className="status-text">Searching for your perfect match…</p>
      ) : !songs.length ? (
        <p className="status-text">{mood ? `No songs found for ${mood}.` : "Detect a mood to see recommended songs."}</p>
      ) : (
        songs.map((song, index) => {
          const currentId = song._id || index;
          const isActive = activeSongId === currentId;
          const songTitle = song.title || "Untitled Song";
          const songArtist = song.artist || "Unknown Artist";

          return (
            <div className="song" key={currentId}>
              <div className="title">
                <h3>{songTitle}</h3>
                <p>by {songArtist}</p>
              </div>
              <div className="play-pause-button">
                <button onClick={() => handlePlayPause(song, index)} aria-label={isActive ? "Pause song" : "Play song"}>
                  {isActive ? "❚❚" : "▶"}
                </button>
              </div>
            </div>
          );
        })
      )}

      {error && !isLoadingSongs && !songs.length ? <p className="status-text error">{error}</p> : null}
    </div>
  );
};

export default MoodSongs;
