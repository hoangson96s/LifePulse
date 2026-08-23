import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { getTodayKey, calculateSleepDuration } from '../utils/dateUtils';
import { soundManager } from '../utils/soundEffects';
import { cloudSync } from '../utils/cloudSync';

const HealthContext = createContext(null);

const DEFAULT_PROFILE = {
  name: 'Bạn',
  gender: 'male',
  age: 26,
  weight: 65,
  height: 170,
  waterTarget: 2000,
  calorieTarget: 2000,
  sleepTarget: 8,
  theme: 'dark'
};

const DEFAULT_DAY_DATA = {
  water: {
    current: 0,
    target: 2000,
    logs: []
  },
  meals: {
    breakfast: [],
    lunch: [],
    dinner: [],
    snacks: []
  },
  sleep: {
    bedTime: '23:00',
    wakeTime: '06:30',
    duration: 7.5,
    quality: 'good',
    note: ''
  },
  mood: {
    moodKey: null,
    note: '',
    tags: []
  },
  breatheSessions: 0
};

export function HealthProvider({ children }) {
  // 1. Profile State
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('lifepulse_profile');
      return saved ? { ...DEFAULT_PROFILE, ...JSON.parse(saved) } : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  // 2. Selected Date Key
  const [selectedDate, setSelectedDate] = useState(getTodayKey());

  // 3. All Days Records State Map { '2026-08-23': { ... } }
  const [allDaysData, setAllDaysData] = useState(() => {
    try {
      const saved = localStorage.getItem('lifepulse_days_data');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // 4. Streak State
  const [streak, setStreak] = useState(() => {
    try {
      const saved = localStorage.getItem('lifepulse_streak');
      return saved ? parseInt(saved, 10) : 1;
    } catch {
      return 1;
    }
  });

  // 5. Cloud Sync State
  const [syncState, setSyncState] = useState({
    isConnected: false,
    isSyncing: false,
    syncKey: null,
    lastSyncTime: null,
    error: null
  });

  const syncTimeoutRef = useRef(null);
  const isInitialMount = useRef(true);

  // Dark mode class on html element
  useEffect(() => {
    if (profile.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [profile.theme]);

  // Persist Profile
  useEffect(() => {
    localStorage.setItem('lifepulse_profile', JSON.stringify(profile));
  }, [profile]);

  // Persist All Days Data
  useEffect(() => {
    localStorage.setItem('lifepulse_days_data', JSON.stringify(allDaysData));
  }, [allDaysData]);

  // Persist Streak
  useEffect(() => {
    localStorage.setItem('lifepulse_streak', streak.toString());
  }, [streak]);

  // Helper to compile all data for sync
  const getFullBackupData = useCallback(() => {
    return {
      profile,
      allDaysData,
      streak,
      version: '1.0'
    };
  }, [profile, allDaysData, streak]);

  // Push to cloud with debounce
  const triggerCloudPush = useCallback(() => {
    if (!cloudSync.syncKey) return;
    if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);

    syncTimeoutRef.current = setTimeout(async () => {
      const fullData = getFullBackupData();
      await cloudSync.pushData(fullData);
    }, 1500);
  }, [getFullBackupData]);

  // Initialize Cloud Sync on App Mount
  useEffect(() => {
    // Check URL parameters for direct snapshot import (?d=BASE64)
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const directData = urlParams.get('d');
      if (directData) {
        try {
          const parsed = JSON.parse(atob(decodeURIComponent(directData)));
          if (parsed.profile) setProfile(prev => ({ ...prev, ...parsed.profile }));
          if (parsed.allDaysData) setAllDaysData(prev => ({ ...prev, ...parsed.allDaysData }));
          if (parsed.streak) setStreak(parsed.streak);
        } catch (e) {
          console.warn('Failed to parse URL snapshot', e);
        }
      }
    }

    const key = cloudSync.init();
    if (key) {
      setSyncState((prev) => ({
        ...prev,
        isConnected: true,
        syncKey: key
      }));
      // Pull latest from cloud on start
      cloudSync.pullData().then((res) => {
        if (res.success && res.data) {
          if (res.data.profile) setProfile(res.data.profile);
          if (res.data.allDaysData) setAllDaysData(res.data.allDaysData);
          if (res.data.streak) setStreak(res.data.streak);
        }
      });
    }

    // Subscribe to cloud status changes
    const unsubscribe = cloudSync.subscribe((evt) => {
      setSyncState((prev) => ({
        ...prev,
        isConnected: Boolean(cloudSync.syncKey),
        isSyncing: evt.status === 'syncing',
        syncKey: cloudSync.syncKey,
        lastSyncTime: evt.lastSyncTime || prev.lastSyncTime,
        error: evt.error || null
      }));
    });

    // Auto pull on window focus / tab switch
    const handleWindowFocus = () => {
      if (cloudSync.syncKey) {
        cloudSync.pullData().then((res) => {
          if (res.success && res.data) {
            if (res.data.profile) setProfile(res.data.profile);
            if (res.data.allDaysData) setAllDaysData(res.data.allDaysData);
            if (res.data.streak) setStreak(res.data.streak);
          }
        });
      }
    };
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      unsubscribe();
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, []);

  // Trigger push when data changes (skip initial mount)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    triggerCloudPush();
  }, [allDaysData, profile, streak, triggerCloudPush]);

  // Cloud Actions
  const createNewCloudSync = async () => {
    const fullData = getFullBackupData();
    const res = await cloudSync.createCloudRoom(fullData);
    if (res.success) {
      setSyncState({
        isConnected: true,
        isSyncing: false,
        syncKey: res.syncKey,
        lastSyncTime: new Date(),
        error: null
      });
      soundManager.playSuccessChime();
      confetti({ particleCount: 60, spread: 60 });
    }
    return res;
  };

  const connectExistingSyncKey = async (key) => {
    cloudSync.saveSyncKey(key.trim());
    const res = await cloudSync.pullData();
    if (res.success && res.data) {
      if (res.data.profile) setProfile(res.data.profile);
      if (res.data.allDaysData) setAllDaysData(res.data.allDaysData);
      if (res.data.streak) setStreak(res.data.streak);
      soundManager.playSuccessChime();
      confetti({ particleCount: 60, spread: 60 });
    }
    return res;
  };

  const disconnectCloudSync = () => {
    cloudSync.disconnect();
    setSyncState({
      isConnected: false,
      isSyncing: false,
      syncKey: null,
      lastSyncTime: null,
      error: null
    });
  };

  const manualSyncNow = async () => {
    if (!cloudSync.syncKey) return;
    const pullRes = await cloudSync.pullData();
    if (pullRes.success && pullRes.data) {
      if (pullRes.data.profile) setProfile(pullRes.data.profile);
      if (pullRes.data.allDaysData) setAllDaysData(pullRes.data.allDaysData);
      if (pullRes.data.streak) setStreak(pullRes.data.streak);
    }
    const fullData = getFullBackupData();
    await cloudSync.pushData(fullData);
    soundManager.hapticFeedback([20]);
  };

  // Helper to get day data for selected date
  const currentDayData = allDaysData[selectedDate] || {
    ...DEFAULT_DAY_DATA,
    water: { ...DEFAULT_DAY_DATA.water, target: profile.waterTarget }
  };

  // Helper to update selected day data
  const updateCurrentDay = (updater) => {
    setAllDaysData((prev) => {
      const existing = prev[selectedDate] || {
        ...DEFAULT_DAY_DATA,
        water: { ...DEFAULT_DAY_DATA.water, target: profile.waterTarget }
      };
      const updated = typeof updater === 'function' ? updater(existing) : { ...existing, ...updater };
      return {
        ...prev,
        [selectedDate]: updated
      };
    });
  };

  // ---- WATER ACTIONS ----
  const addWater = (amount) => {
    soundManager.playWaterDrop();
    updateCurrentDay((day) => {
      const newCurrent = Math.max(0, day.water.current + amount);
      const newLogs = [
        {
          id: Date.now().toString(),
          time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
          amount
        },
        ...day.water.logs
      ];

      if (day.water.current < day.water.target && newCurrent >= day.water.target) {
        soundManager.playSuccessChime();
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      }

      return {
        ...day,
        water: {
          ...day.water,
          current: newCurrent,
          logs: newLogs
        }
      };
    });
  };

  const removeWaterLog = (logId) => {
    updateCurrentDay((day) => {
      const logToRemove = day.water.logs.find((l) => l.id === logId);
      if (!logToRemove) return day;
      const newCurrent = Math.max(0, day.water.current - logToRemove.amount);
      return {
        ...day,
        water: {
          ...day.water,
          current: newCurrent,
          logs: day.water.logs.filter((l) => l.id !== logId)
        }
      };
    });
  };

  const resetWater = () => {
    updateCurrentDay((day) => ({
      ...day,
      water: {
        ...day.water,
        current: 0,
        logs: []
      }
    }));
  };

  // ---- MEALS ACTIONS ----
  const addFoodToMeal = (mealType, foodItem) => {
    soundManager.hapticFeedback([20]);
    updateCurrentDay((day) => {
      const newMealItem = {
        ...foodItem,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 4),
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      };
      return {
        ...day,
        meals: {
          ...day.meals,
          [mealType]: [newMealItem, ...(day.meals[mealType] || [])]
        }
      };
    });
  };

  const removeFoodFromMeal = (mealType, foodId) => {
    updateCurrentDay((day) => ({
      ...day,
      meals: {
        ...day.meals,
        [mealType]: (day.meals[mealType] || []).filter((item) => item.id !== foodId)
      }
    }));
  };

  // Calculate total calories and macros for current day
  const getDailyNutritionSummary = () => {
    let totalCal = 0;
    let totalProtein = 0;
    let totalCarb = 0;
    let totalFat = 0;

    const meals = currentDayData.meals || {};
    Object.values(meals).forEach((mealList) => {
      (mealList || []).forEach((item) => {
        const count = item.count || 1;
        totalCal += (item.cal || 0) * count;
        totalProtein += (item.protein || 0) * count;
        totalCarb += (item.carb || 0) * count;
        totalFat += (item.fat || 0) * count;
      });
    });

    return {
      totalCal: Math.round(totalCal),
      totalProtein: Math.round(totalProtein),
      totalCarb: Math.round(totalCarb),
      totalFat: Math.round(totalFat),
      remainingCal: Math.max(0, profile.calorieTarget - totalCal)
    };
  };

  // ---- SLEEP ACTIONS ----
  const updateSleep = (bedTime, wakeTime, quality, note) => {
    const duration = calculateSleepDuration(bedTime, wakeTime);
    soundManager.hapticFeedback([20]);
    updateCurrentDay((day) => ({
      ...day,
      sleep: {
        bedTime,
        wakeTime,
        duration,
        quality: quality || day.sleep?.quality || 'good',
        note: note !== undefined ? note : (day.sleep?.note || '')
      }
    }));
  };

  // ---- MOOD ACTIONS ----
  const updateMood = (moodKey, note, tags) => {
    soundManager.playSuccessChime();
    updateCurrentDay((day) => ({
      ...day,
      mood: {
        moodKey,
        note: note !== undefined ? note : (day.mood?.note || ''),
        tags: tags || day.mood?.tags || []
      }
    }));
  };

  // ---- BREATHE ACTION ----
  const recordBreatheSession = () => {
    soundManager.playSuccessChime();
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 }
    });
    updateCurrentDay((day) => ({
      ...day,
      breatheSessions: (day.breatheSessions || 0) + 1
    }));
  };

  // ---- PROFILE & SETTINGS ACTIONS ----
  const updateProfile = (newProfile) => {
    setProfile((prev) => ({ ...prev, ...newProfile }));
  };

  const toggleTheme = () => {
    setProfile((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark'
    }));
  };

  // Calculate Overall Health Score (0 - 100%)
  const calculateHealthScore = () => {
    let score = 0;
    const waterRatio = Math.min(1, currentDayData.water.current / (currentDayData.water.target || 2000));
    score += waterRatio * 30;

    const nut = getDailyNutritionSummary();
    const calTarget = profile.calorieTarget || 2000;
    if (nut.totalCal > 0) {
      const diff = Math.abs(nut.totalCal - calTarget);
      const calRatio = Math.max(0, 1 - diff / calTarget);
      score += calRatio * 30;
    }

    const sleepDuration = currentDayData.sleep?.duration || 0;
    const sleepTarget = profile.sleepTarget || 8;
    if (sleepDuration > 0) {
      const sleepRatio = Math.min(1, sleepDuration / sleepTarget);
      score += sleepRatio * 25;
    }

    if (currentDayData.mood?.moodKey) {
      score += 15;
    }

    return Math.min(100, Math.round(score));
  };

  // Backup and Restore
  const exportDataJSON = () => {
    const data = getFullBackupData();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `LifePulse_Backup_${getTodayKey()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const importDataJSON = (jsonString) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.profile) setProfile(parsed.profile);
      if (parsed.allDaysData) setAllDaysData(parsed.allDaysData);
      if (parsed.streak) setStreak(parsed.streak);
      triggerCloudPush();
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  };

  return (
    <HealthContext.Provider
      value={{
        profile,
        updateProfile,
        toggleTheme,
        selectedDate,
        setSelectedDate,
        currentDayData,
        allDaysData,
        streak,
        setStreak,
        addWater,
        removeWaterLog,
        resetWater,
        addFoodToMeal,
        removeFoodFromMeal,
        getDailyNutritionSummary,
        updateSleep,
        updateMood,
        recordBreatheSession,
        calculateHealthScore,
        exportDataJSON,
        importDataJSON,
        // Cloud Sync
        syncState,
        createNewCloudSync,
        connectExistingSyncKey,
        disconnectCloudSync,
        manualSyncNow
      }}
    >
      {children}
    </HealthContext.Provider>
  );
}

export function useHealth() {
  const context = useContext(HealthContext);
  if (!context) {
    throw new Error('useHealth must be used within a HealthProvider');
  }
  return context;
}
