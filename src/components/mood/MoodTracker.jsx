import React, { useState, useEffect } from 'react';
import { Smile, Heart, Sparkles, Tag, Check, MessageSquareHeart, Info } from 'lucide-react';
import { useHealth } from '../../context/HealthContext';
import { MOODS, MOOD_TAGS } from '../../data/defaultFoods';

export default function MoodTracker() {
  const { currentDayData, updateMood } = useHealth();
  const mood = currentDayData.mood || { moodKey: null, note: '', tags: [] };

  const [selectedMood, setSelectedMood] = useState(mood.moodKey);
  const [selectedTags, setSelectedTags] = useState(mood.tags || []);
  const [gratitudeNote, setGratitudeNote] = useState(mood.note || '');

  useEffect(() => {
    setSelectedMood(mood.moodKey);
    setSelectedTags(mood.tags || []);
    setGratitudeNote(mood.note || '');
  }, [mood.moodKey, mood.tags, mood.note]);

  const handleSelectMood = (key) => {
    setSelectedMood(key);
    updateMood(key, gratitudeNote, selectedTags);
  };

  const handleToggleTag = (tag) => {
    let newTags;
    if (selectedTags.includes(tag)) {
      newTags = selectedTags.filter((t) => t !== tag);
    } else {
      newTags = [...selectedTags, tag];
    }
    setSelectedTags(newTags);
    updateMood(selectedMood, gratitudeNote, newTags);
  };

  const handleSaveNote = () => {
    updateMood(selectedMood, gratitudeNote, selectedTags);
  };

  const currentMoodObj = MOODS.find((m) => m.key === selectedMood);

  return (
    <div className="space-y-4 pb-24">
      {/* 1. Mood Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-purple-950 to-slate-950 border border-slate-800 p-5 text-white shadow-xl text-center">
        <div className="flex items-center justify-center gap-2 text-mood-400 mb-1">
          <Smile className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider">Nhật Ký Cảm Xúc</span>
        </div>
        <h3 className="text-xl font-bold mt-1">
          Hôm nay tâm trạng của bạn thế nào?
        </h3>
        <p className="text-xs text-slate-300 mt-1 max-w-xs mx-auto">
          Dành 30 giây lắng nghe cảm xúc để thấu hiểu bản thân và nuôi dưỡng năng lượng tích cực.
        </p>

        {/* Selected Emoji display */}
        {currentMoodObj && (
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20">
            <span className="text-2xl">{currentMoodObj.emoji}</span>
            <span className="text-sm font-bold text-white">{currentMoodObj.label}</span>
          </div>
        )}
      </div>

      {/* 2. 5 Mood Selector Buttons */}
      <div className="grid grid-cols-5 gap-2">
        {MOODS.map((item) => {
          const isSelected = selectedMood === item.key;
          return (
            <button
              key={item.key}
              onClick={() => handleSelectMood(item.key)}
              className={`flex flex-col items-center justify-center py-3.5 px-1 rounded-2xl border transition-all active:scale-95 ${
                isSelected
                  ? 'border-mood-500 bg-mood-50 dark:bg-mood-950/60 shadow-md scale-105'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
              }`}
            >
              <span className="text-2xl mb-1">{item.emoji}</span>
              <span className={`text-[10px] font-bold ${isSelected ? 'text-mood-600 dark:text-mood-300' : 'text-slate-500 dark:text-slate-400'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* 3. Factors / Tags Selector */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5" />
            Yếu Tố Ảnh Hưởng Đến Cảm Xúc Hôm Nay
          </h4>
        </div>

        <div className="flex flex-wrap gap-2">
          {MOOD_TAGS.map((tag) => {
            const isSelected = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                onClick={() => handleToggleTag(tag)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all active:scale-95 ${
                  isSelected
                    ? 'bg-purple-500 text-white font-bold shadow-sm shadow-purple-500/30'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Gratitude Journal Note */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 shadow-sm space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-500 dark:text-rose-400">
          <MessageSquareHeart className="w-4 h-4" />
          <span>Nhật Ký Biết Ơn / Điểm Sáng Hôm Nay</span>
        </div>
        <textarea
          rows={3}
          placeholder="Viết 1-3 điều khiến bạn cảm thấy may mắn, vui vẻ hoặc biết ơn trong ngày hôm nay..."
          value={gratitudeNote}
          onChange={(e) => setGratitudeNote(e.target.value)}
          onBlur={handleSaveNote}
          className="w-full p-3 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500 text-slate-900 dark:text-white resize-none"
        />
        <button
          onClick={handleSaveNote}
          className="w-full py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
        >
          Lưu cảm xúc hôm nay
        </button>
      </div>

      {/* 5. Mindful Note */}
      <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200/60 dark:border-purple-900/40 flex items-start gap-3">
        <Info className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
        <div className="text-xs text-purple-900 dark:text-purple-200">
          <span className="font-bold">Ghi nhận: </span>
          Mỗi cảm xúc đều có giá trị riêng. Cảm nhận và chấp nhận chúng sẽ giúp tâm trí bạn nhẹ nhàng và bình an hơn.
        </div>
      </div>
    </div>
  );
}
