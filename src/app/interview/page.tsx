"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";

type Status = "idle" | "uploading" | "ready" | "connecting" | "connected" | "speaking" | "assessing" | "ended" | "error";

export default function InterviewPage() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string[]>([]);
  const [cvAnalysis, setCvAnalysis] = useState<string | null>(null);
  const [cvText, setCvText] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [assessment, setAssessment] = useState<string | null>(null);

  const peerConnection = useRef<RTCPeerConnection | null>(null);
  const dataChannel = useRef<RTCDataChannel | null>(null);
  const audioElement = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (peerConnection.current) {
        peerConnection.current.close();
      }
    };
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a PDF file");
      return;
    }

    setStatus("uploading");
    setError(null);
    setFileName(file.name);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/parse-cv", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to parse CV");
      }

      const data = await response.json();
      setCvText(data.cvText);
      setCvAnalysis(data.analysis);
      setStatus("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload CV");
      setStatus("idle");
      setFileName(null);
    }
  };

  const startInterview = useCallback(async () => {
    setStatus("connecting");
    setError(null);
    setTranscript([]);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const tokenResponse = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cvText, cvAnalysis }),
      });

      if (!tokenResponse.ok) {
        throw new Error("Failed to get session token");
      }

      const sessionData = await tokenResponse.json();
      const ephemeralKey = sessionData.client_secret?.value;

      if (!ephemeralKey) {
        throw new Error("No ephemeral key in response");
      }

      const pc = new RTCPeerConnection();
      peerConnection.current = pc;

      const audio = document.createElement("audio");
      audio.autoplay = true;
      audioElement.current = audio;

      pc.ontrack = (event) => {
        audio.srcObject = event.streams[0];
      };

      stream.getTracks().forEach((track) => {
        pc.addTrack(track, stream);
      });

      const dc = pc.createDataChannel("oai-events");
      dataChannel.current = dc;

      dc.onopen = () => {
        setStatus("connected");
        addTranscript("Connected to Nova, your Space42 AI Interviewer. The interview will begin shortly...");
      };

      dc.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          handleRealtimeEvent(data);
        } catch (e) {
          console.error("Failed to parse event:", e);
        }
      };

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const sdpResponse = await fetch(
        "https://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview-2024-12-17",
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${ephemeralKey}`,
            "Content-Type": "application/sdp",
          },
          body: offer.sdp,
        }
      );

      if (!sdpResponse.ok) {
        throw new Error("Failed to connect to OpenAI Realtime API");
      }

      const answerSdp = await sdpResponse.text();
      await pc.setRemoteDescription({ type: "answer", sdp: answerSdp });

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "disconnected" || pc.connectionState === "failed") {
          setStatus("error");
          setError("Connection lost");
        }
      };
    } catch (err) {
      console.error("Interview start error:", err);
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to start interview");
    }
  }, [cvText, cvAnalysis]);

  const handleRealtimeEvent = (event: { type: string; [key: string]: unknown }) => {
    switch (event.type) {
      case "response.audio_transcript.delta":
        if (typeof event.delta === "string") {
          setTranscript((prev) => {
            const last = prev[prev.length - 1];
            if (last && last.startsWith("Nova:") && !last.endsWith("...")) {
              return [...prev.slice(0, -1), last + event.delta];
            }
            return [...prev, "Nova: " + event.delta];
          });
        }
        break;
      case "response.audio_transcript.done":
        setStatus("connected");
        break;
      case "input_audio_buffer.speech_started":
        setStatus("speaking");
        break;
      case "input_audio_buffer.speech_stopped":
        setStatus("connected");
        break;
      case "conversation.item.input_audio_transcription.completed":
        if (typeof event.transcript === "string" && event.transcript.trim()) {
          addTranscript("You: " + event.transcript);
        }
        break;
    }
  };

  const addTranscript = (text: string) => {
    setTranscript((prev) => [...prev, text]);
  };

  const endInterview = useCallback(async () => {
    if (peerConnection.current) {
      peerConnection.current.close();
      peerConnection.current = null;
    }
    if (audioElement.current) {
      audioElement.current.srcObject = null;
    }

    setStatus("assessing");

    // Generate assessment
    try {
      const response = await fetch("/api/assess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript, cvAnalysis }),
      });

      if (response.ok) {
        const data = await response.json();
        setAssessment(data.assessment);
      }
    } catch (err) {
      console.error("Assessment failed:", err);
    }

    setStatus("ended");
  }, [transcript, cvAnalysis]);

  const resetAll = () => {
    setCvText(null);
    setCvAnalysis(null);
    setFileName(null);
    setTranscript([]);
    setAssessment(null);
    setStatus("idle");
    setError(null);
  };

  const getStatusText = () => {
    switch (status) {
      case "idle": return "Upload your CV to begin";
      case "uploading": return "Analyzing CV...";
      case "ready": return "Ready to start interview";
      case "connecting": return "Connecting...";
      case "connected": return "Listening...";
      case "speaking": return "You are speaking...";
      case "assessing": return "Generating assessment...";
      case "ended": return "Interview completed";
      case "error": return "Error";
      default: return "";
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case "ready": return "bg-green-500";
      case "connected": return "bg-green-500";
      case "speaking": return "bg-blue-500";
      case "uploading":
      case "connecting":
      case "assessing": return "bg-yellow-500";
      case "ended": return "bg-gray-500";
      case "error": return "bg-red-500";
      default: return "bg-gray-400";
    }
  };

  const startNewInterview = () => {
    setTranscript([]);
    setAssessment(null);
    setStatus("ready");
  };

  return (
    <div className="min-h-screen bg-space-900">
      <header className="border-b border-space-700">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <span className="text-2xl font-bold text-white">NOVA</span>
            <span className="text-xs text-space-400 border-l border-space-600 pl-3">AI Interviewer</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${getStatusColor()}`} />
            <span className="text-sm text-space-300">{getStatusText()}</span>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12">
        {/* Step 1: Upload CV */}
        {status === "idle" && (
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-4 text-white">Upload Your CV</h1>
            <p className="text-space-300 mb-8">
              Upload your CV so Nova can review it and ask relevant questions
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={handleFileUpload}
              className="hidden"
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-space-500 rounded-lg p-12 hover:border-accent transition-colors cursor-pointer block w-full max-w-md mx-auto"
            >
              <div className="text-space-300">
                <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="font-medium text-white">Click to upload PDF</p>
                <p className="text-sm mt-1">or drag and drop</p>
              </div>
            </button>
          </div>
        )}

        {/* Uploading state */}
        {status === "uploading" && (
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-4 text-white">Analyzing Your CV</h1>
            <p className="text-space-300 mb-8">{fileName}</p>
            <div className="animate-pulse">
              <div className="w-16 h-16 bg-space-700 rounded-full mx-auto mb-4" />
              <p className="text-space-400">Reading and understanding your experience...</p>
            </div>
          </div>
        )}

        {/* Step 2: CV Analyzed - Ready to start */}
        {status === "ready" && cvAnalysis && (
          <div>
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-4 text-white">CV Reviewed</h1>
              <p className="text-space-300">Nova has analyzed your CV and is ready to interview you</p>
            </div>

            <div className="bg-space-800 rounded-lg p-6 mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-white">CV Analysis</h2>
                <span className="text-sm text-space-400">{fileName}</span>
              </div>
              <div className="prose prose-invert prose-sm max-w-none prose-p:text-space-200 prose-li:text-space-200 prose-strong:text-white">
                <ReactMarkdown>{cvAnalysis}</ReactMarkdown>
              </div>
            </div>

            <div className="flex gap-4 justify-center">
              <button
                onClick={resetAll}
                className="px-6 py-3 border border-space-500 text-white rounded-lg hover:bg-space-800 transition-colors"
              >
                Upload Different CV
              </button>
              <button
                onClick={startInterview}
                className="bg-accent text-space-900 px-8 py-3 rounded-lg font-semibold hover:bg-emerald-400 transition-colors"
              >
                Start Interview
              </button>
            </div>
          </div>
        )}

        {/* Error display */}
        {error && (
          <div className="mb-8 p-4 bg-red-900/50 border border-red-500 rounded-lg text-red-200 text-center">
            {error}
            {status === "error" && (
              <button onClick={resetAll} className="block mx-auto mt-2 underline">
                Start over
              </button>
            )}
          </div>
        )}

        {/* Interview in progress */}
        {(status === "connecting" || status === "connected" || status === "speaking") && (
          <>
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-4 text-white">Interview in Progress</h1>
              <p className="text-space-300">Speak naturally - Nova will listen and respond</p>
            </div>

            <div className="text-center mb-8">
              {status === "connecting" ? (
                <button disabled className="bg-space-600 text-space-300 px-8 py-4 rounded-lg text-lg font-semibold cursor-not-allowed">
                  Connecting...
                </button>
              ) : (
                <button
                  onClick={endInterview}
                  className="bg-red-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-red-700 transition-colors"
                >
                  End Interview
                </button>
              )}
            </div>

            {/* Visual indicator */}
            {(status === "connected" || status === "speaking") && (
              <div className="flex justify-center mb-8">
                <div className="relative">
                  <div className={`w-24 h-24 rounded-full flex items-center justify-center ${status === "speaking" ? "bg-accent/20" : "bg-space-700"}`}>
                    <div className={`w-16 h-16 rounded-full ${status === "speaking" ? "bg-accent" : "bg-space-500"} flex items-center justify-center`}>
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                      </svg>
                    </div>
                  </div>
                  {status === "speaking" && (
                    <>
                      <div className="absolute inset-0 rounded-full border-4 border-accent pulse-ring" />
                      <div className="absolute inset-0 rounded-full border-4 border-accent/50 pulse-ring" style={{ animationDelay: "0.5s" }} />
                    </>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* Generating assessment */}
        {status === "assessing" && (
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-4 text-white">Generating Assessment</h1>
            <p className="text-space-300 mb-8">Analyzing interview responses...</p>
            <div className="animate-pulse">
              <div className="w-16 h-16 bg-space-700 rounded-full mx-auto mb-4" />
              <p className="text-space-400">Please wait...</p>
            </div>
          </div>
        )}

        {/* Interview ended */}
        {status === "ended" && (
          <div>
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-4 text-white">Interview Complete</h1>
              <p className="text-space-300">Here is your assessment report</p>
            </div>

            {/* Assessment Report */}
            {assessment && (
              <div className="bg-space-800 rounded-lg p-6 mb-8">
                <h2 className="font-semibold text-lg mb-4 text-white">Space42 Assessment Report</h2>
                <div className="prose prose-invert prose-sm max-w-none
                  prose-headings:text-accent prose-headings:font-semibold prose-headings:mt-4 prose-headings:mb-2
                  prose-p:text-space-200 prose-p:my-2
                  prose-li:text-space-200 prose-li:my-1
                  prose-strong:text-white
                  prose-hr:border-space-600 prose-hr:my-4">
                  <ReactMarkdown>{assessment}</ReactMarkdown>
                </div>
              </div>
            )}

            <div className="flex gap-4 justify-center mb-8">
              <button
                onClick={startNewInterview}
                className="px-6 py-3 border border-space-500 text-white rounded-lg hover:bg-space-800 transition-colors"
              >
                Interview Again
              </button>
              <button
                onClick={resetAll}
                className="bg-accent text-space-900 px-8 py-3 rounded-lg font-semibold hover:bg-emerald-400 transition-colors"
              >
                Upload New CV
              </button>
            </div>
          </div>
        )}

        {/* Transcript */}
        {transcript.length > 0 && (
          <div className="border border-space-700 bg-space-800 rounded-lg p-6 max-h-96 overflow-y-auto">
            <h2 className="text-sm font-semibold text-space-400 mb-4 uppercase tracking-wide">Transcript</h2>
            <div className="space-y-3">
              {transcript.map((line, i) => (
                <p key={i} className={`${
                  line.startsWith("You:") ? "text-accent" :
                  line.startsWith("Nova:") ? "text-space-100" :
                  "text-space-400 text-sm italic"
                }`}>
                  {line}
                </p>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
