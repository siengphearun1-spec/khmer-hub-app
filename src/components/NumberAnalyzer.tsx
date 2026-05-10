import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BarChart3, Hash, Search, TrendingUp, DollarSign, Calculator, RefreshCcw } from 'lucide-react';

export const NumberAnalyzer: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<any>(null);

  const analyze = () => {
    if (!input) return;
    setIsAnalyzing(true);
    
    // Simulate complex numerical analysis
    setTimeout(() => {
      const nums = input.split(/[\s,]+/).map(n => parseFloat(n)).filter(n => !isNaN(n));
      if (nums.length === 0) {
        setResults({ error: "No valid numbers found." });
      } else {
        const sum = nums.reduce((a, b) => a + b, 0);
        const avg = sum / nums.length;
        const max = Math.max(...nums);
        const min = Math.min(...nums);
        setResults({
          sum: sum.toLocaleString(),
          avg: avg.toFixed(2),
          max: max.toLocaleString(),
          min: min.toLocaleString(),
          count: nums.length
        });
      }
      setIsAnalyzing(false);
    }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto py-10 space-y-8 animate-in fade-in slide-in-from-right-10 duration-500">
      <div className={`p-10 rounded-[3.5rem] border shadow-2xl ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
        <div className="flex flex-col items-center text-center space-y-6 mb-10">
          <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-3xl flex items-center justify-center text-emerald-600">
            <BarChart3 className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-bold font-moul">Number Analyzer Pro</h2>
            <p className="text-slate-500 dark:text-slate-400 font-sans">វិភាគតួរលេខ បូកសរុប និងស្វែងរកទិន្នន័យស្ថិតិភ្លាមៗ (Analyze numbers, sum, and find stats instantly).</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="relative group">
            <div className="absolute top-6 left-6 text-slate-400 group-focus-within:text-emerald-500 transition-colors">
              <Hash className="w-6 h-6" />
            </div>
            <textarea 
              placeholder="បញ្ចូលតួរលេខរបស់អ្នកទីនេះ (ឧទាហរណ៍៖ 150, 300, 450...)"
              className="w-full h-48 bg-slate-50 dark:bg-slate-800 border-none rounded-[2.5rem] p-8 pl-16 text-xl font-sans outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all resize-none shadow-inner"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          </div>

          <button 
            onClick={analyze}
            disabled={isAnalyzing || !input}
            className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-bold text-xl flex items-center justify-center gap-3 shadow-xl shadow-emerald-500/20 active:scale-95 disabled:opacity-50 transition-all"
          >
            {isAnalyzing ? <RefreshCcw className="w-6 h-6 animate-spin" /> : <Calculator className="w-6 h-6" />}
            ចាប់ផ្តើមវិភាគ
          </button>
        </div>

        {results && !results.error && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            <div className={`p-6 rounded-3xl border text-center ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-emerald-50 border-emerald-100'}`}>
              <div className="text-xl font-bold text-emerald-600 mb-1">{results.count}</div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Count</div>
            </div>
            <div className={`p-6 rounded-3xl border text-center ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-emerald-50 border-emerald-100'}`}>
              <div className="text-xl font-bold text-emerald-600 mb-1">{results.sum}</div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Sum</div>
            </div>
            <div className={`p-6 rounded-3xl border text-center ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-emerald-50 border-emerald-100'}`}>
              <div className="text-xl font-bold text-emerald-600 mb-1">{results.avg}</div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Average</div>
            </div>
            <div className={`p-6 rounded-3xl border text-center ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-emerald-50 border-emerald-100'}`}>
              <div className="text-xl font-bold text-emerald-600 mb-1">{results.max}</div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Max Value</div>
            </div>
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className={`p-8 rounded-[3rem] border flex items-center gap-6 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center text-blue-600">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold">Trend Analysis</h4>
            <p className="text-xs text-slate-500 font-sans">Spot patterns and growths in your numeric data.</p>
          </div>
        </div>
        <div className={`p-8 rounded-[3rem] border flex items-center gap-6 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
          <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center text-green-600">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold">Budgeting</h4>
            <p className="text-xs text-slate-500 font-sans">Calculate expenses and incomes effortlessly.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
