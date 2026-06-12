// import React, { useRef, useEffect } from 'react';
// import * as faceapi from 'face-api.js';
// import "./FacialExpression.css"

// const FaceExpressionDetector = () => {
//   const videoRef = useRef(null);

//   // Load Models
//   const loadModels = async () => {
//     const MODEL_URL = '/models';

//     await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
//     await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
//   };

//   // Start Webcam
//   const startVideo = () => {
//     navigator.mediaDevices
//       .getUserMedia({ video: {} })
//       .then((stream) => {
//         videoRef.current.srcObject = stream;
//       })
//       .catch((err) => console.error('Webcam error:', err));
//   };

//   // Detect Expression on Button Click
//   const detectExpression = async () => {
//     const detections = await faceapi
//       .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
//       .withFaceExpressions();

//     if (detections[0]) {
//         const expressions = detections.expressions;
//         const maxExpression = Object.keys(expressions).reduce((a, b) =>
//           expressions[a] > expressions[b] ? a : b
//         );
//         console.log(maxExpression);
//         console.log(`Face ${i + 1}: ${maxExpression} (${expressions[maxExpression].toFixed(2)})`);
      
//     } else {
//       console.log('No face detected');
//     }
//   };

//   useEffect(() => {
//     loadModels().then(startVideo);
//   }, []);

//   return (
//     <div  className='mood-element'>
//       <video ref={videoRef}
//         className='user-video-feed'
//         autoPlay muted />
//       <br />
//       <button onClick={detectExpression}>Detect Expression</button>
//     </div>
//   );
// };

// export default FaceExpressionDetector;


import { useEffect, useRef, useState } from "react";
import axios from "axios";
import * as faceapi from "face-api.js";
import "./FacialExpression.css";

const FaceExpressionDetector = ({ setMood, setSongs, setStatus, setError, setIsLoadingSongs }) => {
  const videoRef = useRef(null);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [isDetecting, setIsDetecting] = useState(false);

  const loadModels = async () => {
    const MODEL_URL = "/models";

    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
    ]);
  };

  const startVideo = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setStatus("Camera is ready — tap Detect Mood to begin.");
      setError("");
    } catch (err) {
      console.error("Camera error:", err);
      setStatus("Camera access was blocked. Please allow webcam permission.");
      setError("Camera access denied. Enable your camera to continue.");
    }
  };

  const detectExpression = async () => {
    if (isDetecting || isModelLoading) return;

    try {
      setIsDetecting(true);
      setIsLoadingSongs(true);
      setStatus("Scanning your expression...");
      setError("");

      const detection = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceExpressions();

      if (!detection) {
        setStatus("No face detected yet. Please sit facing the camera.");
        setError("No face detected. Move closer to the camera.");
        setSongs([]);
        return;
      }

      const expressions = detection.expressions;
      const mood = Object.keys(expressions).reduce((a, b) =>
        expressions[a] > expressions[b] ? a : b
      );

      setMood(mood);
      setStatus(`Detected a ${mood} mood. Pulling matching songs...`);

      const response = await axios.get(`http://localhost:3000/songs?mood=${encodeURIComponent(mood)}`);
      const songs = response.data.songs || [];
      setSongs(songs);

      if (!songs.length) {
        setError("No matching songs are available yet. Try another mood or add more tracks.");
      }
    } catch (err) {
      console.error("Mood detection failed:", err);
      setStatus("Detection failed. Please try again.");
      setError("Mood detection could not finish. Please try again.");
      setSongs([]);
    } finally {
      setIsDetecting(false);
      setIsLoadingSongs(false);
    }
  };

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        setStatus("Loading camera and mood model...");
        setIsModelLoading(true);
        await loadModels();
        if (!active) return;
        await startVideo();
        if (active) {
          setIsModelLoading(false);
        }
      } catch (err) {
        console.error("Setup failed:", err);
        if (active) {
          setIsModelLoading(false);
          setStatus("The camera setup could not be completed.");
          setError("Could not load the mood detector. Please refresh the page and try again.");
        }
      }
    };

    initialize();

    return () => {
      active = false;
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      }
    };
  }, [setStatus, setError]);

  return (
    <div className="camera-card">
      <video ref={videoRef} autoPlay muted playsInline className="camera" />

      <button className="detect-btn" onClick={detectExpression} disabled={isModelLoading || isDetecting}>
        {isModelLoading ? "Loading..." : isDetecting ? "Detecting..." : "Detect Mood"}
      </button>
    </div>
  );
};

export default FaceExpressionDetector;
