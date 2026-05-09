import React from 'react';
import { motion } from 'motion/react';
import { Globe, MessageSquare, Share2 } from 'lucide-react';

interface PostCardProps {
  i: number;
}

export const PostCard: React.FC<PostCardProps> = ({ i }) => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 border border-slate-200 dark:border-slate-800 shadow-sm relative group">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">អ្នកប្រើប្រាស់ {i}</h4>
          <p className="text-[10px] text-slate-500 font-sans">២ ម៉ោងមុន • ភ្នំពេញ</p>
        </div>
      </div>
      <p className="text-sm leading-relaxed mb-4 font-sans text-slate-600 dark:text-slate-300">
        សួស្ដីបងប្អូនទាំងអស់គ្នា! ថ្ងៃនេះខ្ញុំមានចំណេះដឹងថ្មីមួយចង់ចែករំលែកអំពីការប្រើប្រាស់ AI នៅក្នុងការរចនាវេបសាយអោយបានស្អាត និងលឿន។
      </p>
      <div className="aspect-video bg-slate-100 dark:bg-slate-800 rounded-3xl overflow-hidden mb-4">
        <img src={`https://picsum.photos/seed/${i + 20}/800/450`} alt="Post" className="w-full h-full object-cover" />
      </div>
      <div className="flex items-center gap-6 text-slate-500 dark:text-slate-400">
        <button className="flex items-center gap-2 text-xs hover:text-red-500 transition-colors">
          <Globe className="w-4 h-4" /> ១.២ក
        </button>
        <button className="flex items-center gap-2 text-xs hover:text-blue-500 transition-colors">
          <MessageSquare className="w-4 h-4" /> ២៤០
        </button>
        <button className="flex items-center gap-2 text-xs hover:text-green-500 transition-colors">
          <Share2 className="w-4 h-4" /> ចែករំលែក
        </button>
      </div>
    </div>
  );
};
