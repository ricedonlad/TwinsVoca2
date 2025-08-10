import React, { useState, useMemo } from 'react';
import { TrashIcon, SettingsIcon, CheckIcon, XCircleIcon, StarIcon, PlayIcon, PencilIcon } from './icons/Icons.tsx';

const WordCard = ({ word, onDelete, onToggleFavorite, onEdit }) => {
    return (
        <div className="bg-slate-800 p-5 rounded-xl shadow-lg transition-transform transform hover:-translate-y-1 hover:shadow-indigo-500/20 relative">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-xl font-bold text-indigo-400">{word.word}</h3>
                    <p className="mt-1 text-slate-300">{word.definition}</p>
                </div>
                <div className="flex items-center gap-1">
                     <button
                        onClick={() => onToggleFavorite(word.id)}
                        className={`p-2 rounded-full transition-colors ${word.isFavorite ? 'text-yellow-400 hover:text-yellow-300' : 'text-slate-500 hover:text-yellow-400'} hover:bg-slate-700`}
                        aria-label="즐겨찾기"
                    >
                        <StarIcon filled={!!word.isFavorite} />
                    </button>
                    <button
                        onClick={() => onEdit(word)}
                        className="p-2 text-slate-500 hover:text-indigo-400 hover:bg-slate-700 rounded-full transition-colors"
                        aria-label="단어 수정"
                    >
                        <PencilIcon />
                    </button>
                    <button
                        onClick={() => onDelete(word)}
                        className="p-2 text-slate-500 hover:text-red-400 hover:bg-slate-700 rounded-full transition-colors"
                        aria-label="단어 삭제"
                    >
                        <TrashIcon />
                    </button>
                </div>
            </div>
            <p className="mt-3 text-sm text-slate-400 italic bg-slate-900/50 p-3 rounded-md">
                "{word.example}"
            </p>
        </div>
    );
};

const DayCard = ({ dayNumber, wordsInDay, isCompleted, onToggleCompletion, onStartDay }) => {
    const favoriteWordsInDay = useMemo(() => wordsInDay.filter(w => w.isFavorite), [wordsInDay]);
    const hasFavorites = favoriteWordsInDay.length > 0;
    const hasWords = wordsInDay.length > 0;

    return (
        <div 
            className={`bg-slate-800/80 rounded-xl border-l-4 ${isCompleted ? 'border-green-500' : 'border-slate-700'} overflow-hidden transition-all duration-300 ${hasWords ? 'hover:bg-slate-700/80 cursor-pointer' : 'cursor-default'}`}
            onClick={() => hasWords && onStartDay(wordsInDay, { dayNumber })}
        >
            <div className="flex items-center p-3 gap-3">
                 <button
                    onClick={(e) => { e.stopPropagation(); onToggleCompletion(dayNumber); }}
                    className={`p-2 rounded-full transition-colors ${isCompleted ? 'bg-green-600/30 text-green-400 hover:bg-green-600/50' : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'}`}
                    aria-label={isCompleted ? '학습 완료 취소' : '학습 완료로 표시'}
                >
                    <CheckIcon />
                </button>
                
                <div className="flex-grow text-left">
                    <h3 className={`text-xl font-bold text-slate-200`}>
                        Day {dayNumber}
                    </h3>
                    <span className="text-sm font-normal text-slate-400">{wordsInDay.length} words</span>
                </div>

                <div className="flex items-center gap-1 sm:gap-2">
                     <button
                        onClick={(e) => { e.stopPropagation(); onStartDay(favoriteWordsInDay, { dayNumber, isFavoritesOnly: true }); }}
                        disabled={!hasFavorites}
                        className={`p-2 rounded-full transition-colors ${hasFavorites ? 'text-yellow-400 hover:bg-yellow-400/10' : 'text-slate-600 cursor-not-allowed'}`}
                        aria-label="이 날의 즐겨찾기 단어 학습"
                    >
                        <StarIcon filled={hasFavorites} />
                    </button>
                </div>
            </div>
        </div>
    );
};

// Distributes an array of items into a specified number of 'days' or chunks,
// ensuring the most even distribution possible.
const distributeWords = (arr, days) => {
    const groups = Array.from({ length: days }, () => []);
    if (days <= 0 || arr.length === 0) {
        return groups;
    }

    const baseSize = Math.floor(arr.length / days);
    const remainder = arr.length % days;
    let currentWordIndex = 0;

    for (let i = 0; i < days; i++) {
        // The first `remainder` groups get one extra item.
        const chunkSize = baseSize + (i < remainder ? 1 : 0);
        groups[i] = arr.slice(currentWordIndex, currentWordIndex + chunkSize);
        currentWordIndex += chunkSize;
    }
    
    return groups;
};

