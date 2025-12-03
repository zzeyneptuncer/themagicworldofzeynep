import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  onHome?: () => void;
  bgColor?: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, title, onHome, bgColor = "bg-yellow-50" }) => {
  return (
    <div className={`w-full h-screen ${bgColor} flex flex-col relative overflow-hidden`}>
      {/* Header */}
      <div className="w-full h-20 bg-white/80 backdrop-blur-sm shadow-sm flex items-center justify-between px-6 z-10">
        {onHome && (
          <button 
            onClick={onHome}
            className="bg-blue-500 hover:bg-blue-400 text-white p-3 rounded-full shadow-lg transition-transform hover:scale-110 active:scale-90"
            aria-label="Home"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </button>
        )}
        {title && <h1 className="text-3xl md:text-4xl font-bold text-gray-800 tracking-wide">{title}</h1>}
        <div className="w-12"></div> {/* Spacer for balance */}
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-4xl mx-auto h-full flex flex-col items-center justify-center">
          {children}
        </div>
      </div>
    </div>
  );
};
