import React from 'react';
import { motion } from 'motion/react';
import { 
  Sparkles, 
  Languages, 
  Mic, 
  Lightbulb, 
  Brain, 
  MessageSquare, 
  UserCircle, 
  Camera, 
  FileText, 
  Music, 
  BarChart3, 
  Compass, 
  Moon, 
  Palette, 
  Search, 
  Zap, 
  Layout,
  Plus,
  Heart,
  HelpCircle,
  QrCode,
  Crop,
  Target
} from 'lucide-react';

interface ToolItem {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  image?: string;
  isNew?: boolean;
}

const tools: ToolItem[] = [
  { id: 'plus', name: 'Khmer.com Plus', icon: <Plus className="w-6 h-6" />, color: 'bg-indigo-600', image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=150' },
  { id: 'text-pro', name: 'Khmer Text Pro ល្អពិរោះ', icon: <Languages className="w-6 h-6" />, color: 'bg-blue-500', image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=150' },
  { id: 'voice-ai', name: 'Khmer Voice AI (4 ឈ្មោះ)', icon: <Mic className="w-6 h-6" />, color: 'bg-purple-500', image: 'https://images.unsplash.com/photo-1589254065878-42c9da997008?auto=format&fit=crop&q=80&w=150' },
  { id: 'idea-ai', name: 'Idea Generator AI', icon: <Lightbulb className="w-6 h-6" />, color: 'bg-yellow-500', image: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&q=80&w=150' },
  { id: 'smart-ai', name: 'Smart Khmer AI', icon: <Sparkles className="w-6 h-6" />, color: 'bg-cyan-500', image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=150' },
  { id: 'answer-bot', name: 'Khmer Answer Bot', icon: <MessageSquare className="w-6 h-6" />, color: 'bg-green-500', image: 'https://images.unsplash.com/photo-1531746790731-6c2079ee3f08?auto=format&fit=crop&q=80&w=150' },
  { id: 'face-magic', name: 'Face Magic AI', icon: <UserCircle className="w-6 h-6" />, color: 'bg-pink-500', image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150' },
  { id: 'text-scan', name: 'Text Scan Pro', icon: <Camera className="w-6 h-6" />, color: 'bg-orange-500', image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=150' },
  { id: 'pdf-convert', name: 'PDF Fast Convert', icon: <FileText className="w-6 h-6" />, color: 'bg-red-500', image: 'https://images.unsplash.com/photo-1568667256549-094345857637?auto=format&fit=crop&q=80&w=150' },
  { id: 'audio-cut', name: 'Audio Cut Studio', icon: <Music className="w-6 h-6" />, color: 'bg-violet-600', image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=150' },
  { id: 'number-analyzer', name: 'Number Analyzer', icon: <BarChart3 className="w-6 h-6" />, color: 'bg-emerald-500', image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=150' },
  { id: 'mbti-pro', name: 'Personality Test Pro', icon: <Brain className="w-6 h-6" />, color: 'bg-blue-700', image: 'https://images.unsplash.com/photo-1493612276216-ee3925520721?auto=format&fit=crop&q=80&w=150' },
  { id: 'deep-think', name: 'Deep Think AI', icon: <Search className="w-6 h-6" />, color: 'bg-slate-700', image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=150' },
  { id: 'image-creator', name: 'AI Image Creator', icon: <Palette className="w-6 h-6" />, color: 'bg-rose-500', image: 'https://images.unsplash.com/photo-1547841243-eacb14453cd9?auto=format&fit=crop&q=80&w=150' },
  { id: 'love-cat', name: 'Love Message Cute', icon: <Heart className="w-6 h-6" />, color: 'bg-pink-400', image: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&q=80&w=150' },
  { id: 'ff-name', name: 'FF Name Creator', icon: <Zap className="w-6 h-6" />, color: 'bg-orange-600', image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=150' },
  { id: 'quiz-game', name: 'Khmer Quiz Game', icon: <HelpCircle className="w-6 h-6" />, color: 'bg-amber-600', image: 'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&q=80&w=150' },
  { id: 'qr-scan', name: 'QR Smart Scan', icon: <QrCode className="w-6 h-6" />, color: 'bg-slate-900', image: 'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?auto=format&fit=crop&q=80&w=150' },
  { id: 'image-crop', name: 'Image Crop Master', icon: <Crop className="w-6 h-6" />, color: 'bg-blue-400', image: 'https://images.unsplash.com/photo-1492724441997-5dc865305da7?auto=format&fit=crop&q=80&w=150' },
  { id: 'lucky-spin', name: 'Lucky Spin Khmer', icon: <Target className="w-6 h-6" />, color: 'bg-red-600', image: 'https://images.unsplash.com/photo-1518893063132-36e46dbe2428?auto=format&fit=crop&q=80&w=150' },
  { id: 'video-to-srt', name: 'វីដេអូទៅ SRT Pro', icon: <FileText className="w-6 h-6" />, color: 'bg-red-600', image: 'https://images.unsplash.com/photo-1568667256549-094345857637?auto=format&fit=crop&q=80&w=150', isNew: true },
  { id: 'speed-test', name: 'Website Speed', icon: <Zap className="w-6 h-6" />, color: 'bg-amber-500', image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&q=80&w=150', isNew: true },
  { id: 'web-builder', name: 'AI Website Builder', icon: <Layout className="w-6 h-6" />, color: 'bg-indigo-600', image: 'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&q=80&w=150', isNew: true },
];

export const ToolGrid: React.FC<{ onToolClick?: (id: string) => void }> = ({ onToolClick }) => {
  return (
    <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-4 xl:grid-cols-6 gap-4 md:gap-6 py-6">
      {tools.map((tool) => (
        <motion.button
          key={tool.id}
          whileHover={{ y: -5 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onToolClick?.(tool.id)}
          className="flex flex-col items-center gap-2 group relative"
        >
          {tool.isNew && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 z-10">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 border-2 border-white dark:border-slate-900"></span>
            </span>
          )}
          
          <div className="relative w-16 h-16 md:w-20 md:h-20 overflow-hidden rounded-3xl shadow-xl group-hover:shadow-2xl transition-all border-4 border-white dark:border-slate-800">
            {/* Background Image */}
            <img 
              src={tool.image} 
              alt={tool.name}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
            
            {/* Dark Overlay */}
            <div className={`absolute inset-0 ${tool.color} opacity-40 group-hover:opacity-20 transition-opacity`} />
            
            {/* Glass Icon Container */}
            <div className="absolute inset-0 flex items-center justify-center backdrop-blur-[2px] bg-black/10 text-white">
              <motion.div
                initial={{ scale: 1 }}
                whileHover={{ scale: 1.2, rotate: 5 }}
              >
                {tool.icon}
              </motion.div>
            </div>
          </div>
          
          <span className="text-[10px] md:text-xs font-bold text-slate-800 dark:text-slate-200 text-center line-clamp-2 max-w-[90px] group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            {tool.name}
          </span>
        </motion.button>
      ))}
    </div>
  );
};
