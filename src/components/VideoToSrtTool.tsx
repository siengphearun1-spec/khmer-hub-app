import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  FileText, 
  Clock, 
  Check, 
  RotateCcw, 
  Download, 
  Loader2, 
  Languages, 
  FileSearch,
  Sparkles
} from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";

interface VideoToSrtToolProps {
  apiKey: string;
  isDarkMode: boolean;
}

export function VideoToSrtTool({ apiKey, isDarkMode }: VideoToSrtToolProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [srtContent, setSrtContent] = useState<string>("");
  const [step, setStep] = useState<string>("");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const genAI = useMemo(() => {
    // @ts-ignore
    const finalKey = apiKey || (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) || import.meta.env?.VITE_GEMINI_API_KEY;
    if (!finalKey) return null;
    try {
      return new GoogleGenerativeAI(finalKey);
    } catch (err) {
      console.error("Failed to initialize AI", err);
      return null;
    }
  }, [apiKey]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    setError(null);
    if (selectedFile) {
      if (selectedFile.size > 250 * 1024 * 1024) {
        setError("ឯកសារធំពេក! សូមប្រើឯកសារក្រោម 250MB។ (File too large! Max 250MB)");
        return;
      }
      setFile(selectedFile);
      setSrtContent("");
      setProgress(0);
    }
  };

  const generateSrt = async () => {
    if (!file) {
      setError("សូមជ្រើសរើសឯកសារជាមុនសិន។");
      return;
    }
    
    if (!genAI || typeof genAI.getGenerativeModel !== 'function') {
      setError("AI មិនទាន់រួចរាល់ ឬ API Key មិនត្រឹមត្រូវ។ សូមបញ្ជាក់ Key របស់អ្នកក្នុង Settings។");
      return;
    }
    
    // Safety check for large files - warn about performance
    if (file.size > 100 * 1024 * 1024) {
       setError("ឯកសារធំពេកសម្រាប់ AI (Max 100MB)។");
       return;
    }

    setIsProcessing(true);
    setError(null);
    setProgress(5);
    setStep("📦 កំពុងរៀបចំឯកសារ (Processing file)...");

    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(',')[1]);
        };
        reader.onerror = () => reject(new Error("Failed to read file"));
      });
      reader.readAsDataURL(file);
      const base64Data = await base64Promise;
      setProgress(20);

      setStep("🤖 AI កំពុងស្តាប់សំឡេង និងបង្កើត Subtitle...");
      
      const model = genAI.getGenerativeModel({ 
        model: "gemini-2.0-flash",
        generationConfig: {
          temperature: 0.1, // Lower temperature for more stable formatting
        }
      });

      // Simulation of progress while waiting for AI
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev < 85) return prev + 1;
          return prev;
        });
      }, 500);

      const result = await model.generateContent({
        contents: [{
          role: 'user',
          parts: [
            {
              inlineData: {
                mimeType: file.type,
                data: base64Data,
              },
            },
            { text: "Task: Transcribe the audio from this media file and generate a professional SRT subtitle file. Detect language automatically (Khmer/English). Rules: 1. Format strictly as valid .srt. 2. Output numbers clearly. 3. Timestamps must be HH:MM:SS,mmm --> HH:MM:SS,mmm. 4. Return ONLY the raw SRT text content. NO markdown, NO preamble." },
          ]
        }]
      });

      clearInterval(progressInterval);
      setProgress(90);

      const response = await result.response;
      const text = response.text();
      setProgress(95);
      
      // Clean content
      const cleanedText = text.replace(/```srt/g, '').replace(/```/g, '').trim();

      if (cleanedText.length > 10 && (cleanedText.includes('-->') || /^\d+$/m.test(cleanedText))) {
        setSrtContent(cleanedText);
        setStep("✅ រួចរាល់ (Finished)!");
        setProgress(100);
      } else {
        throw new Error("AI output invalid format or too short.");
      }
    } catch (err: any) {
      console.error("SRT Generation Error:", err);
      let msg = "មានបញ្ហាក្នុងការបម្លែង។ ";
      
      if (err.message?.includes("exceeds the maximum") || err.message?.includes("too large")) {
        msg = "ឯកសារធំពេកសម្រាប់ AI ឥតគិតថ្លៃ។ សូមសាកល្បងឯកសារតូចជាង 20MB។";
      } else if (err.message?.includes("SAFETY")) {
        msg = "វីដេអូនេះត្រូវបានរារាំងដោយសារគោលការណ៍សុវត្ថិភាព។";
      } else if (err.message?.includes("fetch") || err.message?.includes("network")) {
        msg = "បញ្ហាអ៊ីនធឺណិត ឬ API Key។ សូមពិនិត្យមើលម្ដងទៀត។";
      } else {
        msg += "សូមព្យាយាមម្ដងទៀត។ (" + (err.message?.substring(0, 50) || "Unknown Error") + ")";
      }
      setError(msg);
      setProgress(0);
    } finally {
      setIsProcessing(false);
      setTimeout(() => setStep(""), 5000);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(srtContent);
    const prevStep = step;
    setStep("📋 ចម្លងរួចរាល់!");
    setTimeout(() => setStep(prevStep), 2000);
  };

  const downloadSrt = () => {
    if (!srtContent) return;
    try {
      const blob = new Blob([srtContent], { type: 'application/x-subrip' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      // Use original filename but change extension to .srt
      const fileName = file ? file.name.split('.').slice(0, -1).join('.') : `subtitles-${Date.now()}`;
      a.download = `${fileName}.srt`;
      a.click();
      URL.revokeObjectURL(url);
      
      const prevStep = step;
      setStep("💾 រក្សាទុកហ្វាល់បានជោគជ័យ!");
      setTimeout(() => setStep(prevStep), 3000);
    } catch (err) {
      console.error("Download Error:", err);
      setError("បញ្ហាក្នុងការទាញយកហ្វាល់។");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Card: Upload */}
        <div className={`rounded-[3rem] p-8 border-2 border-dashed shadow-sm transition-all ${
          isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        } ${!file ? 'hover:border-indigo-400' : 'border-indigo-500/50'}`}>
          
          {!file ? (
            <div className="flex flex-col items-center justify-center min-h-[350px] text-center">
              <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/30 rounded-[2rem] flex items-center justify-center mb-6 shadow-inner">
                <Upload className="w-10 h-10 text-indigo-600" />
              </div>
              <h3 className="text-2xl font-bold mb-2">បញ្ចូលវីដេអូ ឬសំឡេង</h3>
              <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-xs font-sans">
                ដាក់ឯកសារវីដេអូ ដើម្បីអោយ AI បម្លែងទៅជាហ្វាល់ SRT ដោយស្វ័យប្រវត្តិ។
              </p>
              
              <input 
                type="file" 
                accept="video/*,audio/*" 
                id="srt-upload" 
                className="hidden" 
                onChange={handleFileChange}
              />
              <label 
                htmlFor="srt-upload" 
                className="px-12 py-4 bg-indigo-600 text-white rounded-full font-bold shadow-xl shadow-indigo-500/20 hover:bg-indigo-700 active:scale-95 cursor-pointer transition-all flex items-center gap-2"
              >
                <FileSearch className="w-5 h-5" />
                ជ្រើសរើសឯកសារ
              </label>
              
              <p className="mt-4 text-[10px] uppercase tracking-widest text-slate-400 font-bold font-sans">Max size: 100MB</p>
            </div>
          ) : (
            <div className="space-y-6 flex flex-col h-full items-center justify-center min-h-[350px]">
              <div className="w-24 h-24 bg-green-50 dark:bg-green-900/30 rounded-[2rem] flex items-center justify-center shadow-inner text-green-600">
                <Check className="w-12 h-12" />
              </div>
              <div className="text-center">
                <h4 className="font-bold text-lg truncate max-w-[250px]">{file.name}</h4>
                <p className="text-xs text-slate-500 font-sans">{(file.size / (1024 * 1024)).toFixed(2)} MB • {file.type}</p>
              </div>

              <div className="flex flex-col w-full gap-3">
                <button 
                  onClick={generateSrt}
                  disabled={isProcessing}
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>{progress}% កំពុងដំណើរការ...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span>បម្លែងទៅជា SRT</span>
                    </>
                  )}
                </button>
                
                <button 
                  onClick={() => { setFile(null); setSrtContent(""); setError(null); setProgress(0); }}
                  disabled={isProcessing}
                  className="w-full py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-2xl font-bold hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  ប្តូរឯកសារថ្មី
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Card: Preview & Download */}
        <div className={`rounded-[3rem] p-8 border shadow-xl flex flex-col min-h-[400px] ${
          isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'
        }`}>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center text-red-600">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold">ហ្វាល់ SRT ដែលបានផលិត</h3>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold font-sans">SRT Content Preview</p>
              </div>
            </div>
            
            {srtContent && (
              <div className="flex gap-2">
                <button 
                  onClick={copyToClipboard}
                  className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100 hover:bg-indigo-100 transition-colors shadow-sm"
                  title="Copy to Clipboard"
                >
                  <FileText className="w-5 h-5" />
                </button>
                <button 
                  onClick={downloadSrt}
                  className="p-3 bg-green-50 text-green-600 rounded-2xl border border-green-100 hover:bg-green-100 transition-colors shadow-sm"
                  title="Download SRT"
                >
                  <Download className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          <div className={`flex-1 rounded-[2rem] p-6 overflow-y-auto border min-h-[300px] relative ${
            isDarkMode ? 'bg-slate-800/50 border-slate-800' : 'bg-slate-50 border-slate-100 shadow-inner'
          }`}>
            <AnimatePresence mode="wait">
              {isProcessing ? (
                <motion.div 
                  key="processing"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center space-y-6 text-center"
                >
                  <div className="relative w-28 h-28">
                    <svg className="w-full h-full -rotate-90">
                      <circle
                        cx="56"
                        cy="56"
                        r="50"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-slate-200 dark:text-slate-700"
                      />
                      <motion.circle
                        cx="56"
                        cy="56"
                        r="50"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={314.159}
                        animate={{ strokeDashoffset: 314.159 - (314.159 * progress) / 100 }}
                        className="text-indigo-600"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-2xl font-bold text-indigo-600">{progress}%</span>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="text-slate-600 dark:text-slate-300 font-bold text-sm">
                      {step}
                    </p>
                    <div className="flex items-center justify-center gap-1">
                       <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                       <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                       <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce"></span>
                    </div>
                  </div>
                </motion.div>
              ) : srtContent ? (
                <motion.div 
                  key="content"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="whitespace-pre font-mono text-[10px] lg:text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                >
                  {srtContent}
                </motion.div>
              ) : error ? (
                <motion.div 
                  key="error"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center text-red-400 space-y-4 text-center p-4"
                >
                  <div className="p-4 bg-red-50 dark:bg-red-900/10 rounded-full text-red-600">
                    <RotateCcw className="w-10 h-10" />
                  </div>
                  <p className="font-bold text-sm">{error}</p>
                </motion.div>
              ) : (
                <motion.div 
                   key="empty"
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   className="h-full flex flex-col items-center justify-center text-slate-300 dark:text-slate-600 space-y-4"
                >
                  <FileText className="w-16 h-16 opacity-10" />
                  <div className="text-center">
                    <p className="font-bold italic">រង់ចាំការបម្លែង...</p>
                    <span className="text-[10px] font-sans opacity-50 uppercase tracking-widest mt-2 block">No data generated yet</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {srtContent && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-900/30 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Languages className="w-5 h-5 text-indigo-600" />
                <span className="text-xs font-bold text-indigo-900 dark:text-indigo-200">Subtitles generated successfully!</span>
              </div>
              <button 
                onClick={downloadSrt}
                className="text-xs font-bold text-indigo-600 underline"
              >
                ចុចទីនេះដើម្បីទាញយក
              </button>
            </motion.div>
          )}
        </div>
      </div>

      {/* Feature Guide */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: <Clock className="w-5 h-5" />, title: "Precise Timing", desc: "AI adjusts timestamps to match human speech patterns." },
          { icon: <Languages className="w-5 h-5" />, title: "Auto Detect", desc: "Automatically recognizes Khmer and English audio." },
          { icon: <Download className="w-5 h-5" />, title: "Ready to Use", desc: "Directly download .srt for Premiere Pro, CapCut, etc." }
        ].map((item, i) => (
          <div key={i} className={`p-6 rounded-[2rem] border transition-all ${
            isDarkMode ? 'bg-slate-900 border-slate-800 shadow-xl shadow-black/20' : 'bg-white border-slate-200 shadow-sm'
          }`}>
            <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-indigo-600 mb-4 transition-transform hover:scale-110">
              {item.icon}
            </div>
            <h4 className="font-bold mb-1 text-sm">{item.title}</h4>
            <p className="text-[10px] text-slate-500 font-sans">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
