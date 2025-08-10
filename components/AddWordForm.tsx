import React, { useState, useEffect, useRef } from 'react';
import { LoadingSpinner, UploadIcon, DownloadIcon } from './icons/Icons.tsx';

export const AddWordForm = ({ onAddWord, onFileReadyForImport, onExportWords, onExportWordsCSV, loadingState, error, setError }) => {
    const [word, setWord] = useState('');
    const [definition, setDefinition] = useState('');
    const [example, setExample] = useState('');
    const fileInputRef = useRef(null);

    useEffect(() => {
        // Clear global error when form fields change
        if (error) {
           setError(null);
        }
    }, [word, definition, example, setError]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onAddWord({ word, definition, example });
        // On successful add, the view will change, automatically clearing the form.
        // If there's an error (e.g., duplicate word), the fields will remain populated.
    };

    const handleFileButtonClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target?.result;
            const fileExtension = file.name.split('.').pop()?.toLowerCase();
            
            if (fileExtension === 'json' || file.type === 'application/json') {
                onFileReadyForImport(content, 'json');
            } else if (fileExtension === 'csv' || file.type === 'text/csv') {
                onFileReadyForImport(content, 'csv');
            } else if (fileExtension === 'txt' || file.type === 'text/plain') {
                onFileReadyForImport(content, 'txt');
            } else {
                 setError('.txt, .json 또는 .csv 파일만 업로드할 수 있습니다.');
            }
        };
        reader.onerror = () => {
            setError('파일을 읽는 데 실패했습니다.');
        };
        reader.readAsText(file);
        
        e.target.value = '';
    };

    const handleDownloadSampleCSV = () => {
        const csvHeader = "word,definition,example,isFavorite\n";
        const csvContent = csvHeader + `"benevolent","친절하고 도움이 되는","A benevolent stranger offered to help us with our flat tire.","true"\n` + `"ephemeral","아주 짧은 시간 동안만 지속되는","The beauty of the cherry blossoms is ephemeral.","false"\n`;
        
        const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' }); // Add BOM for Excel compatibility
        const url = URL.createObjectURL(blob);
        
        const linkElement = document.createElement('a');
        linkElement.href = url;
        linkElement.download = 'vocab-sample.csv';
        document.body.appendChild(linkElement);
        linkElement.click();
        document.body.removeChild(linkElement);
        URL.revokeObjectURL(url);
    };

    if (loadingState.active) {
        return (
            <div className="w-full max-w-lg mx-auto bg-slate-800 p-8 rounded-xl shadow-2xl flex flex-col items-center justify-center h-64">
                <LoadingSpinner />
                <p className="mt-4 text-lg text-slate-300">{loadingState.message || '처리 중...'}</p>
            </div>
        );
    }

    return (
        <div className="w-full max-w-lg mx-auto bg-slate-800 p-8 rounded-xl shadow-2xl">
            <h2 className="text-2xl font-bold text-center mb-6">새 단어 추가</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="word-input" className="block text-sm font-medium text-slate-300 mb-1">
                        영어 단어
                    </label>
                    <input
                        id="word-input"
                        type="text"
                        value={word}
                        onChange={(e) => setWord(e.target.value)}
                        placeholder="e.g., benevolent"
                        className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="definition-input" className="block text-sm font-medium text-slate-300 mb-1">
                        뜻 (필수)
                    </label>
                    <textarea
                        id="definition-input"
                        value={definition}
                        onChange={(e) => setDefinition(e.target.value)}
                        placeholder="단어의 뜻을 입력해주세요."
                        rows={3}
                        className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                        required
                    />
                </div>

                 <div>
                    <label htmlFor="example-input" className="block text-sm font-medium text-slate-300 mb-1">
                        예문 (선택 사항)
                    </label>
                    <textarea
                        id="example-input"
                        value={example}
                        onChange={(e) => setExample(e.target.value)}
                        placeholder="예문을 입력해주세요."
                        rows={3}
                        className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    />
                </div>

                <button
                    type="submit"
                    className="w-full flex justify-center items-center gap-2 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed text-white font-bold rounded-lg shadow-md transition-all duration-300 transform hover:scale-105"
                    disabled={!word.trim() || !definition.trim()}
                >
                    단어장에 추가
                </button>
            </form>

            <div className="flex items-center my-6">
                <div className="flex-grow border-t border-slate-700"></div>
                <span className="flex-shrink mx-4 text-slate-400">또는</span>
                <div className="flex-grow border-t border-slate-700"></div>
            </div>

            <div className="space-y-3">
                 <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".txt,.json,.csv"
                    disabled={loadingState.active}
                />
                <button
                    onClick={handleFileButtonClick}
                    className="w-full flex justify-center items-center gap-3 py-3 px-4 bg-slate-600 hover:bg-slate-700 disabled:bg-slate-500 disabled:cursor-not-allowed text-white font-bold rounded-lg shadow-md transition-all duration-300"
                    disabled={loadingState.active}
                >
                    <UploadIcon />
                    <span>파일에서 단어 가져오기</span>
                </button>
                <button
                    onClick={onExportWords}
                    className="w-full flex justify-center items-center gap-3 py-3 px-4 bg-slate-600/50 hover:bg-slate-700/70 disabled:bg-slate-500 disabled:cursor-not-allowed text-white font-bold rounded-lg shadow-md transition-all duration-300 border border-slate-600"
                    disabled={loadingState.active}
                >
                    <DownloadIcon />
                    <span>단어장 내보내기 (.json)</span>
                </button>
                 <button
                    onClick={onExportWordsCSV}
                    className="w-full flex justify-center items-center gap-3 py-3 px-4 bg-slate-600/50 hover:bg-slate-700/70 disabled:bg-slate-500 disabled:cursor-not-allowed text-white font-bold rounded-lg shadow-md transition-all duration-300 border border-slate-600"
                    disabled={loadingState.active}
                >
                    <DownloadIcon />
                    <span>단어장 내보내기 (.csv)</span>
                </button>
                <button
                    onClick={handleDownloadSampleCSV}
                    className="w-full flex justify-center items-center gap-3 py-2 px-4 bg-slate-700/50 hover:bg-slate-700/80 text-sm text-slate-300 font-medium rounded-lg shadow-sm transition-all duration-300 border border-slate-600"
                    disabled={loadingState.active}
                >
                    <DownloadIcon />
                    <span>샘플 CSV 파일 다운로드</span>
                </button>
                
                 <div className="text-center pt-2">
                    <p className="text-xs text-slate-400">.txt: 단어 목록만 가져와 추가합니다 (뜻/예문 직접 입력)</p>
                    <p className="text-xs text-slate-400 mt-1">.csv/.json: 바꾸기 또는 추가하기 옵션 선택</p>
                    <p className="text-xs text-slate-500 mt-1">샘플 CSV 파일을 다운로드하여 형식을 확인하세요.</p>
                 </div>
            </div>

            {error && (
                 <div className="mt-4 p-3 bg-red-500/20 text-red-300 border border-red-500/30 rounded-lg text-center">
                    {error}
                </div>
            )}
        </div>
    );
};