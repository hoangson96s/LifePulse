import React, { useState, useEffect, useRef } from 'react';
import { Wind, Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles, CheckCircle2, Heart } from 'lucide-react';
import { soundManager } from '../../utils/soundEffects';
import { useHealth } from '../../context/HealthContext';

// 4-7-8 Breathing Cycle
// Phase 1: Inhale (4s)
// Phase 2: Hold (7s)
// Phase 3: Exhale (8s)
const PHASES = [
  { name: 'Hít vào bằng mũi', duration: 4, text: 'Hít vào thật sâu và chậm rãi...', scale: 'scale-150 bg-emerald-500/80' },
  { name: 'Giữ hơi thở', duration: 7, text: 'Giữ hơi và thả lỏng lồng ngực...', scale: 'scale-150 bg-teal-500/80' },
  { name: 'Thở ra từ từ', duration: 8, text: 'Thở ra nhẹ nhàng bằng miệng...', scale: 'scale-100 bg-cyan-500/80' }
];

export default function BreathingTool() {
  const { recordBreatheSession, currentDayData } = useHealth();
  const [isActive, setIsActive] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(PHASES[0].duration);
  const [completedCycles, setCompletedCycles] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [soundType, setSoundType] = useState('rain');

  const timerRef = useRef(null);

  // Sound control
  const toggleSound = () => {
    if (soundEnabled) {
      soundManager.stopAmbientSound();
      setSoundEnabled(false);
    } else {
      soundManager.startAmbientSound(soundType);
      setSoundEnabled(true);
    }
  };

  const changeSoundType = (type) => {
    setSoundType(type);
    if (soundEnabled) {
      soundManager.startAmbientSound(type);
    }
  };

  // Timer loop
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            // Next phase
            setPhaseIndex((currPhase) => {
              const nextPhase = (currPhase + 1) % PHASES.length;
              if (nextPhase === 0) {
                // Completed one full cycle (19 seconds)
                setCompletedCycles((c) => {
                  const newC = c + 1;
                  if (newC % 3 === 0) {
                    recordBreatheSession();
                  }
                  return newC;
                });
              }
              setSecondsLeft(PHASES[nextPhase].duration);
              soundManager.hapticFeedback([20]);
              return nextPhase;
            });
            return PHASES[(phaseIndex + 1) % PHASES.length].duration;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, phaseIndex]);

  // Clean up sound on unmount
  useEffect(() => {
    return () => {
      soundManager.stopAmbientSound();
    };
  }, []);

  const handleStart = () => {
    setIsActive(true);
    if (soundEnabled) {
      soundManager.startAmbientSound(soundType);
    }
  };

  const handlePause = () => {
    setIsActive(false);
    soundManager.stopAmbientSound();
  };

  const handleReset = () => {
    setIsActive(false);
    setPhaseIndex(0);
    setSecondsLeft(PHASES[0].duration);
    soundManager.stopAmbientSound();
  };

  const currentPhase = PHASES[phaseIndex];

  return (
    <div className="space-y-4 pb-24">
      {/* 1. Main Breathing Circle Centerpiece */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-slate-800 p-6 text-white text-center shadow-xl">
        <div className="flex items-center justify-between text-xs text-emerald-400 font-semibold mb-2">
          <span className="flex items-center gap-1.5">
            <Wind className="w-4 h-4" />
            Phương pháp thở 4-7-8
          </span>
          <span className="text-slate-400">
            Đã hoàn thành: {completedCycles} chu kỳ
          </span>
        </div>

        {/* Dynamic Glowing Breathing Animation Circle */}
        <div className="relative my-10 flex items-center justify-center min-h-[220px]">
          {/* Ambient Outer Halo */}
          <div
            className={`absolute w-44 h-44 rounded-full bg-emerald-500/20 blur-2xl transition-all duration-1000 ${
              isActive && phaseIndex === 0 ? 'scale-150 bg-emerald-400/30' : isActive && phaseIndex === 1 ? 'scale-150 bg-teal-400/30' : 'scale-100'
            }`}
          />

          {/* Breathing Animated Sphere */}
          <div
            className={`w-36 h-36 rounded-full flex flex-col items-center justify-center border-4 border-white/40 shadow-2xl transition-all duration-1000 ease-in-out ${
              isActive ? currentPhase.scale : 'scale-100 bg-gradient-to-tr from-emerald-600 to-teal-500'
            }`}
          >
            <span className="text-4xl font-black tracking-tight text-white drop-shadow">
              {isActive ? secondsLeft : '4-7-8'}
            </span>
            <span className="text-[10px] uppercase font-bold text-white/90 tracking-wider mt-1 px-2 text-center leading-tight">
              {isActive ? currentPhase.name : 'Chạm Bắt Đầu'}
            </span>
          </div>
        </div>

        {/* Guidance Text */}
        <p className="text-sm font-semibold text-emerald-200 min-h-[20px] transition-all">
          {isActive ? currentPhase.text : 'Giúp điều hòa nhịp tim, thư giãn thần kinh & giảm stress ngay tức thì.'}
        </p>

        {/* Controls */}
        <div className="mt-6 flex items-center justify-center gap-3">
          {!isActive ? (
            <button
              onClick={handleStart}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-95 transition-all"
            >
              <Play className="w-5 h-5 fill-white" />
              Bắt đầu thở sâu
            </button>
          ) : (
            <button
              onClick={handlePause}
              className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-amber-500/25 active:scale-95 transition-all"
            >
              <Pause className="w-5 h-5" />
              Tạm dừng
            </button>
          )}

          <button
            onClick={handleReset}
            className="w-11 h-11 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors active:scale-95"
            title="Đặt lại từ đầu"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Relaxing Ambient Audio Synthesizer */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 flex items-center justify-center text-teal-600 dark:text-teal-400">
              {soundEnabled ? <Volume2 className="w-4 h-4 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                Âm Thanh Thiên Nhiên Thư Giãn
              </h4>
              <p className="text-[10px] text-slate-400">
                Tạo tiếng mưa và sóng biển bằng Web Audio không tốn dung lượng
              </p>
            </div>
          </div>

          <button
            onClick={toggleSound}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              soundEnabled
                ? 'bg-teal-500 text-white shadow-sm shadow-teal-500/30'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {soundEnabled ? 'Đang phát 🎵' : 'Bật âm thanh'}
          </button>
        </div>

        {/* Sound Types Switch */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={() => changeSoundType('rain')}
            className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              soundType === 'rain'
                ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400'
            }`}
          >
            <span>🌧️</span> Tiếng mưa rơi êm đềm
          </button>
          <button
            onClick={() => changeSoundType('ocean')}
            className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              soundType === 'ocean'
                ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400'
            }`}
          >
            <span>🌊</span> Tiếng sóng biển rì rào
          </button>
        </div>
      </div>

      {/* 3. Scientific Benefit */}
      <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/40 flex items-start gap-3">
        <Heart className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-xs text-emerald-900 dark:text-emerald-200">
          <span className="font-bold">Lợi ích khoa học: </span>
          Kỹ thuật thở 4-7-8 giúp kích hoạt hệ thần kinh phó giao cảm (Parasympathetic nervous system), làm chậm nhịp tim và đưa não bộ vào trạng thái tĩnh tại chỉ sau 3-4 chu kỳ.
        </div>
      </div>
    </div>
  );
}
