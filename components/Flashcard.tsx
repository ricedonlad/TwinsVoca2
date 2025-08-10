import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, ShuffleIcon, StarIcon, CheckCircleIcon, SwitchVerticalIcon, PencilIcon, TrashIcon, PlusIcon, MinusIcon } from './icons/Icons.tsx';

const FONT_SIZES = ['xs', 'sm', 'base', 'lg', 'xl', '2xl'];

const WORD_FONT_CLASSES = {
  xs: 'text-xl md:text-2xl',
  sm: 'text-2xl md:text-3xl',
  base: 'text-3xl md:text-4xl',
  lg: 'text-4xl md:text-5xl',
  xl: 'text-5xl md:text-6xl',
  '2xl': 'text-6xl md:text-7xl',
};

const DEFINITION_FONT_CLASSES = {
  xs: 'text-lg md:text-xl',
  sm: 'text-xl md:text-2xl',
  base: 'text-2xl md:text-3xl',
  lg: 'text-3xl md:text-4xl',
  xl: 'text-4xl md:text-5xl',
  '2xl': 'text-5xl md:text-6xl',
};


const shuffleArray = (array) => {
  return [...array].sort(() => Math.random() - 0.5);
};

export const Flashcard = ({ wordsForSession, dayNumber, initialWordId, onFinish, onToggleFavorite, onEditWord, onDeleteRequest, flashcardMode, onToggleMode, onWordChange, fontSize, onFontSizeChange, sessionFinishedCount }) => {
  const [isShuffled, setIsShuffled] = useState(false);
  const [displayWords, setDisplayWords] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [animate, setAnimate] = useState(null);
  const [sessionFinished, setSessionFinished] = useState(false);
  const [currentRunCount, setCurrentRunCount] = useState(sessionFinishedCount);
  
  const containerRef = useRef(null);
  const flipperRef = useRef(null);
  const frontContentRef = useRef(null);
  const backContentRef = useRef(null);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  
  const sessionIdentifier = useMemo(() => {
    if (!wordsForSession || wordsForSession.length === 0) return null;
    return `${dayNumber}-${wordsForSession.map(w => w.id).sort().join('-')}`;
  }, [wordsForSession, dayNumber]);

  useEffect(() => {
    if (displayWords.length > wordsForSession.length) {
        return;
    }
    
    const newDisplayWords = isShuffled ? shuffleArray(wordsForSession) : [...wordsForSession];
    setDisplayWords(newDisplayWords);
    
    const startIndex = initialWordId ? newDisplayWords.findIndex(w => w.id === initialWordId) : 0;
    setCurrentIndex(startIndex > -1 ? startIndex : 0);

    setCurrentRunCount(sessionFinishedCount);
    setIsFlipped(false);
    setSessionFinished(false);
  }, [sessionIdentifier, isShuffled, initialWordId, sessionFinishedCount]);


  useEffect(() => {
    if (displayWords.length === 0) {
      return;
    }
    
    const wordsMap = new Map(wordsForSession.map(w => [w.id, w]));
    const newDisplayWords = displayWords.map(w => wordsMap.get(w.id)).filter(Boolean);
    
    if(newDisplayWords.length < displayWords.length) {
       const newIndex = Math.min(currentIndex, newDisplayWords.length - 1);
       if(newIndex < 0) {
           setSessionFinished(true);
       } else {
           setCurrentIndex(newIndex);
       }
    }
    setDisplayWords(newDisplayWords);

  }, [wordsForSession]);

  const currentWord = useMemo(() => (displayWords.length > 0 ? displayWords[currentIndex] : null), [displayWords, currentIndex]);
  
  useEffect(() => {
    const updateCardHeight = () => {
        const isDesktop = window.innerWidth >= 768; // Tailwind 'md' breakpoint

        if (isDesktop) {
            if (flipperRef.current) {
                flipperRef.current.style.height = '400px';
            }
            return;
        }

        // Mobile logic for dynamic height
        if (frontContentRef.current && backContentRef.current && flipperRef.current) {
            flipperRef.current.style.height = 'auto'; // Reset to measure

            requestAnimationFrame(() => {
                if (frontContentRef.current && backContentRef.current && flipperRef.current) {
                    const frontHeight = frontContentRef.current.offsetHeight;
                    const backHeight = backContentRef.current.offsetHeight;
                    const verticalPadding = 48; // Corresponds to p-6 (1.5rem * 2)
                    const requiredContentHeight = Math.max(frontHeight, backHeight);
                    const totalHeight = requiredContentHeight + verticalPadding;
                    const minMobileHeight = 350;

                    flipperRef.current.style.height = `${Math.max(totalHeight, minMobileHeight)}px`;
                }
            });
        }
    };

    updateCardHeight();
    window.addEventListener('resize', updateCardHeight);
    return () => window.removeEventListener('resize', updateCardHeight);
  }, [currentWord, fontSize]);

  useEffect(() => {
    if (currentWord) {
      const focusTimer = setTimeout(() => {
        containerRef.current?.focus({ preventScroll: true });
      }, 50);
      return () => clearTimeout(focusTimer);
    }
  }, [currentWord, fontSize]);

  useEffect(() => {
    if (onWordChange && dayNumber && currentWord) {
        onWordChange(dayNumber, currentWord.id);
    }
  }, [currentWord, dayNumber, onWordChange]);
  
  const handleNext = useCallback(() => {
    if (currentIndex >= displayWords.length - 1) {
        setSessionFinished(true);
        return;
    }
    setAnimate('next');
    setTimeout(() => {
      setIsFlipped(false);
      setCurrentIndex((prevIndex) => prevIndex + 1);
      setAnimate(null);
    }, 150);
  }, [currentIndex, displayWords.length]);

  const handlePrev = useCallback(() => {
    if (currentIndex <= 0) return;
    setAnimate('prev');
    setTimeout(() => {
      setIsFlipped(false);
      setCurrentIndex((prevIndex) => prevIndex - 1);
      setAnimate(null);
    }, 150);
  }, [currentIndex]);
  
  const handleShuffleToggle = useCallback(() => {
    setIsShuffled(prev => !prev);
  }, []);

  const handleStudyAgain = useCallback(() => {
      const newDisplayWords = isShuffled ? shuffleArray(wordsForSession) : [...wordsForSession];
      setDisplayWords(newDisplayWords);
      setCurrentRunCount(newDisplayWords.length);
      setCurrentIndex(0);
      setIsFlipped(false);
      setSessionFinished(false);
  }, [wordsForSession, isShuffled]);

  const handleTouchStart = (e) => {
    if (sessionFinished) return;
    touchStartX.current = e.targetTouches[0].clientX;
    touchEndX.current = 0;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (sessionFinished || !touchStartX.current || !touchEndX.current) return;
    const diff = touchStartX.current - touchEndX.current;
    
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
    touchStartX.current = 0;
    touchEndX.current = 0;
  };

  const handleKeyDown = (event) => {
    if (sessionFinished) return;
    
    switch (event.key) {
      case 'ArrowRight':
        handleNext();
        break;
      case 'ArrowLeft':
        handlePrev();
        break;
      case ' ':
      case 'Spacebar':
        event.preventDefault();
        setIsFlipped((prev) => !prev);
        break;
      default:
        break;
    }
  };

  const handleFontSizeChange = (direction) => {
    const currentIndex = FONT_SIZES.indexOf(fontSize);
    if (direction === 'increase') {
        const nextIndex = Math.min(currentIndex + 1, FONT_SIZES.length - 1);
        onFontSizeChange(FONT_SIZES[nextIndex]);
    } else {
        const prevIndex = Math.max(currentIndex - 1, 0);
        onFontSizeChange(FONT_SIZES[prevIndex]);
    }
  };


  if (wordsForSession.length === 0 && !sessionFinished) {
    return (
      <div className="text-center py-16 px-6 bg-slate-800 rounded-xl">
        <h2 className="text-2xl font-semibold text-slate-300">플래시카드를 만들 단어가 없습니다</h2>
        <p className="mt-2 text-slate-400">학습할 단어를 선택해주세요.</p>
      </div>
    );
  }

  if (sessionFinished || !currentWord) {
    return (
        <div className="w-full flex flex-col items-center justify-center text-center py-16 px-6 bg-slate-800 rounded-xl shadow-2xl md:h-[400px]">
            <CheckCircleIcon className="w-20 h-20 text-green-400 mb-4" />
            <h2 className="text-3xl font-bold text-slate-100">학습 완료!</h2>
            <p className="mt-2 text-slate-400">
                총 {currentRunCount}개의 단어 학습을 마쳤습니다.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full max-w-md">
                <button
                    onClick={handleStudyAgain}
                    className="w-full py-3 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition-colors"
                >
                    다시 학습하기
                </button>
                <button
                    onClick={onFinish}
                    className="w-full py-3 px-6 bg-slate-600 hover:bg-slate-700 text-white font-bold rounded-lg shadow-md transition-colors"
                >
                    스케줄로 돌아가기
                </button>
            </div>
        </div>
    );
  }
  
  const isDefinitionFirst = flashcardMode === 'definitionFirst';

  return (
    <div 
      ref={containerRef}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="w-full flex flex-col items-center focus:outline-none"
    >
      
       <div className="w-full bg-slate-800 p-3 rounded-xl shadow-lg mb-4 flex items-center justify-end flex-wrap gap-2">
           <div className="flex items-center gap-1 bg-slate-700 rounded-lg p-1">
              <button onClick={() => handleFontSizeChange('decrease')} className="p-2 text-slate-300 hover:bg-slate-600 rounded-md transition-colors" aria-label="글자 크기 작게">
                <MinusIcon />
              </button>
              <button onClick={() => handleFontSizeChange('increase')} className="p-2 text-slate-300 hover:bg-slate-600 rounded-md transition-colors" aria-label="글자 크기 크게">
                <PlusIcon />
              </button>
            </div>
          <button
              onClick={onToggleMode}
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white"
          >
              <SwitchVerticalIcon />
              <span className="hidden sm:inline">{isDefinitionFirst ? '단어 먼저' : '뜻 먼저'}</span>
          </button>
          <button
              onClick={handleShuffleToggle}
              className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 ${isShuffled ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white'}`}
          >
              <ShuffleIcon />
              <span className="hidden sm:inline">{isShuffled ? '순서대로' : '섞기'}</span>
          </button>
      </div>

      <div className="w-full">
          <div className="perspective-1000" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
            <div
                ref={flipperRef}
                className={`relative w-full transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}
                onClick={() => setIsFlipped(!isFlipped)}
                style={{
                  transform: animate === 'next' ? 'translateX(-100%) rotateY(-30deg)' : animate === 'prev' ? 'translateX(100%) rotateY(30deg)' : '', 
                  transition: 'transform 0.3s ease-in-out, opacity 0.3s ease-in-out, height 0.4s ease-in-out', 
                  opacity: animate ? 0 : 1 
                }}
            >
                {/* Card Front */}
                <div className={`absolute w-full h-full backface-hidden bg-slate-800 rounded-xl shadow-2xl flex justify-center items-center p-6 cursor-pointer border-2 border-slate-700 md:overflow-y-auto custom-scrollbar`}>
                    <div ref={frontContentRef} className="text-center">
                      {isDefinitionFirst ? (
                          <p className={`${DEFINITION_FONT_CLASSES[fontSize]} font-semibold text-slate-200`}>{currentWord?.definition}</p>
                      ) : (
                          <h3 className={`${WORD_FONT_CLASSES[fontSize]} font-bold text-white`}>{currentWord?.word}</h3>
                      )}
                    </div>
                </div>
                
                {/* Card Back */}
                <div className={`absolute w-full h-full backface-hidden bg-indigo-900 rounded-xl shadow-2xl flex flex-col items-center justify-center p-6 cursor-pointer border-2 border-indigo-700 rotate-y-180 md:overflow-y-auto custom-scrollbar`}>
                     <div ref={backContentRef} className="text-center">
                      {isDefinitionFirst ? (
                          <>
                              <h3 className={`${WORD_FONT_CLASSES[fontSize]} font-bold text-white`}>{currentWord?.word}</h3>
                              {currentWord?.example && (
                                  <p className="mt-4 text-sm text-indigo-200 italic">"{currentWord.example}"</p>
                              )}
                          </>
                      ) : (
                          <>
                              <p className={`${DEFINITION_FONT_CLASSES[fontSize]} font-semibold text-slate-200`}>{currentWord?.definition}</p>
                              {currentWord?.example && (
                                <p className="mt-4 text-sm text-indigo-200 italic">"{currentWord.example}"</p>
                              )}
                          </>
                      )}
                    </div>
                </div>
            </div>
          </div>

          <div className="flex justify-between items-center mt-4">
              <button
                  onClick={handlePrev}
                  className="flex items-center gap-2 py-3 px-5 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-lg shadow-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={currentIndex === 0}
              >
                  <ArrowLeftIcon />
                  <span className="hidden sm:inline">이전</span>
              </button>
              
              <div className="flex items-center gap-2">
                   <button
                        onClick={() => onToggleFavorite(currentWord.id)}
                        className={`p-3 rounded-full transition-colors ${currentWord.isFavorite ? 'text-yellow-400 bg-yellow-400/10' : 'text-slate-400 bg-slate-700'} hover:bg-slate-600`}
                        aria-label="즐겨찾기"
                    >
                        <StarIcon filled={!!currentWord.isFavorite} />
                    </button>
                    <button
                        onClick={() => onEditWord(currentWord)}
                        className="p-3 rounded-full text-slate-400 bg-slate-700 hover:bg-slate-600 hover:text-indigo-400 transition-colors"
                        aria-label="단어 수정"
                    >
                        <PencilIcon />
                    </button>
                    <button
                        onClick={() => onDeleteRequest(currentWord)}
                        className="p-3 rounded-full text-slate-400 bg-slate-700 hover:bg-slate-600 hover:text-red-400 transition-colors"
                        aria-label="단어 삭제"
                    >
                        <TrashIcon />
                    </button>
              </div>

              <button
                  onClick={handleNext}
                  className="flex items-center gap-2 py-3 px-5 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-lg shadow-md transition-colors"
              >
                  <span className="hidden sm:inline">{currentIndex === displayWords.length - 1 ? '완료' : '다음'}</span>
                  <ArrowRightIcon />
              </button>
          </div>
          <div className="text-center mt-3 text-lg font-semibold text-slate-400">
              {displayWords.length > 0 ? currentIndex + 1 : 0} / {displayWords.length}
          </div>
      </div>
    </div>
  );
};

const style = document.createElement('style');
style.innerHTML = `
  .perspective-1000 { perspective: 1000px; }
  .transform-style-3d { transform-style: preserve-3d; }
  .rotate-y-180 { transform: rotateY(180deg); }
  .backface-hidden { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
`;
document.head.appendChild(style);