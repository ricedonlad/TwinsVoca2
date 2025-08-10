import React, { useState, useEffect } from 'react';

export const EditWordModal = ({ word, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    word: word.word,
    definition: word.definition,
    example: word.example,
  });

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.word.trim() || !formData.definition.trim()) {
      // Basic validation to prevent saving empty required fields
      return;
    }
    onSave({
      ...word,
      word: formData.word.trim(),
      definition: formData.definition.trim(),
      example: formData.example.trim(),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-fade-in-fast" onMouseDown={onCancel}>
      <div className="bg-slate-800 rounded-xl shadow-2xl p-6 w-full max-w-lg text-left" role="dialog" aria-modal="true" aria-labelledby="edit-word-title" onMouseDown={e => e.stopPropagation()}>
        <h2 id="edit-word-title" className="text-2xl font-bold text-slate-100 mb-6">단어 수정</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="edit-word" className="block text-sm font-medium text-slate-300 mb-1">단어</label>
            <input
              id="edit-word"
              name="word"
              type="text"
              value={formData.word}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              required
              autoFocus
            />
          </div>
          <div>
            <label htmlFor="edit-definition" className="block text-sm font-medium text-slate-300 mb-1">뜻</label>
            <textarea
              id="edit-definition"
              name="definition"
              value={formData.definition}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              required
            />
          </div>
          <div>
            <label htmlFor="edit-example" className="block text-sm font-medium text-slate-300 mb-1">예문 (선택 사항)</label>
            <textarea
              id="edit-example"
              name="example"
              value={formData.example}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 bg-slate-600 hover:bg-slate-700 text-white font-bold rounded-lg shadow-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-slate-500"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-indigo-500"
            >
              저장
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};