import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Smartphone, Wifi, Copy, Check, Share2, Cloud, Sparkles, Zap } from 'lucide-react';
import Modal from './Modal';
import { useHealth } from '../../context/HealthContext';

export default function QRModal({ isOpen, onClose }) {
  const { syncState, currentDayData, profile, allDaysData, streak } = useHealth();
  const [copied, setCopied] = useState(false);
  const [qrUrl, setQrUrl] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      let base = window.location.origin;
      const params = new URLSearchParams();

      if (syncState.syncKey) {
        params.set('sync', syncState.syncKey);
      }

      // Also encode lightweight snapshot for instant pairing
      try {
        const miniSnapshot = {
          profile: { name: profile.name, waterTarget: profile.waterTarget, calorieTarget: profile.calorieTarget, sleepTarget: profile.sleepTarget },
          streak,
          allDaysData
        };
        const encoded = encodeURIComponent(btoa(JSON.stringify(miniSnapshot)));
        // If length is reasonable for QR code
        if (encoded.length < 1200) {
          params.set('d', encoded);
        }
      } catch (e) {
        // Ignore if too big
      }

      const queryString = params.toString();
      setQrUrl(queryString ? `${base}/?${queryString}` : base);
    }
  }, [isOpen, syncState.syncKey, profile, allDaysData, streak]);

  const handleCopy = () => {
    if (qrUrl) {
      navigator.clipboard.writeText(qrUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Mở & Đồng Bộ Lên Điện Thoại">
      <div className="space-y-4 text-center">
        {/* Sync Pairing Banner if active */}
        <div className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/40 flex items-center justify-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-300 font-bold">
          <Zap className="w-4 h-4 fill-amber-500 text-amber-500" />
          <span>Quét 1 chạm để chuyển dữ liệu & đồng bộ ngay</span>
        </div>

        {/* QR Code Container */}
        <div className="p-4 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 inline-block mx-auto shadow-md">
          {qrUrl ? (
            <QRCodeSVG
              value={qrUrl}
              size={180}
              bgColor="transparent"
              fgColor="currentColor"
              className="text-slate-900 dark:text-white mx-auto"
              level="L"
              includeMargin={false}
            />
          ) : (
            <div className="w-[180px] h-[180px] flex items-center justify-center text-slate-400">
              Đang tạo mã QR...
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="space-y-2 text-left">
          <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-900/40 text-xs">
            <Smartphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-emerald-950 dark:text-emerald-200">
              <span className="font-bold">Bước 1: </span>
              Dùng <b>Camera điện thoại</b> quét mã QR ở trên để mở app và tự động đồng bộ dữ liệu với máy tính.
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200/60 dark:border-purple-900/40 text-xs">
            <Share2 className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
            <div className="text-purple-950 dark:text-purple-200">
              <span className="font-bold">Bước 2 (Ghim ra Màn hình chính): </span>
              iPhone Safari: Chọn <b>Chia sẻ</b> ➔ <b>Thêm vào MH chính</b>.<br />
              Android Chrome: Chọn <b>3 chấm ⋮</b> ➔ <b>Cài đặt ứng dụng / Thêm vào MH chính</b>.
            </div>
          </div>
        </div>

        {/* Link Copy */}
        <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs">
          <input
            type="text"
            readOnly
            value={qrUrl}
            className="flex-1 bg-transparent border-none text-slate-600 dark:text-slate-300 font-mono text-[11px] focus:outline-none truncate"
          />
          <button
            onClick={handleCopy}
            className="px-3 py-1.5 bg-white dark:bg-slate-700 text-slate-800 dark:text-white rounded-lg font-semibold flex items-center gap-1 shadow-sm hover:bg-slate-50 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
