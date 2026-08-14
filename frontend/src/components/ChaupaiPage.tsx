import React, { useState } from 'react';
import type { Verse } from '../data/chalisa';

interface ChaupaiPageProps {
  verse: Verse;
  type: 'doha-start' | 'chaupai' | 'doha-end';
  defaultView: 'hindi' | 'telugu'|'transliteration' | 'meaning';
}

export const ChaupaiPage: React.FC<ChaupaiPageProps> = ({
  verse,
  type,
  defaultView
}) => {
  const [activeTab, setActiveTab] = useState<'hindi' | 'telugu'|'transliteration' | 'meaning'>(defaultView || 'hindi');

  // React to defaultView settings changes
  React.useEffect(() => {
    if (defaultView) {
      setActiveTab(defaultView);
    }
  }, [defaultView]);

  const renderContent = () => {
    switch (activeTab) {
      case 'transliteration':
        return (
          <p className="transliteration-text leading-relaxed select-text whitespace-pre-line py-4">
            {verse.transliteration}
          </p>
        );
      case 'meaning':
        return (
          <p className="meaning-text leading-relaxed select-text text-[#5a4332] py-4 italic text-center font-sans">
            {verse.meaning}
          </p>
        );
      case 'telugu':
        return (
          <p className="telugu-text leading-loose select-text whitespace-pre-line py-4">
            {verse.telugu}
          </p>
        );
           
      
      case 'hindi':
      default:
        return (
          <p className="devanagari-text leading-loose select-text whitespace-pre-line py-4">
            {verse.hindi}
          </p>
        );
    }
  };

  const getLabel = () => {
    if (type === 'doha-start') return "प्रारम्भिक दोहा (Opening Couplet)";
    if (type === 'doha-end') return "समाप्ति दोहा (Concluding Couplet)";
    return `चौपाई ${verse.id} (Verse ${verse.id})`;
  };

  return (
    <div className="w-full flex flex-col items-center justify-between min-h-[300px] py-4 select-none">
      
      {/* Title Header */}
      <div className="text-center w-full">
        <span className="text-[10px] tracking-[0.25em] font-bold text-[#8c6239] uppercase">
          {getLabel()}
        </span>
        <div className="h-[1px] w-16 bg-gradient-to-r from-transparent via-[#8c6239]/40 to-transparent mx-auto mt-2 mb-4" />
      </div>

      {/* Main Tabbed Content display */}
      <div className="flex-1 w-full flex items-center justify-center min-h-[160px] px-2">
        <div className="transition-all duration-300 transform scale-100 w-full">
          {renderContent()}
        </div>
      </div>

      {/* Tabs Selector Navigation */}
      <div className="w-full flex justify-center gap-1.5 border-t border-[#8c6239]/15 pt-4 mt-4">
        {(['hindi', 'telugu','transliteration', 'meaning'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold tracking-wider uppercase transition-all duration-200 cursor-pointer ${
              activeTab === tab
                ? 'bg-[#58181a] text-[#fbf5e6] shadow-sm'
                : 'text-[#8c6239] hover:bg-[#8c6239]/5'
            }`}
          >
            {tab === 'transliteration' ? 'English Script' : tab}
          </button>
        ))}
      </div>

    </div>
  );
};
