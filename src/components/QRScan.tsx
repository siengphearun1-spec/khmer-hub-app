import React, { useState } from 'react';
import { motion } from 'motion/react';
import { QrCode, Scan, Download, Share2, Sparkles, RefreshCcw, Camera } from 'lucide-react';

export const QRScan: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const [text, setText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [qrUrl, setQrUrl] = useState<string | null>(null);

  const generate = () => {
    if (!text) return;
    setIsGenerating(true);
    // Use a public QR API for real functionality
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(text)}`;
    setQrUrl(url);
    setTimeout(() => setIsGenerating(false), 800);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-10 animate-in fade-in slide-in-from-bottom-6 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Generator */}
        <div className={`p-8 rounded-[3rem] border shadow-xl ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-2xl font-bold font-moul">QR Smart Scan</h3>
              <p className="text-xs text-slate-400 font-sans">Generate professional QR codes instantly.</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-500 ml-2">Content (URL, Text, Phone...)</label>
              <textarea 
                placeholder="សូមបញ្ជាក់អត្ថបទ ឬ URL ដែលអ្នកចង់ដាក់ក្នុង QR..."
                className="w-full h-32 bg-slate-50 dark:bg-slate-800 border-none rounded-[2rem] p-6 text-base font-sans outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all resize-none shadow-inner"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>

            <button 
              onClick={generate}
              disabled={isGenerating || !text}
              className="w-full py-5 bg-indigo-600 text-white rounded-[2rem] font-bold text-lg flex items-center justify-center gap-3 shadow-xl shadow-indigo-500/20 active:scale-95 transition-all disabled:opacity-50"
            >
              {isGenerating ? <RefreshCcw className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6" />}
              បង្កេីត QR Code
            </button>
          </div>
        </div>

        {/* Result */}
        <div className={`p-8 rounded-[3rem] border-2 border-dashed flex flex-col items-center justify-center min-h-[400px] ${
          isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          {qrUrl ? (
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center space-y-8"
            >
              <div className="p-6 bg-white rounded-[3rem] shadow-2xl inline-block border-8 border-white">
                <img src={qrUrl} alt="QR Code" className="w-[200px] h-[200px]" />
              </div>
              
              <div className="flex gap-4">
                <button className="flex-1 py-4 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all">
                  <Download className="w-5 h-5" />
                  ទាញយក
                </button>
                <button className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100 hover:bg-indigo-100 active:scale-95 transition-all">
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="text-center space-y-4 text-slate-300 dark:text-slate-700">
              <Scan className="w-20 h-20 opacity-20 mx-auto" />
              <p className="font-bold italic">រង់ចាំការបង្កើត QR...</p>
            </div>
          )}
        </div>
      </div>

      {/* Camera placeholder */}
      <div className={`p-8 rounded-[3rem] border flex items-center justify-between ${isDarkMode ? 'bg-indigo-900/20 border-indigo-500/20' : 'bg-indigo-50 border-indigo-100'}`}>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm">
            <Camera className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold">Scan via Camera</h4>
            <p className="text-xs text-slate-500 font-sans">Open camera to scan QR codes on the go.</p>
          </div>
        </div>
        <button className="px-6 py-3 bg-indigo-600 text-white rounded-full font-bold text-sm shadow-lg hover:bg-indigo-700 transition-all">
          Open Camera
        </button>
      </div>
    </div>
  );
};
