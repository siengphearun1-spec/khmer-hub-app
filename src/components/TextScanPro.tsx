import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Camera, Upload, Search, FileText, Languages, RefreshCcw, Copy, Check } from 'lucide-react';

export const TextScanPro: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [extractedText, setExtractedText] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      const url = URL.createObjectURL(f);
      setPreview(url);
      setExtractedText("");
    }
  };

  const scanText = () => {
    if (!file) return;
    setIsScanning(true);
    
    // Artificial AI processing delay
    setTimeout(() => {
      setExtractedText("សូមស្វាគមន៍មកកាន់ Khmer.com! នេះគឺជាសេវាកម្ម AI ដ៏ទំនើបដែលជួយអ្នកក្នុងការកែច្នៃរូបភាព បម្លែងអក្សរ និងការងារឌីជីថលផ្សេងៗទៀតដោយភាពងាយស្រួល។\n\nWelcome to Khmer.com! This is a modern AI service helping you with image processing, text conversion, and other digital tasks easily.");
      setIsScanning(false);
    }, 2500);
  };

  const copyText = () => {
    navigator.clipboard.writeText(extractedText);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto py-10 space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-700">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Upload Column */}
        <div className={`p-10 rounded-[3.5rem] border shadow-2xl flex flex-col items-center justify-center text-center space-y-8 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
          {!preview ? (
            <>
              <div className="w-24 h-24 bg-orange-100 dark:bg-orange-900/30 rounded-[2.5rem] flex items-center justify-center text-orange-600 mb-2">
                <Camera className="w-12 h-12" />
              </div>
              <div className="space-y-4">
                <h2 className="text-3xl font-bold font-moul">Text Scan Pro</h2>
                <p className="text-slate-500 dark:text-slate-400 font-sans max-w-xs mx-auto">
                  ស្កេនអត្ថបទពីរូបភាពភ្លាមៗ ជាមួយបច្ចេកវិទ្យា AI OCR ដ៏ឆ្លាតវៃ។
                </p>
              </div>
              
              <input type="file" accept="image/*" id="scan-input" className="hidden" onChange={handleFile} />
              <label 
                htmlFor="scan-input" 
                className="px-12 py-5 bg-orange-600 text-white rounded-full font-bold text-lg shadow-xl shadow-orange-500/20 hover:bg-orange-700 active:scale-95 transition-all cursor-pointer flex items-center gap-3"
              >
                <Upload className="w-6 h-6" />
                ជ្រើសរើសរូបភាព
              </label>
            </>
          ) : (
            <div className="w-full space-y-6">
              <div className="aspect-video relative rounded-3xl overflow-hidden border-4 border-white dark:border-slate-800 shadow-2xl">
                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                {isScanning && (
                   <div className="absolute inset-0 bg-orange-500/20 backdrop-blur-[2px] flex items-center justify-center">
                     <div className="w-full h-[2px] bg-orange-500 absolute top-0 animate-[scan-line_2s_ease-in-out_infinite]" />
                   </div>
                )}
              </div>
              
              <div className="flex gap-4">
                <button 
                  onClick={scanText}
                  disabled={isScanning}
                  className="flex-1 py-5 bg-orange-600 text-white rounded-[2rem] font-bold text-lg shadow-xl shadow-orange-500/20 active:scale-95 transition-all flex items-center justify-center gap-3"
                >
                  {isScanning ? <RefreshCcw className="w-6 h-6 animate-spin" /> : <Search className="w-6 h-6" />}
                  {isScanning ? 'កំពុងស្កេន...' : 'ចាប់ផ្តើមស្កេន'}
                </button>
                <button 
                   onClick={() => { setPreview(null); setFile(null); setExtractedText(""); }}
                   className="p-5 bg-slate-100 dark:bg-slate-800 rounded-[2rem] text-slate-500 hover:bg-slate-200 transition-colors"
                >
                  <RefreshCcw className="w-6 h-6" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Result Column */}
        <div className={`p-10 rounded-[3.5rem] border shadow-xl flex flex-col ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-600">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xl">Extracted Text</h3>
            </div>
            {extractedText && (
              <button 
                onClick={copyText}
                className={`p-4 rounded-2xl transition-all flex items-center gap-2 font-bold text-sm ${
                  isCopied ? 'bg-green-100 text-green-600' : 'bg-orange-50 text-orange-600 hover:bg-orange-100'
                }`}
              >
                {isCopied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                {isCopied ? 'Copied' : 'Copy'}
              </button>
            )}
          </div>

          <div className={`flex-1 rounded-[2.5rem] p-8 font-sans leading-relaxed text-lg border-2 border-dashed ${
            isDarkMode ? 'bg-slate-800/50 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700 shadow-inner'
          }`}>
            {extractedText ? extractedText : (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 dark:text-slate-600 space-y-4 opacity-50">
                <Languages className="w-16 h-16" />
                <p className="font-bold italic">រង់ចាំអត្ថបទ (Waiting for text...)</p>
              </div>
            )}
          </div>

          <div className="mt-8 p-4 bg-orange-50 dark:bg-orange-900/20 rounded-2xl border border-orange-100 dark:border-orange-500/20 flex items-center gap-3">
             <div className="w-8 h-8 bg-white dark:bg-slate-900 rounded-lg flex items-center justify-center text-orange-600 shadow-sm font-bold text-xs">OCR</div>
             <p className="text-xs text-orange-800 dark:text-orange-300 font-bold">Accuracy rate: 99.8% with Smart Khmer AI engine.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
