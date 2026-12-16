
import React, { useEffect, useRef, useState } from "react";
import "./App.css";

function App() {
  const [meetingId, setMeetingId] = useState("");
  const [currentMeeting, setCurrentMeeting] = useState("");
  const [inMeeting, setInMeeting] = useState(false);

  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [error, setError] = useState("");

  const videoRef = useRef(null);
  const cameraStream = useRef(null);
  const screenStream = useRef(null);

  // Start camera and microphone
  const startMeeting = async (id) => {
    if (!id.trim()) {
      setError("Please enter a meeting ID");
      return;
    }

    setError("");
    setCurrentMeeting(id);
    setInMeeting(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });

      cameraStream.current = stream;
      setMicOn(true);
      setCameraOn(true);
    } catch (err) {
      setError("Camera or microphone permission denied.");
    }
  };

  // Display camera video
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject =
        screenStream.current || cameraStream.current;
    }
  });

  // Microphone ON/OFF
  const toggleMic = () => {
    const stream = cameraStream.current;

    if (stream) {
      stream.getAudioTracks().forEach(track => {
        track.enabled = !micOn;
      });
    }

    setMicOn(!micOn);
  };

  // Camera ON/OFF
  const toggleCamera = () => {
    const stream = cameraStream.current;

    if (stream) {
      stream.getVideoTracks().forEach(track => {
        track.enabled = !cameraOn;
      });
    }

    setCameraOn(!cameraOn);
  };

  // Screen sharing
  const shareScreen = async () => {
    try {
      if (!screenSharing) {
        const stream =
          await navigator.mediaDevices.getDisplayMedia({
            video: true
          });

        screenStream.current = stream;
        setScreenSharing(true);

        stream.getVideoTracks()[0].onended = () => {
          screenStream.current = null;
          setScreenSharing(false);

          if (videoRef.current) {
            videoRef.current.srcObject = cameraStream.current;
          }
        };
      } else {
        screenStream.current
          ?.getTracks()
          .forEach(track => track.stop());

        screenStream.current = null;
        setScreenSharing(false);
      }
    } catch (err) {
      setError("Unable to share screen.");
    }
  };

  // Leave meeting
  const leaveMeeting = () => {
    cameraStream.current?.getTracks().forEach(track => track.stop());
    screenStream.current?.getTracks().forEach(track => track.stop());

    cameraStream.current = null;
    screenStream.current = null;

    setInMeeting(false);
    setScreenSharing(false);
    setMicOn(true);
    setCameraOn(true);
    setCurrentMeeting("");
    setError("");
  };

  return (
    <div className="app">

      {!inMeeting ? (
        <div className="home">
          <h1>Welcome to My React Application</h1>
          <p>I am learning React and GitHub.</p>
          <button
            className="create-btn"
            onClick={() =>
              startMeeting(
                "MEET-" + Math.floor(100000 + Math.random() * 900000)
              )
            }
          >
            Create Meeting
          </button>

          <div className="join-box">
            <input
              type="text"
              placeholder="Enter Meeting ID"
              value={meetingId}
              onChange={(e) => setMeetingId(e.target.value)}
            />

            <button
              onClick={() => startMeeting(meetingId)}
            >
              Join Meeting
            </button>
          </div>

          {error && <p className="error">{error}</p>}
        </div>
      ) : (
        <div className="meeting">

          <header>
            <h2>Zoom Clone</h2>
            <span>Meeting ID: {currentMeeting}</span>
          </header>

          <div className="video-area">
            {cameraOn || screenSharing ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
              />
            ) : (
              <div className="camera-off">
                <h2>Camera is OFF</h2>
                <p>Your video is hidden.</p>
              </div>
            )}

            {screenSharing && (
              <span className="sharing-label">
                You are sharing your screen
              </span>
            )}
          </div>

          {error && <p className="error">{error}</p>}

          <div className="controls">

            <button onClick={toggleMic}>
              {micOn ? "🎤 Mute" : "🔇 Unmute"}
            </button>

            <button onClick={toggleCamera}>
              {cameraOn ? "📷 Stop Video" : "📷 Start Video"}
            </button>

            <button onClick={shareScreen}>
              {screenSharing ? "Stop Sharing" : "Share Screen"}
            </button>

            <button
              className="leave-btn"
              onClick={leaveMeeting}
            >
              Leave Meeting
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

export default App;

