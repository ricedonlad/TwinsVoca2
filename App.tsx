

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { AddWordForm } from './components/AddWordForm.tsx';
import { Schedule, SearchResults } from './components/WordList.tsx';
import { Quiz } from './components/Quiz.tsx';
import { Header } from './components/Header.tsx';
import { Flashcard } from './components/Flashcard.tsx';
import { useLocalStorage } from './hooks/useLocalStorage.ts';
import { EditWordModal } from './components/EditWordModal.tsx';
import { Word } from './types.ts';

// A robust CSV parser that handles quoted fields, escaped quotes, and newlines within fields.
function parseCSV(csvText) {
    const rows = [];
    if (!csvText || csvText.trim() === '') {
        return rows;
    }

    let currentRow = [];
    let field = '';
    let inQuotes = false;
    
    // Normalize line endings and add a sentinel newline to simplify parsing the end of the file.
    const normalizedCsv = csvText.trim().replace(/\r\n/g, '\n').replace(/\r/g, '\n') + '\n';

    for (let i = 0; i < normalizedCsv.length; i++) {
        const char = normalizedCsv[i];

        if (inQuotes) {
            if (char === '"') {
                // Check for an escaped quote ("")
                if (i + 1 < normalizedCsv.length && normalizedCsv[i + 1] === '"') {
                    field += '"';
                    i++; // Skip the next quote
                } else {
                    inQuotes = false;
                }
            } else {
                field += char;
            }
        } else { // Not in quotes
            switch (char) {
                case ',':
                    currentRow.push(field);
                    field = '';
                    break;
                case '\n':
                    currentRow.push(field);
                    rows.push(currentRow);
                    currentRow = [];
                    field = '';
                    break;
                case '"':
                    // A quote should only appear at the start of a field.
                    if (field === '') {
                        inQuotes = true;
                    } else {
                        // Malformed CSV: quote in the middle of an unquoted field. Treat it as a literal character.
                        field += char;
                    }
                    break;
                default:
                    field += char;
            }
        }
    }
    
    // The sentinel newline ensures the last row is always added.
    // Filter out any trailing empty rows that might result from multiple newlines at the end.
    return rows.filter(row => row.length > 1 || (row.length === 1 && row[0] !== ''));
}


// Helper function to convert vocabulary words to a CSV string
function convertToCSV(words: Word[]) {
    const header = ['word', 'definition', 'example', 'isFavorite'];
    const rows = words.map(word => {
        const rowData = [word.word, word.definition, word.example, word.isFavorite ? 'true' : 'false'];
        return rowData.map(value => {
            const strValue = String(value);
            // If value contains a comma, a quote, or a newline, wrap it in double quotes.
            // Also, double up any existing double quotes within the value.
            if (strValue.includes(',') || strValue.includes('"') || strValue.includes('\n')) {
                return `"${strValue.replace(/"/g, '""')}"`;
            }
            return strValue;
        }).join(',');
    });
    return [header.join(','), ...rows].join('\r\n');
}

const ConfirmationModal = ({ message, onConfirm, onCancel }) => {
    // Add a keydown listener to handle Escape key
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                onCancel();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onCancel]);

    return (
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-fade-in-fast">
        <div className="bg-slate-800 rounded-xl shadow-2xl p-6 w-full max-w-md text-center" role="alertdialog" aria-modal="true" aria-labelledby="dialog-message">
          <p id="dialog-message" className="text-lg text-slate-200 mb-6">{message}</p>
          <div className="flex justify-center gap-4">
            <button
              onClick={onCancel}
              className="px-6 py-2 bg-slate-600 hover:bg-slate-700 text-white font-bold rounded-lg shadow-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-slate-500"
            >
              취소
            </button>
            <button
              onClick={onConfirm}
              className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-red-500"
              autoFocus
            >
              확인
            </button>
          </div>
        </div>
      </div>
    );
};

const ImportModeModal = ({ fileType, onConfirm, onCancel }) => {
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                onCancel();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onCancel]);

    return (
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-fade-in-fast">
        <div className="bg-slate-800 rounded-xl shadow-2xl p-6 w-full max-w-md text-center" role="alertdialog" aria-modal="true" aria-labelledby="dialog-message">
          <h2 id="dialog-message" className="text-xl font-bold text-slate-100 mb-2">{fileType} 파일 가져오기</h2>
          <p className="text-sm text-slate-400 mb-6">기존 단어 목록을 바꾸거나, 파일의 단어를 목록에 추가할 수 있습니다.</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button
              onClick={() => onConfirm('replace')}
              className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-red-500"
            >
              바꾸기
            </button>
            <button
              onClick={() => onConfirm('append')}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-indigo-500"
            >
              추가하기
            </button>
            <button
              onClick={onCancel}
              className="order-first sm:order-none px-6 py-2 bg-slate-600 hover:bg-slate-700 text-white font-bold rounded-lg shadow-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-slate-500"
            >
              취소
            </button>
          </div>
           <p className="text-xs text-slate-500 mt-4">`바꾸기`는 현재 단어장을 완전히 대체합니다.</p>
        </div>
      </div>
    );
};


