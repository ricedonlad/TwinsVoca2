import React, { useState, useEffect, useMemo } from 'react';

const shuffleArray = (array) => {
  return [...array].sort(() => Math.random() - 0.5);
};

export const Quiz = ({ words, onFinish }) => {
  const [shuffledWords, setShuffledWords] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);

  useEffect(() => {
    if (words.length > 0) {
      setShuffledWords(shuffleArray(words));
    }
  }, [words]);

  const currentWord = useMemo(() => {
    return shuffledWords.length > 0 ? shuffledWords[currentQuestionIndex] : null;
  }, [shuffledWords, currentQuestionIndex]);

  const options = useMemo(() => {
    if (!currentWord) return [];
    
    const otherWords = words
      .filter(w => w.id !== currentWord.id)
      .map(w => w.word);

    const shuffledOptions = shuffleArray(otherWords).slice(0, 3);
    return shuffleArray([...shuffledOptions, currentWord.word]);
  }, [currentWord, words]);

  const handleAnswer = (answer) => {
    if (showFeedback) return;
    setSelectedAnswer(answer);
    setShowFeedback(true);
    if (answer === currentWord?.word) {
      setScore(s => s + 1);
    }
  };

  const handleNext = () => {
    setShowFeedback(false);
    setSelectedAnswer(null);
    if (currentQuestionIndex < shuffledWords.length - 1) {
      setCurrentQuestionIndex(i => i + 1);
    } else {
      // Last question, finish quiz
      setCurrentQuestionIndex(shuffledWords.length);
    }
  };
  
  if (words.length < 4) {
      return (
          <div className="text-center py-16 px-6 bg-slate-800 rounded-xl">
              <h2 className="text-2xl font-semibold text-slate-300">퀴즈를 시작할 수 없습니다</h2>
              <p className="mt-2 text-slate-400">퀴즈를 보려면 최소 4개의 단어가 필요합니다. 단어를 더 추가해주세요!</p>
               <button
                  onClick={onFinish}
                  className="mt-6 py-2 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition-colors"
              >
                  돌아가기
              </button>
          </div>
      );
  }

  if (currentQuestionIndex >= shuffledWords.length && shuffledWords.length > 0) {
    return (
        <div className="text-center py-16 px-6 bg-slate-800 rounded-xl">
            <h2 className="text-3xl font-bold text-slate-100">퀴즈 결과</h2>
            <p className="mt-4 text-xl text-slate-300">
                총 <span className="text-indigo-400 font-bold">{shuffledWords.length}</span> 문제 중 <span className="text-green-400 font-bold">{score}</span>개를 맞혔습니다!
            </p>
            <p className="mt-2 text-lg text-slate-400">
                정답률: {shuffledWords.length > 0 ? ((score / shuffledWords.length) * 100).toFixed(0) : 0}%
            </p>
            <button
                onClick={() => {
                  setCurrentQuestionIndex(0);
                  setScore(0);
                  setSelectedAnswer(null);
                  setShowFeedback(false);
                  setShuffledWords(shuffleArray(words));
                }}
                className="mt-8 mr-2 py-2 px-6 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg shadow-md transition-colors"
            >
                다시 풀기
            </button>
             <button
                onClick={onFinish}
                className="mt-8 py-2 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition-colors"
            >
                단어 목록으로
            </button>
        </div>
    );
  }

  if (!currentWord) {
      return null; // or a loading state
  }

  return (
    <div className="w-full max-w-lg mx-auto bg-slate-800 p-8 rounded-xl shadow-2xl">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">퀴즈</h2>
        <div className="text-lg font-semibold text-slate-300">
            {currentQuestionIndex + 1} / {shuffledWords.length}
        </div>
      </div>

      <div className="bg-slate-900/50 p-6 rounded-lg mb-6">
        <p className="text-lg text-slate-300 text-center">"{currentWord.definition}"</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {options.map(option => {
          let buttonClass = "w-full py-3 px-4 text-white font-semibold rounded-lg shadow-md transition-all duration-200 transform hover:scale-105 ";
          if (showFeedback) {
            if (option === currentWord.word) {
              buttonClass += "bg-green-600";
            } else if (option === selectedAnswer) {
              buttonClass += "bg-red-600";
            } else {
              buttonClass += "bg-slate-600 opacity-60";
            }
          } else {
            buttonClass += "bg-indigo-600 hover:bg-indigo-700";
          }
          return (
            <button key={option} onClick={() => handleAnswer(option)} disabled={showFeedback} className={buttonClass}>
              {option}
            </button>
          );
        })}
      </div>

      {showFeedback && (
        <div className="mt-6 text-center">
           <button onClick={handleNext} className="w-full sm:w-auto py-2 px-8 bg-slate-600 hover:bg-slate-700 text-white font-bold rounded-lg shadow-md transition-colors">
            {currentQuestionIndex < shuffledWords.length - 1 ? '다음' : '결과 보기'}
          </button>
        </div>
      )}
    </div>
  );
};