export const Schedule = ({ words, onDeleteWord, onToggleFavorite, onEditWord, totalStudyDays, setTotalStudyDays, completedDays, onToggleDayCompletion, onResetCompletion, onStartDay, lastStudiedInfo }) => {
    const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
    
    const allDailyGroups = useMemo(() => 
        distributeWords(words, totalStudyDays)
            .map((group, index) => ({
                dayNumber: index + 1,
                words: group,
                hasFavorites: group.some(w => w.isFavorite)
            })), 
        [words, totalStudyDays]
    );

    const lastStudiedGroup = useMemo(() => {
        if (!lastStudiedInfo) return null;
        const group = allDailyGroups.find(g => g.dayNumber === lastStudiedInfo.day);
        if (!group || group.words.length === 0) return null;
        // Ensure the wordId still exists in the group
        if (!group.words.some(w => w.id === lastStudiedInfo.wordId)) return null;
        return group;
    }, [allDailyGroups, lastStudiedInfo]);

    const groupsToDisplay = useMemo(() => {
        if (!showFavoritesOnly) return allDailyGroups;
        return allDailyGroups.filter(group => group.hasFavorites);
    }, [allDailyGroups, showFavoritesOnly]);


    if (words.length === 0) {
        return (
            <div className="text-center py-16 px-6 bg-slate-800 rounded-xl">
                <h2 className="text-2xl font-semibold text-slate-300">단어장이 비어있습니다</h2>
                <p className="mt-2 text-slate-400">'단어 추가' 탭에서 새로운 단어를 추가해보세요!</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {lastStudiedGroup && (
                <div className="bg-gradient-to-r from-purple-500 to-indigo-600 p-4 rounded-xl shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div>
                        <h3 className="text-lg font-bold text-white">마지막 학습으로 이동</h3>
                        <p className="text-sm text-purple-200">Day {lastStudiedGroup.dayNumber} ({lastStudiedGroup.words.length} 단어) 학습을 이어서 진행합니다.</p>
                    </div>
                    <button
                        onClick={() => onStartDay(lastStudiedGroup.words, { dayNumber: lastStudiedInfo.day, initialWordId: lastStudiedInfo.wordId })}
                        className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg transition-colors w-full sm:w-auto justify-center"
                    >
                        <PlayIcon />
                        <span>이어서 학습</span>
                    </button>
                </div>
            )}
             <div className="bg-slate-800 p-4 rounded-xl shadow-lg flex flex-col sm:flex-row items-center gap-4 flex-wrap">
                <div className="flex items-center text-slate-300">
                    <SettingsIcon className="mr-2" />
                    <label htmlFor="total-study-days" className="font-semibold whitespace-nowrap">총 학습일:</label>
                </div>
                <input 
                    id="total-study-days"
                    type="number"
                    min="1"
                    value={totalStudyDays}
                    onChange={e => setTotalStudyDays(Number(e.target.value))}
                    className="w-24 px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                />
                <div className="w-full sm:w-auto border-t sm:border-t-0 sm:border-l border-slate-700 my-2 sm:my-0 sm:mx-2 h-0 sm:h-auto"></div>
                 <div className="flex items-center">
                    <label htmlFor="favorites-toggle" className="font-semibold text-slate-300 whitespace-nowrap mr-3">즐겨찾기만 보기:</label>
                    <button
                        id="favorites-toggle"
                        onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                        className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${showFavoritesOnly ? 'bg-indigo-600' : 'bg-slate-700'}`}
                        aria-pressed={showFavoritesOnly}
                    >
                        <span
                            className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${showFavoritesOnly ? 'translate-x-6' : 'translate-x-1'}`}
                        />
                    </button>
                </div>

                <div className="flex-grow"></div>
                
                {completedDays.length > 0 && !showFavoritesOnly && (
                     <button
                        onClick={onResetCompletion}
                        className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 bg-slate-700 text-slate-300 hover:bg-red-500/30 hover:text-red-300 w-full sm:w-auto"
                        aria-label="학습 기록 초기화"
                    >
                        <XCircleIcon />
                        <span>기록 초기화</span>
                    </button>
                )}
            </div>
            
            <div className="space-y-3">
            {groupsToDisplay.map((group) => {
                const isCompleted = completedDays.includes(group.dayNumber);

                return (
                    <DayCard
                        key={`day-${group.dayNumber}`}
                        dayNumber={group.dayNumber}
                        wordsInDay={group.words}
                        isCompleted={isCompleted}
                        onToggleCompletion={onToggleDayCompletion}
                        onStartDay={onStartDay}
                    />
                );
            })}
            {groupsToDisplay.length === 0 && showFavoritesOnly && (
                <div className="text-center py-10 px-6 bg-slate-800/50 rounded-xl">
                    <h2 className="text-xl font-semibold text-slate-300">즐겨찾기한 단어가 없습니다</h2>
                    <p className="mt-2 text-slate-400">단어에 별표를 눌러 즐겨찾기를 추가해보세요.</p>
                </div>
            )}
            </div>
        </div>
    );
};

export const SearchResults = ({ words, onDeleteWord, onToggleFavorite, onEditWord, searchQuery }) => {
    if (!searchQuery) {
        return (
            <div className="text-center py-16 px-6 bg-slate-800 rounded-xl">
                <h2 className="text-2xl font-semibold text-slate-300">검색어를 입력하세요</h2>
                <p className="mt-2 text-slate-400">학습한 단어를 찾아 복습할 수 있습니다.</p>
            </div>
        );
    }
    
    if (words.length === 0) {
        return (
            <div className="text-center py-16 px-6 bg-slate-800 rounded-xl">
                <h2 className="text-2xl font-semibold text-slate-300">검색 결과가 없습니다</h2>
                <p className="mt-2 text-slate-400">"{searchQuery}"에 해당하는 단어를 찾을 수 없습니다.</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {words.map(word => (
                <WordCard key={word.id} word={word} onDelete={onDeleteWord} onToggleFavorite={onToggleFavorite} onEdit={onEditWord} />
            ))}
        </div>
    );
};