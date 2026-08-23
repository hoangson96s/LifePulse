import React, { useState } from 'react';
import { Settings, User, Target, Download, Upload, Trash2, Check, Scale, Cloud, RefreshCw, Copy, Key, Link2 } from 'lucide-react';
import Modal from '../common/Modal';
import { useHealth } from '../../context/HealthContext';

export default function SettingsModal({ isOpen, onClose }) {
  const {
    profile,
    updateProfile,
    exportDataJSON,
    importDataJSON,
    syncState,
    createNewCloudSync,
    connectExistingSyncKey,
    disconnectCloudSync,
    manualSyncNow
  } = useHealth();

  const [formData, setFormData] = useState({ ...profile });
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [importStatus, setImportStatus] = useState('');
  const [inputSyncKey, setInputSyncKey] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);
  const [isCreatingSync, setIsCreatingSync] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');

  // Calculate BMI and suggested BMR
  const heightM = (formData.height || 170) / 100;
  const bmi = (formData.weight / (heightM * heightM)).toFixed(1);
  let bmiCategory = 'Bình thường';
  let bmiColor = 'text-emerald-500';
  if (bmi < 18.5) {
    bmiCategory = 'Hơi gầy';
    bmiColor = 'text-amber-500';
  } else if (bmi >= 25 && bmi < 30) {
    bmiCategory = 'Thừa cân';
    bmiColor = 'text-amber-500';
  } else if (bmi >= 30) {
    bmiCategory = 'Béo phì';
    bmiColor = 'text-rose-500';
  }

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateProfile(formData);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 800);
  };

  const handleCreateSync = async () => {
    setIsCreatingSync(true);
    setSyncMsg('Đang khởi tạo phòng đám mây...');
    const res = await createNewCloudSync();
    setIsCreatingSync(false);
    if (res.success) {
      setSyncMsg('🎉 Đã kích hoạt đồng bộ đám mây thành công!');
    } else {
      setSyncMsg('❌ Lỗi: ' + res.error);
    }
  };

  const handleConnectSyncKey = async (e) => {
    e.preventDefault();
    if (!inputSyncKey.trim()) return;
    setIsCreatingSync(true);
    setSyncMsg('Đang tải dữ liệu từ đám mây...');
    const res = await connectExistingSyncKey(inputSyncKey.trim());
    setIsCreatingSync(false);
    if (res.success) {
      setSyncMsg('🎉 Đã kết nối và đồng bộ dữ liệu thành công!');
      setInputSyncKey('');
    } else {
      setSyncMsg('❌ ' + res.error);
    }
  };

  const handleCopyKey = () => {
    if (syncState.syncKey) {
      navigator.clipboard.writeText(syncState.syncKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  const handleFileImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        const res = importDataJSON(content);
        if (res.success) {
          setImportStatus('✅ Khôi phục dữ liệu thành công!');
          setTimeout(() => {
            setImportStatus('');
            window.location.reload();
          }, 1000);
        } else {
          setImportStatus('❌ Lỗi định dạng file: ' + res.error);
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Cài Đặt & Đồng Bộ Đám Mây">
      <div className="space-y-4">
        {/* 1. CLOUD SYNC SECTION */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border border-emerald-500/30 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <Cloud className="w-4 h-4" />
              <span>Đồng Bộ Đa Thiết Bị (Cloud Sync)</span>
            </div>
            {syncState.isConnected && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500 text-white font-bold animate-pulse">
                Đang bật 🟢
              </span>
            )}
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300">
            Tự động đồng bộ 2 chiều giữa <b>Điện thoại</b> và <b>Máy tính</b> mọi lúc mọi nơi qua Internet.
          </p>

          {syncState.isConnected ? (
            <div className="space-y-2.5 pt-1">
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400 font-medium">Mã đồng bộ của bạn:</div>
                  <div className="text-xs font-mono font-bold text-slate-900 dark:text-white truncate max-w-[200px]">
                    {syncState.syncKey}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyKey}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey ? 'Đã sao chép' : 'Chép mã'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={manualSyncNow}
                  disabled={syncState.isSyncing}
                  className="flex-1 py-2 px-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncState.isSyncing ? 'animate-spin' : ''}`} />
                  <span>{syncState.isSyncing ? 'Đang đồng bộ...' : 'Đồng bộ ngay'}</span>
                </button>
                <button
                  type="button"
                  onClick={disconnectCloudSync}
                  className="py-2 px-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-semibold hover:bg-rose-100 transition-colors"
                >
                  Ngắt kết nối
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={handleCreateSync}
                disabled={isCreatingSync}
                className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all"
              >
                <Key className="w-4 h-4" />
                <span>Tạo Mã Đồng Bộ Mới (1 chạm)</span>
              </button>

              <div className="relative flex py-0.5 items-center">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                <span className="flex-shrink mx-2 text-[10px] text-slate-400 font-semibold uppercase">hoặc nhập mã đã có</span>
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
              </div>

              <form onSubmit={handleConnectSyncKey} className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="Dán mã đồng bộ từ thiết bị kia..."
                  value={inputSyncKey}
                  onChange={(e) => setInputSyncKey(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="submit"
                  disabled={isCreatingSync || !inputSyncKey.trim()}
                  className="px-4 py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors"
                >
                  Kết nối
                </button>
              </form>
            </div>
          )}

          {syncMsg && (
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 text-center mt-1">
              {syncMsg}
            </p>
          )}
        </div>

        {/* 2. PROFILE SECTION */}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              <User className="w-4 h-4 text-emerald-500" />
              <span>Hồ Sơ Của Bạn</span>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Tên / Biệt danh
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Cân nặng (kg)
                </label>
                <input
                  type="number"
                  value={formData.weight}
                  onChange={(e) => handleChange('weight', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Chiều cao (cm)
                </label>
                <input
                  type="number"
                  value={formData.height}
                  onChange={(e) => handleChange('height', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* BMI Live Indicator */}
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/40 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                <Scale className="w-4 h-4 text-emerald-500" />
                <span>Chỉ số BMI: <b>{bmi}</b></span>
              </div>
              <span className={`font-bold ${bmiColor}`}>
                {bmiCategory}
              </span>
            </div>
          </div>

          {/* 3. DAILY TARGET GOALS */}
          <div className="space-y-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              <Target className="w-4 h-4 text-cal-500" />
              <span>Mục Tiêu Hàng Ngày</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Nước (ml)
                </label>
                <input
                  type="number"
                  step="50"
                  value={formData.waterTarget}
                  onChange={(e) => handleChange('waterTarget', parseInt(e.target.value, 10) || 0)}
                  className="w-full px-2.5 py-1.5 text-xs font-bold rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Calo (kcal)
                </label>
                <input
                  type="number"
                  step="50"
                  value={formData.calorieTarget}
                  onChange={(e) => handleChange('calorieTarget', parseInt(e.target.value, 10) || 0)}
                  className="w-full px-2.5 py-1.5 text-xs font-bold rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Ngủ (giờ)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.sleepTarget}
                  onChange={(e) => handleChange('sleepTarget', parseFloat(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-xs font-bold rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Save Button */}
          <button
            type="submit"
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-500/20 flex items-center justify-center gap-1.5"
          >
            {saveSuccess ? <Check className="w-4 h-4 text-white animate-bounce" /> : null}
            <span>{saveSuccess ? 'Đã lưu thay đổi!' : 'Lưu cài đặt mục tiêu'}</span>
          </button>

          {/* 4. DATA BACKUP & RESTORE */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Sao Lưu Offline Dạng File
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={exportDataJSON}
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Download className="w-4 h-4 text-blue-500" />
                <span>Xuất file JSON</span>
              </button>
              <label className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-center">
                <Upload className="w-4 h-4 text-emerald-500" />
                <span>Nhập file JSON</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileImport}
                  className="hidden"
                />
              </label>
            </div>
            {importStatus && (
              <p className="text-xs text-center font-semibold text-emerald-500 mt-1">
                {importStatus}
              </p>
            )}
          </div>
        </form>
      </div>
    </Modal>
  );
}
