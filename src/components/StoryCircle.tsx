import React from 'react';

interface StoryCircleProps {
  i: number;
}

export const StoryCircle: React.FC<StoryCircleProps> = ({ i }) => {
  return (
    <div className="flex-shrink-0 w-24 h-40 bg-slate-200 dark:bg-slate-800 rounded-3xl relative overflow-hidden group cursor-pointer border-2 border-transparent hover:border-blue-500 transition-all">
      <img 
        src={`https://picsum.photos/seed/${i + 10}/200/400`} 
        alt="Story" 
        className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform" 
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      <div className="absolute bottom-3 left-3 right-3 text-[10px] text-white font-bold truncate">
        ភារុណ #{i}
      </div>
    </div>
  );
};