// Add styles for the modal animation
const modalStyle = document.createElement('style');
modalStyle.innerHTML = `
  @keyframes fade-in-fast {
    from { opacity: 0; transform: scale(0.95); }
    to { opacity: 1; transform: scale(1); }
  }
  .animate-fade-in-fast {
    animation: fade-in-fast 0.2s ease-out forwards;
  }
`;
document.head.appendChild(modalStyle);

interface FlashcardOptions {
  dayNumber?: number;
  initialWordId?: string;
  isFavoritesOnly?: boolean;
}

function App() {
  const [words, setWords] = useLocalStorage<Word[]>('vocab-words', []);
  const [view, setView] = useState('schedule');
  const [loadingState, setLoadingState] = useState({ active: false, message: null });
  const [error, setError] = useState(null);
  const [totalStudyDays, setTotalStudyDays] = useLocalStorage('vocab-total-study-days', 30);
  const [completedDays, setCompletedDays] = useLocalStorage('vocab-completed-days', []);
  const [searchQuery, setSearchQuery] = useState('');
  const [flashcardSession, setFlashcardSession] = useState<{
    wordIds: string[];
    initialCount: number;
    dayNumber?: number;
    initialWordId?: string;
    isFavoritesOnly?: boolean;
  } | null>(null);
  const [confirmation, setConfirmation] = useState(null);
  const [lastStudiedInfo, setLastStudiedInfo] = useLocalStorage('vocab-last-studied-info', null);
  const [flashcardMode, setFlashcardMode] = useLocalStorage('vocab-flashcard-mode', 'definitionFirst');
  const [fontSize, setFontSize] = useLocalStorage('vocab-font-size', 'base');
  const [editingWord, setEditingWord] = useState<Word | null>(null);
  const [importOptions, setImportOptions] = useState(null);


 const handleAddWord = useCallback((newWordData) => {
    const { word, definition, example } = newWordData;
    const trimmedWord = word.trim();

    if (!trimmedWord || !definition.trim()) {
        setError('단어와 뜻을 모두 입력해주세요.');
        return;
    }
    if (words.some(w => w.word.toLowerCase() === trimmedWord.toLowerCase())) {
        setError(`'${trimmedWord}'은(는) 이미 추가된 단어입니다.`);
        return;
    }

    setError(null);
    const newWord: Word = {
        id: new Date().toISOString(),
        word: trimmedWord,
        definition: definition.trim(),
        example: example.trim(),
        isFavorite: false,
    };
    setWords(prevWords => [...prevWords, newWord]);
    setView('schedule'); // Switch to schedule view on successful add
  }, [words, setWords]);


  const handleAddWordsFromFile = useCallback((wordsFromFile) => {
    setLoadingState({ active: true, message: '파일 처리 중...' });
    setError(null);

    const wordsToProcess = wordsFromFile.map(w => w.trim()).filter(Boolean);
    const existingWords = new Set(words.map(w => w.word.toLowerCase()));
    
    const newWords: Word[] = [];
    const duplicateWords: string[] = [];

    for (const word of wordsToProcess) {
        if (existingWords.has(word.toLowerCase())) {
            duplicateWords.push(word);
        } else {
            newWords.push({
                id: `${new Date().toISOString()}-txt-${word}-${newWords.length}`,
                word,
                definition: '',
                example: '',
                isFavorite: false,
            });
            existingWords.add(word.toLowerCase()); // Handle duplicates within the file itself
        }
    }

    if (newWords.length > 0) {
      setWords(prev => [...prev, ...newWords]);
    }
    
    setLoadingState({ active: false, message: null });
    setView('schedule');

    if (newWords.length > 0 || duplicateWords.length > 0) {
        setTimeout(() => {
            let message = `${newWords.length}개의 새로운 단어를 추가했습니다.`;
            if (duplicateWords.length > 0) {
                message += `\n${duplicateWords.length}개의 중복된 단어는 건너뛰었습니다.`;
            }
            alert(message);
        }, 300);
    }
  }, [words, setWords]);
  
  const handleFileReadyForImport = useCallback((content, type) => {
    setError(null);
    if (type === 'txt') {
        const wordsFromFile = content.split(/\r?\n/).filter(line => line.trim() !== '');
        if (wordsFromFile.length > 0) {
            handleAddWordsFromFile(wordsFromFile);
        } else {
            setError('파일에 추가할 단어가 없습니다.');
        }
    } else {
        setImportOptions({ content, type });
    }
  }, [handleAddWordsFromFile]);

  const handleAddWordsFromJSON = useCallback((jsonContent, mode) => {
    setError(null);
    try {
      const parsedData = JSON.parse(jsonContent);
      if (!Array.isArray(parsedData)) {
        throw new Error("JSON 파일은 단어 객체의 배열이어야 합니다.");
      }
      setLoadingState({ active: true, message: 'JSON 파일 처리 중...' });
      
      const wordsToProcess: Word[] = [];
      const failedEntries = [];

      for (const [index, item] of parsedData.entries()) {
        const word = (item.word || '').trim();
        const definition = (item.definition || '').trim();
        const example = (item.example || '').trim();

        if (!word && !definition && !example) {
          failedEntries.push(index + 1);
          continue;
        }

        wordsToProcess.push({
          id: `${new Date().toISOString()}-json-${index}`,
          word: word,
          definition: definition,
          example: example,
          isFavorite: typeof item.isFavorite === 'boolean' ? item.isFavorite : false,
        });
      }

      if (mode === 'replace') {
          setWords(wordsToProcess);
          if (wordsToProcess.length > 0) setLastStudiedInfo(null);
      } else {
          if (wordsToProcess.length > 0) setWords(prev => [...prev, ...wordsToProcess]);
      }
      
      setLoadingState({ active: false, message: null });
      setView('schedule');

      const messageParts = [];
      if (mode === 'replace') {
          messageParts.push(`${wordsToProcess.length}개의 단어로 목록을 교체했습니다.`);
      } else {
          messageParts.push(`${wordsToProcess.length}개의 단어를 추가했습니다.`);
      }
      if (failedEntries.length > 0) {
        messageParts.push(`필수 정보가 없어 ${failedEntries.length}개 항목을 건너뛰었습니다.`);
      }
      if (messageParts.length > 0) {
          setTimeout(() => { alert(messageParts.join('\n')); }, 300);
      }
      
    } catch(e) {
      console.error(e);
      setError(e instanceof SyntaxError ? "유효하지 않은 JSON 형식입니다." : e.message);
      setLoadingState({ active: false, message: null });
    }
  }, [setWords, setLastStudiedInfo]);

  const handleAddWordsFromCSV = useCallback((csvContent, mode) => {
    setError(null);
    try {
      const dataRows = parseCSV(csvContent);

      if (dataRows.length === 0) {
        throw new Error("CSV 파일에 데이터가 없습니다.");
      }
      
      const header = dataRows.shift().map(h => h.trim().toLowerCase());
      const wordIndex = header.indexOf('word');
      const definitionIndex = header.indexOf('definition');
      const exampleIndex = header.indexOf('example');
      const isFavoriteIndex = header.indexOf('isfavorite');

      if (wordIndex === -1 && definitionIndex === -1 && exampleIndex === -1) {
        throw new Error("CSV 파일 헤더에 'word', 'definition', 또는 'example' 열 중 하나 이상이 포함되어야 합니다.");
      }

      setLoadingState({ active: true, message: 'CSV 파일 처리 중...' });
      
      const newWords: Word[] = [];
      const failedRows = [];
      
      for (const [i, values] of dataRows.entries()) {
          const originalRowNumber = i + 2;

          const word = wordIndex > -1 ? (values[wordIndex] || '').trim() : '';
          const definition = definitionIndex > -1 ? (values[definitionIndex] || '').trim() : '';
          const example = exampleIndex > -1 ? (values[exampleIndex] || '').trim() : '';
          
          if (!word && !definition && !example) {
            failedRows.push(originalRowNumber);
            continue;
          }

          newWords.push({
              id: `${new Date().toISOString()}-csv-${i}`,
              word,
              definition,
              example,
              isFavorite: isFavoriteIndex > -1 ? (values[isFavoriteIndex] || '').trim().toLowerCase() === 'true' : false
          });
      }

      if (mode === 'replace') {
        setWords(newWords);
        if (newWords.length > 0) setLastStudiedInfo(null);
      } else {
        if (newWords.length > 0) setWords(prev => [...prev, ...newWords]);
      }

      setLoadingState({ active: false, message: null });
      setView('schedule');

      const messageParts = [];
      if (mode === 'replace') {
          messageParts.push(`${newWords.length}개의 단어로 목록을 교체했습니다.`);
      } else {
          messageParts.push(`${newWords.length}개의 단어를 추가했습니다.`);
      }
      if (failedRows.length > 0) {
          messageParts.push(`필수 정보가 없어 ${failedRows.length}개 행을 건너뛰었습니다 (행 번호: ${failedRows.join(', ')})`);
      }
      if (messageParts.length > 0) {
        setTimeout(() => { alert(messageParts.join('\n')); }, 300);
      }
    } catch (e) {
      console.error(e);
      setError(e.message || "CSV 파일 처리 중 오류가 발생했습니다.");
    } finally {
        setLoadingState({ active: false, message: null });
    }
  }, [setWords, setLastStudiedInfo]);


  const handleExportWords = useCallback(() => {
    if (words.length === 0) {
        alert("내보낼 단어가 없습니다.");
        return;
    }
    const dataStr = JSON.stringify(words, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const linkElement = document.createElement('a');
    linkElement.href = url;
    linkElement.download = 'vocab-export.json';
    document.body.appendChild(linkElement);
    linkElement.click();
    document.body.removeChild(linkElement);
    URL.revokeObjectURL(url);
  }, [words]);
  
  const handleExportWordsCSV = useCallback(() => {
    if (words.length === 0) {
        alert("내보낼 단어가 없습니다.");
        return;
    }
    const csvContent = convertToCSV(words);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const linkElement = document.createElement('a');
    linkElement.href = url;
    linkElement.download = 'vocab-export.csv';
    document.body.appendChild(linkElement);
    linkElement.click();
    document.body.removeChild(linkElement);
    URL.revokeObjectURL(url);
  }, [words]);

  const handleDeleteWord = useCallback((id: string) => {
    setWords(prevWords => prevWords.filter(w => w.id !== id));
  }, [setWords]);
  
  const handleDeleteRequest = useCallback((wordToDelete: Word) => {
      if (!wordToDelete) return;
      setConfirmation({
          message: `'${wordToDelete.word}' 단어를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.`,
          onConfirm: () => {
              handleDeleteWord(wordToDelete.id);
              setConfirmation(null);
          },
          onCancel: () => setConfirmation(null),
      });
  }, [handleDeleteWord]);


  const handleToggleFavorite = useCallback((id: string) => {
    setWords(prevWords =>
        prevWords.map(word =>
            word.id === id ? { ...word, isFavorite: !word.isFavorite } : word
        )
    );
  }, [setWords]);

  const handleStartEdit = (wordToEdit: Word) => {
    setEditingWord(wordToEdit);
  };

  const handleCancelEdit = () => {
    setEditingWord(null);
  };

  const handleUpdateWord = useCallback((updatedWord: Word) => {
    setWords(prevWords =>
      prevWords.map(w => (w.id === updatedWord.id ? updatedWord : w))
    );
    setEditingWord(null);
  }, [setWords]);


  const handleSetTotalStudyDays = useCallback((count: number) => {
    const newCount = Math.max(1, count);
    setTotalStudyDays(newCount);
    setCompletedDays([]); 
    setLastStudiedInfo(null);
  }, [setTotalStudyDays, setCompletedDays, setLastStudiedInfo]);

  const handleToggleDayCompletion = useCallback((dayNumber: number) => {
    setCompletedDays(prev => {
        const isCompleted = prev.includes(dayNumber);
        if (isCompleted) {
            return prev.filter(d => d !== dayNumber);
        } else {
            return [...prev, dayNumber].sort((a,b) => a - b);
        }
    });
  }, [setCompletedDays]);

  const handleResetCompletion = useCallback(() => {
    setCompletedDays([]);
  }, [setCompletedDays]);

  const handleStartFlashcards = useCallback((wordsToReview: Word[], options: FlashcardOptions = {}) => {
      if (wordsToReview && wordsToReview.length > 0) {
        setFlashcardSession({
            wordIds: wordsToReview.map(w => w.id),
            initialCount: wordsToReview.length,
            dayNumber: options.dayNumber,
            initialWordId: options.initialWordId,
            isFavoritesOnly: !!options.isFavoritesOnly,
        });
        if (options.dayNumber) {
            setLastStudiedInfo({ day: options.dayNumber, wordId: options.initialWordId || wordsToReview[0].id });
        }
      }
  }, [setLastStudiedInfo]);

  const handleFlashcardWordChange = useCallback((dayNumber: number, wordId: string) => {
      setLastStudiedInfo({ day: dayNumber, wordId });
  }, [setLastStudiedInfo]);

  const handleFinishFlashcards = useCallback(() => {
      setFlashcardSession(null);
  }, []);

  const changeView = useCallback((targetView: string) => {
    setFlashcardSession(null);
    if(targetView !== 'search') {
        setSearchQuery('');
    }
    setView(targetView);
  }, []);

  const handleImportConfirm = (mode: 'replace' | 'append') => {
    if (!importOptions) return;
    const { content, type } = importOptions;
    if (type === 'csv') {
      handleAddWordsFromCSV(content, mode);
    } else if (type === 'json') {
      handleAddWordsFromJSON(content, mode);
    }
    setImportOptions(null);
  };

  const filteredWords = useMemo(() => {
      if (!searchQuery) return [];
      return words.filter(word => 
          word.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
          word.definition.toLowerCase().includes(searchQuery.toLowerCase())
      );
  }, [words, searchQuery]);


  const renderContent = () => {
    if (flashcardSession) {
        const wordsById = new Map(words.map(w => [w.id, w]));
        let wordsForCurrentSession = flashcardSession.wordIds
            .map(id => wordsById.get(id))
            .filter((w): w is Word => w !== undefined);
        
        // If it's a favorites-only session, filter out words that are no longer favorites.
        if (flashcardSession.isFavoritesOnly) {
            wordsForCurrentSession = wordsForCurrentSession.filter(w => w.isFavorite);
        }
            
        return <Flashcard 
                  wordsForSession={wordsForCurrentSession} 
                  dayNumber={flashcardSession.dayNumber}
                  initialWordId={flashcardSession.initialWordId}
                  onFinish={handleFinishFlashcards}
                  onToggleFavorite={handleToggleFavorite}
                  flashcardMode={flashcardMode}
                  onToggleMode={() => setFlashcardMode(prev => prev === 'definitionFirst' ? 'wordFirst' : 'definitionFirst')}
                  onWordChange={handleFlashcardWordChange}
                  fontSize={fontSize}
                  onFontSizeChange={setFontSize}
                  onEditWord={handleStartEdit}
                  onDeleteRequest={handleDeleteRequest}
                  sessionFinishedCount={flashcardSession.initialCount}
               />;
    }

    switch (view) {
      case 'add':
        return <AddWordForm 
                  onAddWord={handleAddWord} 
                  onFileReadyForImport={handleFileReadyForImport}
                  onExportWords={handleExportWords}
                  onExportWordsCSV={handleExportWordsCSV}
                  loadingState={loadingState} 
                  error={error} 
                  setError={setError} 
                />;
      case 'quiz':
        return <Quiz words={words} onFinish={() => setView('schedule')} />;
      case 'search':
        return <SearchResults
                  words={filteredWords}
                  onDeleteWord={handleDeleteRequest}
                  onToggleFavorite={handleToggleFavorite}
                  onEditWord={handleStartEdit}
                  searchQuery={searchQuery}
                />;
      case 'schedule':
      default:
        return <Schedule 
                  words={words} 
                  onDeleteWord={handleDeleteRequest}
                  onToggleFavorite={handleToggleFavorite}
                  onEditWord={handleStartEdit}
                  totalStudyDays={totalStudyDays}
                  setTotalStudyDays={handleSetTotalStudyDays}
                  completedDays={completedDays}
                  onToggleDayCompletion={handleToggleDayCompletion}
                  onResetCompletion={handleResetCompletion}
                  onStartDay={handleStartFlashcards}
                  lastStudiedInfo={lastStudiedInfo}
                />;
    }
  };
  
  const containerWidthClass = flashcardSession ? 'max-w-3xl' : 'max-w-2xl';

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center">
      <div className={`w-full ${containerWidthClass} mx-auto p-4 sm:p-6 transition-all duration-300 ease-in-out`}>
        <Header 
            currentView={view} 
            setView={changeView} 
            hasWords={words.length > 0}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
        />
        <main className="mt-6">
          {renderContent()}
        </main>
        {confirmation && (
          <ConfirmationModal
            message={confirmation.message}
            onConfirm={confirmation.onConfirm}
            onCancel={confirmation.onCancel}
          />
        )}
        {editingWord && (
          <EditWordModal
            word={editingWord}
            onSave={handleUpdateWord}
            onCancel={handleCancelEdit}
          />
        )}
        {importOptions && (
            <ImportModeModal
              fileType={importOptions.type.toUpperCase()}
              onConfirm={handleImportConfirm}
              onCancel={() => setImportOptions(null)}
            />
        )}
      </div>
    </div>
  );
}

export default App;