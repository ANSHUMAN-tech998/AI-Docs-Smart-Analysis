
import React, { useState, useEffect, useRef } from 'react';
import { gemini } from '../services/geminiService';
import { createPcmBlob, decodeBase64, decodeAudioData } from '../utils/audioUtils';
import { LiveServerMessage } from '@google/genai';

interface LiveVoiceControlProps {
  context: string;
}

const LiveVoiceControl: React.FC<LiveVoiceControlProps> = ({ context }) => {
  const [isActive, setIsActive] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcriptions, setTranscriptions] = useState<{role: string, text: string}[]>([]);

  const inputAudioContext = useRef<AudioContext | null>(null);
  const outputAudioContext = useRef<AudioContext | null>(null);
  const nextStartTime = useRef(0);
  const sessionPromise = useRef<Promise<any> | null>(null);
  const sources = useRef(new Set<AudioBufferSourceNode>());

  const startSession = async () => {
    if (isActive) return;
    
    try {
      inputAudioContext.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContext.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      sessionPromise.current = gemini.connectLive({
        onopen: () => {
          setIsActive(true);
          const source = inputAudioContext.current!.createMediaStreamSource(stream);
          const scriptProcessor = inputAudioContext.current!.createScriptProcessor(4096, 1, 1);
          
          scriptProcessor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            const pcmBlob = createPcmBlob(inputData);
            sessionPromise.current?.then((session) => {
              session.sendRealtimeInput({ media: pcmBlob });
            });
          };
          
          source.connect(scriptProcessor);
          scriptProcessor.connect(inputAudioContext.current!.destination);
        },
        onmessage: async (message: LiveServerMessage) => {
          // Handle transcriptions if enabled
          if (message.serverContent?.outputTranscription) {
             setTranscriptions(prev => [...prev, {role: 'model', text: message.serverContent!.outputTranscription!.text}]);
          }
          if (message.serverContent?.inputTranscription) {
             setTranscriptions(prev => [...prev, {role: 'user', text: message.serverContent!.inputTranscription!.text}]);
          }

          const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (base64Audio && outputAudioContext.current) {
            nextStartTime.current = Math.max(nextStartTime.current, outputAudioContext.current.currentTime);
            const buffer = await decodeAudioData(decodeBase64(base64Audio), outputAudioContext.current, 24000, 1);
            const source = outputAudioContext.current.createBufferSource();
            source.buffer = buffer;
            source.connect(outputAudioContext.current.destination);
            source.addEventListener('ended', () => sources.current.delete(source));
            source.start(nextStartTime.current);
            nextStartTime.current += buffer.duration;
            sources.current.add(source);
          }

          if (message.serverContent?.interrupted) {
            sources.current.forEach(s => s.stop());
            sources.current.clear();
            nextStartTime.current = 0;
          }
        },
        onerror: (e: any) => {
          console.error("Live Audio Error:", e);
          stopSession();
        },
        onclose: () => stopSession()
      }, context);

    } catch (err) {
      console.error("Failed to start live voice:", err);
      alert("Microphone access is required for live voice conversation.");
    }
  };

  const stopSession = () => {
    setIsActive(false);
    sessionPromise.current?.then(s => s.close());
    sessionPromise.current = null;
    inputAudioContext.current?.close();
    outputAudioContext.current?.close();
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col items-center gap-10 py-12">
      <div className="relative">
        <div className={`absolute inset-0 rounded-full animate-ping bg-indigo-400 opacity-20 ${!isActive && 'hidden'}`}></div>
        <button
          onClick={isActive ? stopSession : startSession}
          className={`relative z-10 w-32 h-32 rounded-full flex flex-col items-center justify-center transition-all duration-500 shadow-2xl ${
            isActive ? 'bg-indigo-600 scale-110 shadow-indigo-300' : 'bg-white border-4 border-slate-100 hover:border-indigo-100 text-indigo-600'
          }`}
        >
          {isActive ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          )}
        </button>
      </div>

      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          {isActive ? "System Listening..." : "Start Voice Conversation"}
        </h2>
        <p className="text-slate-500 max-w-sm">
          {isActive 
            ? "You can now talk to Gemini about your document. Just speak naturally."
            : "Engage in a hands-free real-time conversation about your file's content."}
        </p>
      </div>

      {isActive && (
        <div className="flex gap-2">
          {[0, 1, 2, 3, 4].map(i => (
            <div key={i} className={`w-1 bg-indigo-500 rounded-full h-8 animate-pulse`} style={{ animationDelay: `${i * 0.15}s` }}></div>
          ))}
        </div>
      )}

      {isActive && transcriptions.length > 0 && (
         <div className="w-full bg-slate-50 rounded-2xl p-6 border border-slate-200 max-h-48 overflow-y-auto space-y-2">
            {transcriptions.slice(-3).map((t, i) => (
              <p key={i} className={`text-sm ${t.role === 'user' ? 'text-indigo-600 font-medium' : 'text-slate-600'}`}>
                <span className="opacity-50 mr-2 uppercase text-[10px] tracking-widest">{t.role}:</span>
                {t.text}
              </p>
            ))}
         </div>
      )}
    </div>
  );
};

export default LiveVoiceControl;
