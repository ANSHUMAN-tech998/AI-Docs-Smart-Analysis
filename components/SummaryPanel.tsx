
import React, { useState } from 'react';
import { Summary } from '../types';
import { gemini } from '../services/geminiService';
import { decodeBase64, decodeAudioData } from '../utils/audioUtils';

interface SummaryPanelProps {
  summary: Summary;
}

const SummaryPanel: React.FC<SummaryPanelProps> = ({ summary }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContext = React.useRef<AudioContext | null>(null);

  const handleSpeak = async (text: string) => {
    if (isPlaying) return;
    setIsPlaying(true);
    
    try {
      const base64Audio = await gemini.speak(text);
      if (!base64Audio) throw new Error("Audio generation failed");

      if (!audioContext.current) {
        audioContext.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }

      const audioBuffer = await decodeAudioData(
        decodeBase64(base64Audio),
        audioContext.current,
        24000,
        1
      );

      const source = audioContext.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.current.destination);
      source.onended = () => setIsPlaying(false);
      source.start();
    } catch (err) {
      console.error(err);
      setIsPlaying(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2 space-y-6">
        <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative group">
          <div className="flex justify-between items-start mb-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
              </svg>
              Overview
            </h2>
            <button 
              onClick={() => handleSpeak(summary.overview)}
              disabled={isPlaying}
              className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors disabled:opacity-50"
              title="Read aloud"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${isPlaying ? 'animate-pulse' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              </svg>
            </button>
          </div>
          <p className="text-slate-600 leading-relaxed">{summary.overview}</p>
        </section>

        <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-violet-500" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Key Takeaways
          </h2>
          <ul className="space-y-3">
            {summary.keyPoints.map((point, idx) => (
              <li key={idx} className="flex items-start gap-3 text-slate-600">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-400 flex-shrink-0"></span>
                {point}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="space-y-6">
        <section className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-400" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
            </svg>
            Action Items
          </h2>
          <div className="space-y-4">
            {summary.actionItems.map((item, idx) => (
              <div key={idx} className="flex items-center gap-3 p-3 bg-slate-800 rounded-xl border border-slate-700">
                <input type="checkbox" className="w-5 h-5 rounded border-slate-600 bg-transparent text-indigo-500 focus:ring-indigo-500" />
                <span className="text-sm">{item}</span>
              </div>
            ))}
          </div>
        </section>
        
        <div className="p-6 bg-gradient-to-br from-indigo-50 to-violet-50 rounded-2xl border border-indigo-100">
          <h3 className="text-sm font-bold text-indigo-900 mb-2">Need more detail?</h3>
          <p className="text-xs text-indigo-700/70 mb-4">Jump over to the Chat Assistant to ask specific questions about data points or sections.</p>
          <div className="w-full h-1 bg-indigo-200 rounded-full overflow-hidden">
            <div className="w-2/3 h-full bg-indigo-500"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SummaryPanel;
