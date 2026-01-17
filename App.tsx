
import React, { useState, useCallback } from 'react';
import { FileData, Summary, AppTab } from './types';
import { gemini } from './services/geminiService';
import Layout from './components/Layout';
import FileUpload from './components/FileUpload';
import SummaryPanel from './components/SummaryPanel';
import ChatBox from './components/ChatBox';
import LiveVoiceControl from './components/LiveVoiceControl';

const App: React.FC = () => {
  const [fileData, setFileData] = useState<FileData | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.SUMMARY);
  const [loading, setLoading] = useState(false);

  const handleFileProcessed = useCallback(async (data: FileData) => {
    setFileData(data);
    setLoading(true);
    try {
      const genSummary = await gemini.generateSummary(data.content);
      setSummary(genSummary);
      setActiveTab(AppTab.SUMMARY);
    } catch (err) {
      console.error(err);
      alert("Document analysis failed. The model might be busy or the file too complex.");
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = () => {
    setFileData(null);
    setSummary(null);
    setActiveTab(AppTab.SUMMARY);
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} hasFile={!!fileData}>
      {!fileData ? (
        <div className="py-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
              Unlock Your Documents
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              Extract insights, ask questions, and have real-time voice conversations with your files using world-class Gemini AI.
            </p>
          </div>
          <FileUpload onFileProcessed={handleFileProcessed} />
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-slate-900">{fileData.name}</h3>
                <p className="text-xs text-slate-500">{(fileData.size / 1024).toFixed(1)} KB • {fileData.type || 'Text Document'}</p>
              </div>
            </div>
            <button 
              onClick={reset}
              className="text-sm text-slate-400 hover:text-red-500 transition-colors flex items-center gap-1"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Remove
            </button>
          </div>

          <div className="min-h-[500px]">
            {activeTab === AppTab.SUMMARY && summary && (
              <SummaryPanel summary={summary} />
            )}
            {activeTab === AppTab.CHAT && (
              <ChatBox fileData={fileData} />
            )}
            {activeTab === AppTab.LIVE && (
              <LiveVoiceControl context={fileData.content} />
            )}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
