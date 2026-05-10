import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Zap, Search, Globe, BarChart3, Clock, Shield, CheckCircle2 } from 'lucide-react';

export const SpeedTest: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const [url, setUrl] = useState('');
  const [isTestRunning, setIsTestRunning] = useState(false);
  const [results, setResults] = useState<null | any>(null);

  const runTest = () => {
    if (!url) return;
    setIsTestRunning(true);
    setResults(null);
    
    // Artificial delay to simulate analysis
    setTimeout(() => {
      setResults({
        score: Math.floor(Math.random() * 20) + 80,
        loadTime: (Math.random() * 2 + 0.5).toFixed(1),
        performance: 'Excellent',
        seo: '92/100',
        bestPractice: '95/100'
      });
      setIsTestRunning(false);
    }, 3000);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className={`p-8 rounded-[3rem] border shadow-xl ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-10">
          <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-2xl flex items-center justify-center text-amber-600 mx-auto mb-4">
            <Zap className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold font-moul">Khmer Speed Test</h2>
          <p className="text-slate-500 dark:text-slate-400 font-sans">វិភាគល្បឿនវេបសាយរបស់អ្នក និងទទួលបានដំបូន្មានកែលម្អ (Analyze your website speed and get optimization tips).</p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 max-w-3xl mx-auto">
          <div className="flex-1 relative group">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-amber-500 transition-colors">
              <Globe className="w-5 h-5" />
            </div>
            <input 
              type="text" 
              placeholder="https://example.com"
              className="w-full h-16 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-12 text-lg focus:ring-4 focus:ring-amber-500/20 font-sans outline-none transition-all shadow-inner"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && runTest()}
            />
          </div>
          <button 
            onClick={runTest}
            disabled={isTestRunning || !url}
            className="md:w-48 h-16 bg-amber-600 text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-3 shadow-xl shadow-amber-500/20 active:scale-95 disabled:opacity-50 transition-all"
          >
            {isTestRunning ? <Search className="w-6 h-6 animate-spin" /> : 'វិភាគឥឡូវនេះ'}
          </button>
        </div>

        {results && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            <div className={`p-6 rounded-[2rem] border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'} text-center`}>
              <div className="text-3xl font-bold text-green-500 mb-1">{results.score}</div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Performance</div>
            </div>
            <div className={`p-6 rounded-[2rem] border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'} text-center`}>
              <div className="text-3xl font-bold text-blue-500 mb-1">{results.loadTime}s</div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Load Time</div>
            </div>
            <div className={`p-6 rounded-[2rem] border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'} text-center`}>
              <div className="text-3xl font-bold text-purple-500 mb-1">{results.seo}</div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">SEO Score</div>
            </div>
            <div className={`p-6 rounded-[2rem] border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'} text-center`}>
              <div className="text-3xl font-bold text-orange-500 mb-1">{results.bestPractice}</div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Best Practice</div>
            </div>
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className={`p-8 rounded-[3rem] border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} space-y-4`}>
          <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center text-green-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-lg">Optimization</h4>
          <p className="text-sm font-sans text-slate-500">កែលម្អរូបភាព និងកូដដើម្បីបង្កើនល្បឿន (Optimize images and code for speed).</p>
        </div>
        <div className={`p-8 rounded-[3rem] border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} space-y-4`}>
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-600">
            <Shield className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-lg">Security Scan</h4>
          <p className="text-sm font-sans text-slate-500">ពិនិត្យមើលចំណុចខ្សោយនៃប្រព័ន្ធសុវត្ថិភាព (Check for security vulnerabilities).</p>
        </div>
        <div className={`p-8 rounded-[3rem] border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} space-y-4`}>
          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center text-purple-600">
            <BarChart3 className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-lg">Detailed Report</h4>
          <p className="text-sm font-sans text-slate-500">ទទួលបានរបាយការណ៍លម្អិតពីបញ្ហា (Get detailed problem reports).</p>
        </div>
      </div>
    </div>
  );
};
