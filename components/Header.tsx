import React from 'react';
import { BookOpenIcon, PlusIcon, QuizIcon, SearchIcon } from './icons/Icons.tsx';

const NavButton = ({ onClick, isActive, disabled = false, children }) => {
    const baseClasses = "flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-indigo-500";
    const activeClasses = "bg-slate-700 text-white";
    const inactiveClasses = "text-slate-300 hover:bg-slate-800 hover:text-white";
    const disabledClasses = "opacity-50 cursor-not-allowed";

    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses} ${disabled ? disabledClasses : ''}`}
        >
            {children}
        </button>
    );
};


export const Header = ({ currentView, setView, hasWords, searchQuery, setSearchQuery }) => {
    return (
        <header className="pb-4 border-b border-slate-700 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
                <h1 className="text-3xl font-bold text-center sm:text-left bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-500">
                    단어장
                </h1>
                <nav className="flex items-center justify-center p-1 space-x-1 bg-slate-800 rounded-lg">
                    <NavButton onClick={() => setView('schedule')} isActive={currentView === 'schedule'}>
                        <BookOpenIcon />
                        <span>스케줄</span>
                    </NavButton>
                     <NavButton onClick={() => setView('search')} isActive={currentView === 'search'} disabled={!hasWords}>
                        <SearchIcon />
                        <span>검색</span>
                    </NavButton>
                    <NavButton onClick={() => setView('add')} isActive={currentView === 'add'}>
                        <PlusIcon />
                        <span>단어 추가</span>
                    </NavButton>
                    <NavButton onClick={() => setView('quiz')} isActive={currentView === 'quiz'} disabled={!hasWords}>
                        <QuizIcon />
                        <span>퀴즈</span>
                    </NavButton>
                </nav>
            </div>
             {currentView === 'search' && (
                <div className="relative animate-fade-in">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <SearchIcon className="text-slate-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="단어 또는 뜻으로 검색..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                        autoFocus
                    />
                </div>
            )}
        </header>
    );
};

const style = document.createElement('style');
style.innerHTML = `
  @keyframes fade-in {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .animate-fade-in {
    animation: fade-in 0.3s ease-out forwards;
  }
`;
document.head.appendChild(style);