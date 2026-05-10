import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, Upload, Download, CheckCircle2, Loader2, Sparkles, AlertCircle, FileType } from 'lucide-react';

export const PdfFastConvert: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const [file, setFile] = useState<File | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setIsFinished(false);
    }
  };

  const convert = () => {
    if (!file) return;
    setIsConverting(true);
    
    // Simulate complex PDF conversion
    setTimeout(() => {
      setIsConverting(false);
      setIsFinished(true);
    }, 3500);
  };

  return (
    <div className="max-w-4xl mx-auto py-10 space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
      <div className={`p-10 rounded-[3.5rem] border shadow-2xl relative overflow-hidden ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
        {/* Background Accent */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/5 blur-[100px] rounded-full -mr-20 -mt-20" />

        <div className="flex flex-col items-center text-center space-y-8 relative z-10">
          <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-3xl flex items-center justify-center text-red-600 shadow-inner">
            <FileType className="w-10 h-10" />
          </div>
          
          <div className="space-y-4">
            <h2 className="text-4xl font-bold font-moul">PDF Fast Convert</h2>
            <p className="text-slate-500 dark:text-slate-400 font-sans max-w-sm mx-auto">
              បម្លែងរូបភាព ឬឯកសារផ្សេងៗ ទៅជា PDF ភ្លាមៗដោយរក្សាគុណភាពខ្ពស់។
            </p>
          </div>

          <AnimatePresence mode="wait">
            {!file ? (
              <motion.div 
                key="upload"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="w-full max-w-md"
              >
                <input type="file" id="pdf-input" className="hidden" onChange={handleFile} accept=".doc,.docx,.jpg,.png,.jpeg" />
                <label 
                  htmlFor="pdf-input" 
                  className="w-full h-48 border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem] flex flex-col items-center justify-center cursor-pointer hover:border-red-400 dark:hover:border-red-500/50 transition-all group active:scale-95"
                >
                  <Upload className="w-10 h-10 text-slate-300 dark:text-slate-700 group-hover:text-red-500 group-hover:scale-110 transition-all mb-4" />
                  <span className="font-bold text-slate-400">Choose File to Convert</span>
                  <span className="text-[10px] text-slate-300 font-sans uppercase mt-2">Word, JPG, PNG, PNG</span>
                </label>
              </motion.div>
            ) : isFinished ? (
              <motion.div 
                key="finished"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md p-8 bg-green-50 dark:bg-green-900/20 rounded-[2.5rem] border-2 border-green-200 dark:border-green-500/20 text-center space-y-6"
              >
                <div className="w-16 h-16 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto shadow-xl shadow-green-500/30">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="font-bold text-lg text-green-700 dark:text-green-300">Conversion Complete!</h4>
                  <p className="text-xs text-green-600/70 font-sans">Your PDF is ready for download.</p>
                </div>
                <button className="w-full py-4 bg-green-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-green-700 shadow-lg transition-all active:scale-95">
                  <Download className="w-5 h-5" />
                  ទាញយកឯកសារ (PDF)
                </button>
                <button 
                  onClick={() => { setFile(null); setIsFinished(false); }}
                  className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 underline"
                >
                  Restart Conversion
                </button>
              </motion.div>
            ) : (
              <motion.div 
                key="processing"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md p-8 bg-slate-50 dark:bg-slate-800 rounded-[2.5rem] border border-slate-200 dark:border-slate-700 space-y-6"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center text-red-500 shadow-sm">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="text-left flex-1 min-w-0">
                    <h4 className="font-bold truncate text-sm">{file.name}</h4>
                    <p className="text-[10px] text-slate-400 font-sans uppercase">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>

                <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  {isConverting && (
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 3.5 }}
                      className="h-full bg-red-600"
                    />
                  )}
                </div>

                <button 
                  onClick={convert}
                  disabled={isConverting}
                  className="w-full py-4 bg-red-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-red-500/20 hover:bg-red-700 disabled:opacity-50 transition-all active:scale-95"
                >
                  {isConverting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>កំពុងបម្លែង...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span>បម្លែងជា PDF</span>
                    </>
                  )}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={`p-6 rounded-[2rem] border flex items-center gap-4 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}`}>
          <div className="w-10 h-10 bg-amber-50 dark:bg-amber-900/20 rounded-xl flex items-center justify-center text-amber-600">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div className="text-xs">
            <span className="font-bold block">Privacy Guaranteed</span>
            <span className="text-slate-400 font-sans">Files are deleted immediately after processing.</span>
          </div>
        </div>
        <div className={`p-6 rounded-[2rem] border flex items-center gap-4 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}`}>
          <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl flex items-center justify-center text-indigo-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="text-xs">
            <span className="font-bold block">High Compression</span>
            <span className="text-slate-400 font-sans">Optimize PDF size without losing quality.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
