/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Calendar,
  Copy,
  Check,
  RotateCcw,
  Volume2,
  VolumeX,
  History,
  Share2,
  Edit2,
  X,
  Sparkles,
  Utensils,
  Trash2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Download,
  Smartphone,
  Monitor,
  PlusSquare
} from 'lucide-react';
import { sounds } from './utils/audio';
import { usePWAInstall } from './hooks/usePWAInstall';

// Theme configuration
type ThemeKey = 'mario' | 'cute' | 'classic' | 'star' | 'flower';

interface ThemeDef {
  key: ThemeKey;
  name: string;
  headerEmoji: string;
  titleEmoji: string;
  bentoEmoji: string;
  bgBadge: string;
  btnActive: string;
}

const THEMES: Record<ThemeKey, ThemeDef> = {
  mario: {
    key: 'mario',
    name: '🍄 蘑菇王國',
    headerEmoji: '🍄',
    titleEmoji: '🍄',
    bentoEmoji: '🍱',
    bgBadge: 'bg-amber-400 text-amber-950 border-amber-600',
    btnActive: 'bg-amber-400 border-amber-600 text-amber-950 shadow-md ring-2 ring-amber-500/50',
  },
  cute: {
    key: 'cute',
    name: '🐱 萌寵便當',
    headerEmoji: '🐱',
    titleEmoji: '🐾',
    bentoEmoji: '🍱',
    bgBadge: 'bg-pink-400 text-pink-950 border-pink-600',
    btnActive: 'bg-pink-400 border-pink-600 text-pink-950 shadow-md ring-2 ring-pink-500/50',
  },
  classic: {
    key: 'classic',
    name: '✨ 經典美食',
    headerEmoji: '🌟',
    titleEmoji: '✨',
    bentoEmoji: '🍱',
    bgBadge: 'bg-yellow-400 text-yellow-950 border-yellow-600',
    btnActive: 'bg-yellow-400 border-yellow-600 text-yellow-950 shadow-md ring-2 ring-yellow-500/50',
  },
  star: {
    key: 'star',
    name: '⭐ 星星無敵',
    headerEmoji: '⭐',
    titleEmoji: '⭐',
    bentoEmoji: '🍱',
    bgBadge: 'bg-amber-300 text-amber-950 border-amber-500',
    btnActive: 'bg-amber-300 border-amber-500 text-amber-950 shadow-md ring-2 ring-amber-400/50',
  },
  flower: {
    key: 'flower',
    name: '🌷 火花精靈',
    headerEmoji: '🌷',
    titleEmoji: '🌷',
    bentoEmoji: '🍱',
    bgBadge: 'bg-red-400 text-red-950 border-red-600',
    btnActive: 'bg-red-400 border-red-600 text-red-950 shadow-md ring-2 ring-red-500/50',
  },
};

interface BentoLog {
  id: string;
  date: string;
  count: number;
  meatCount?: number;
  vegCount?: number;
  note?: string;
  theme: ThemeKey;
  updatedAt: string;
}

export default function App() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  // Main states
  const [bentoCount, setBentoCount] = useState<number>(() => {
    const saved = localStorage.getItem('bento_count_current');
    return saved !== null ? parseInt(saved, 10) || 0 : 0;
  });

  const [dateStr, setDateStr] = useState<string>(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });

  const [currentTheme, setCurrentTheme] = useState<ThemeKey>('mario');
  const [stationTitle, setStationTitle] = useState<string>(() => {
    return localStorage.getItem('bento_station_title') || '失智據點便當總數';
  });

  // Optional diet breakdown (vegetarian/meat & note)
  const [showBreakdown, setShowBreakdown] = useState<boolean>(() => {
    return localStorage.getItem('bento_show_breakdown') === 'true';
  });
  const [meatCount, setMeatCount] = useState<number>(0);
  const [vegCount, setVegCount] = useState<number>(0);
  const [customNote, setCustomNote] = useState<string>('');

  // Audio state
  const [soundEnabled, setSoundEnabled] = useState<boolean>(sounds.enabled);

  // Modals & UI states
  const [isResetModalOpen, setIsResetModalOpen] = useState<boolean>(false);
  const [isDirectInputModalOpen, setIsDirectInputModalOpen] = useState<boolean>(false);
  const [tempDirectInput, setTempDirectInput] = useState<string>('');
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState<boolean>(false);
  const [isEditTitleModalOpen, setIsEditTitleModalOpen] = useState<boolean>(false);
  const [tempTitle, setTempTitle] = useState<string>('');
  const [isDesktopIconModalOpen, setIsDesktopIconModalOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hasCopied, setHasCopied] = useState<boolean>(false);
  const [isBouncing, setIsBouncing] = useState<boolean>(false);

  // History logs
  const [logs, setLogs] = useState<BentoLog[]>(() => {
    try {
      const saved = localStorage.getItem('bento_history_logs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const toastTimeoutRef = useRef<number | null>(null);

  // Save current count & sync
  useEffect(() => {
    localStorage.setItem('bento_count_current', String(bentoCount));
  }, [bentoCount]);

  useEffect(() => {
    localStorage.setItem('bento_station_title', stationTitle);
  }, [stationTitle]);

  useEffect(() => {
    localStorage.setItem('bento_show_breakdown', String(showBreakdown));
  }, [showBreakdown]);

  useEffect(() => {
    localStorage.setItem('bento_history_logs', JSON.stringify(logs));
  }, [logs]);

  // Trigger bounce animation when count updates
  const triggerCountAnimation = () => {
    setIsBouncing(true);
    setTimeout(() => setIsBouncing(false), 220);
  };

  // Adjust count helper
  const adjustCount = (delta: number) => {
    const nextVal = Math.max(0, bentoCount + delta);
    setBentoCount(nextVal);
    triggerCountAnimation();

    if (delta > 0) {
      if (delta >= 10) {
        sounds.playSuperCoin();
      } else {
        sounds.playCoin();
      }
    } else {
      sounds.playPipe();
    }
  };

  // Handle direct number set
  const handleDirectInputSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const val = parseInt(tempDirectInput, 10);
    if (!isNaN(val) && val >= 0) {
      setBentoCount(val);
      sounds.playCoin();
      showToast(`已設定數量為 ${val} 份`);
    }
    setIsDirectInputModalOpen(false);
  };

  // Sound toggle
  const toggleSound = () => {
    const nextState = sounds.toggleSound();
    setSoundEnabled(nextState);
    showToast(nextState ? '🔊 音效已開啟' : '🔇 已靜音');
  };

  // Toast helper
  const showToast = (msg: string) => {
    if (toastTimeoutRef.current) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    setToastMessage(msg);
    toastTimeoutRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  };

  // Format readable Traditional Chinese date: "YYYY年M月D日星期X"
  const formattedReadableDate = useMemo(() => {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return dateStr;
    const dateObj = new Date(y, m - 1, d);
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    const weekday = weekdays[dateObj.getDay()];
    return `${y}年${m}月${d}日星期${weekday}`;
  }, [dateStr]);

  // Short date display for header e.g. "10/22 (四)"
  const shortDateHeader = useMemo(() => {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return '';
    const dateObj = new Date(y, m - 1, d);
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    return `${m}/${d} (${weekdays[dateObj.getDay()]})`;
  }, [dateStr]);

  // Date shifting (Yesterday, Today, Tomorrow)
  const shiftDate = (days: number) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    dateObj.setDate(dateObj.getDate() + days);

    const nextY = dateObj.getFullYear();
    const nextM = String(dateObj.getMonth() + 1).padStart(2, '0');
    const nextD = String(dateObj.getDate()).padStart(2, '0');
    setDateStr(`${nextY}-${nextM}-${nextD}`);
    sounds.playCoin();
  };

  const setDateToday = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    setDateStr(`${yyyy}-${mm}-${dd}`);
    sounds.playCoin();
  };

  // Generate copyable text format
  const generatedPreviewText = useMemo(() => {
    const theme = THEMES[currentTheme];
    let text = `${theme.titleEmoji}${stationTitle}\n📅日期：${formattedReadableDate}\n${theme.bentoEmoji}便當份數：${bentoCount}`;

    if (showBreakdown) {
      const parts: string[] = [];
      if (meatCount > 0) parts.push(`葷食：${meatCount}`);
      if (vegCount > 0) parts.push(`素食：${vegCount}`);
      if (parts.length > 0) {
        text += `\n🍱細項分配：${parts.join('、')}`;
      }
      if (customNote.trim()) {
        text += `\n📝備註：${customNote.trim()}`;
      }
    }

    return text;
  }, [currentTheme, stationTitle, formattedReadableDate, bentoCount, showBreakdown, meatCount, vegCount, customNote]);

  // Copy to clipboard with fallback
  const handleCopy = async () => {
    const text = generatedPreviewText;
    let success = false;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        success = true;
      } catch {
        success = fallbackCopy(text);
      }
    } else {
      success = fallbackCopy(text);
    }

    if (success) {
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 2500);
      sounds.play1Up();
      showToast('🎉 已成功複製文字到剪貼簿！');

      // Save log automatically
      saveToHistory();

      // Confetti celebration
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.8 },
          colors: ['#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#fbbf24']
        });
      } catch {
        // ignore
      }
    } else {
      showToast('⚠️ 複製失敗，請手動反白複製。');
    }
  };

  const fallbackCopy = (text: string): boolean => {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      textarea.style.top = '-9999px';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const res = document.execCommand('copy');
      document.body.removeChild(textarea);
      return res;
    } catch {
      return false;
    }
  };

  // LINE Share
  const handleShareLine = () => {
    const encoded = encodeURIComponent(generatedPreviewText);
    const lineUrl = `https://line.me/R/msg/text/?${encoded}`;
    window.open(lineUrl, '_blank', 'noopener,noreferrer');
  };

  // Save to history log
  const saveToHistory = () => {
    const now = new Date();
    const logItem: BentoLog = {
      id: `${dateStr}_${Date.now()}`,
      date: dateStr,
      count: bentoCount,
      meatCount: showBreakdown ? meatCount : undefined,
      vegCount: showBreakdown ? vegCount : undefined,
      note: showBreakdown ? customNote : undefined,
      theme: currentTheme,
      updatedAt: `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
    };

    setLogs((prev) => {
      const filtered = prev.filter((item) => item.date !== dateStr);
      return [logItem, ...filtered].slice(0, 30);
    });
  };

  // Confirm Reset
  const handleConfirmReset = () => {
    setBentoCount(0);
    setMeatCount(0);
    setVegCount(0);
    setCustomNote('');
    setIsResetModalOpen(false);
    sounds.playReset();
    showToast('已將便當數量歸零！');
  };

  // Change theme
  const handleSelectTheme = (themeKey: ThemeKey) => {
    setCurrentTheme(themeKey);
    sounds.playCoin();
  };

  const activeTheme = THEMES[currentTheme];

  return (
    <div className="min-h-screen text-slate-800 flex flex-col justify-between selection:bg-yellow-300 selection:text-amber-950 overflow-x-hidden relative">
      {/* Decorative Mario floating clouds */}
      <div className="fixed top-8 left-4 text-3xl opacity-80 animate-cloud-left pointer-events-none select-none z-0">
        ☁️
      </div>
      <div className="fixed top-20 right-6 text-4xl opacity-80 animate-cloud-right pointer-events-none select-none z-0">
        ☁️
      </div>
      <div className="fixed bottom-12 left-8 text-2xl opacity-60 animate-cloud-right pointer-events-none select-none z-0">
        ☁️
      </div>

      {/* Top Navigation Bar */}
      <header className="w-full bg-amber-400/95 backdrop-blur-md shadow-lg py-3 px-4 sticky top-0 z-20 border-b-4 border-amber-700">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            {/* Cute Cartoon Bento Icon Button / Mascot */}
            <button
              onClick={() => {
                setIsDesktopIconModalOpen(true);
                sounds.playCoin();
              }}
              title="查看可愛卡通便當桌面圖示"
              className="relative group cursor-pointer focus:outline-none"
            >
              <img
                src="/bento-icon.png"
                alt="可愛卡通便當圖示"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl shadow-md border-2 border-amber-700 object-cover group-hover:scale-105 group-active:scale-95 transition-transform"
              />
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-black px-1 rounded-full border border-white shadow animate-pulse">
                桌面
              </span>
            </button>

            <div>
              <h1 className="text-lg sm:text-xl font-black text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.8)] tracking-wide leading-tight flex items-center gap-1.5">
                <span>據點便當統計</span>
              </h1>
              <div className="text-[10px] font-bold text-amber-950 tracking-wider flex items-center gap-1">
                <span className="inline-block w-2 h-2 rounded-full bg-red-500 border border-amber-900"></span>
                <span>瑪麗歐冒險風</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Desktop Icon / PWA Install Button */}
            <button
              onClick={() => {
                if (isInstallable) {
                  install();
                } else {
                  setIsDesktopIconModalOpen(true);
                }
                sounds.playCoin();
              }}
              title="加到桌面可愛圖示"
              className="px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-amber-950 border-2 border-amber-600 shadow active:translate-y-0.5 transition cursor-pointer flex items-center gap-1 text-xs font-black"
            >
              <img src="/bento-icon.png" alt="" className="w-4 h-4 rounded-md object-cover" />
              <span>加到桌面</span>
            </button>

            {/* History Logs Modal Trigger */}
            <button
              onClick={() => setIsHistoryModalOpen(true)}
              title="查看歷史紀錄"
              className="p-1.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-amber-950 border-2 border-amber-600 shadow active:translate-y-0.5 transition cursor-pointer flex items-center justify-center"
            >
              <History className="w-4 h-4" />
            </button>

            {/* Sound Toggle */}
            <button
              onClick={toggleSound}
              title={soundEnabled ? '靜音' : '開啟音效'}
              className="p-1.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-amber-950 border-2 border-amber-600 shadow active:translate-y-0.5 transition cursor-pointer flex items-center justify-center"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-red-700" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-md mx-auto w-full p-4 flex-grow flex flex-col justify-start items-center relative z-10">
        {/* Cute Bento Mascot Announcement Banner */}
        <div
          onClick={() => {
            setIsDesktopIconModalOpen(true);
            sounds.playCoin();
          }}
          className="w-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 border-2 border-amber-600 rounded-2xl p-2.5 mb-3 shadow-md flex items-center justify-between cursor-pointer hover:brightness-105 active:scale-[0.99] transition"
        >
          <div className="flex items-center gap-2.5">
            <img
              src="/bento-icon.png"
              alt="便當Icon"
              className="w-8 h-8 rounded-xl border border-amber-700 shadow-sm object-cover"
            />
            <div className="text-left">
              <div className="text-xs font-black text-amber-950 leading-tight">
                🍱 支援桌面卡通便當 Icon
              </div>
              <div className="text-[10px] font-bold text-amber-900/80">
                點擊查看加到手機或電腦桌面教學
              </div>
            </div>
          </div>
          <span className="text-[11px] font-black bg-white/90 text-amber-950 px-2 py-0.5 rounded-lg border border-amber-500 shadow-sm flex items-center gap-1">
            <span>開啟</span>
            <span>👉</span>
          </span>
        </div>

        {/* Date Selector Card with Quick Navigation */}
        <section className="w-full bg-white/95 backdrop-blur rounded-2xl shadow-lg p-3.5 sm:p-4 mb-4 border-4 border-amber-500">
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="bentoDate" className="text-sm font-black text-amber-900 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-amber-600" />
              <span>統計日期：</span>
            </label>

            {/* Quick date switch buttons */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => shiftDate(-1)}
                className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 active:scale-95 transition cursor-pointer"
              >
                昨天
              </button>
              <button
                type="button"
                onClick={setDateToday}
                className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-amber-950 border border-amber-600 active:scale-95 transition cursor-pointer"
              >
                今天
              </button>
              <button
                type="button"
                onClick={() => shiftDate(1)}
                className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 active:scale-95 transition cursor-pointer"
              >
                明天
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="date"
              id="bentoDate"
              value={dateStr}
              onChange={(e) => {
                setDateStr(e.target.value);
                sounds.playCoin();
              }}
              className="w-full bg-amber-50 border-2 border-amber-300 text-slate-900 text-sm font-black rounded-xl px-3 py-2 focus:ring-2 focus:ring-amber-500 outline-none transition cursor-pointer shadow-inner"
            />
          </div>

          <div className="mt-1.5 text-right">
            <span className="text-[11px] font-bold text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-md border border-amber-300">
              {formattedReadableDate}
            </span>
          </div>
        </section>

        {/* Counter Card */}
        <section className="w-full bg-gradient-to-b from-amber-100 to-yellow-50 rounded-3xl shadow-2xl p-5 sm:p-6 border-4 border-amber-600 flex flex-col items-center relative overflow-hidden mb-4">
          {/* Question block corner accents */}
          <div className="absolute top-2.5 left-2.5 w-7 h-7 bg-amber-500 border-2 border-amber-700 rounded-lg flex items-center justify-center text-xs font-black text-white shadow select-none animate-pulse">
            ?
          </div>
          <div className="absolute top-2.5 right-2.5 w-7 h-7 bg-amber-500 border-2 border-amber-700 rounded-lg flex items-center justify-center text-xs font-black text-white shadow select-none animate-pulse">
            ?
          </div>

          {/* Subtitle / Editable Station Name Badge */}
          <div className="flex items-center gap-1.5 mb-4 max-w-[85%]">
            <div className="text-xs font-black tracking-wider uppercase text-amber-950 flex items-center gap-1.5 bg-amber-200/90 px-3.5 py-1.5 rounded-full border-2 border-amber-400 shadow-sm truncate">
              <span className="animate-coin inline-block text-base">{activeTheme.titleEmoji}</span>
              <span className="truncate">{stationTitle}</span>
            </div>
            <button
              onClick={() => {
                setTempTitle(stationTitle);
                setIsEditTitleModalOpen(true);
              }}
              title="自訂據點名稱"
              className="p-1 rounded-full bg-amber-200 hover:bg-amber-300 text-amber-800 border border-amber-400 transition cursor-pointer"
            >
              <Edit2 className="w-3 h-3" />
            </button>
          </div>

          {/* Counter Controls (-10, -1, Display, +1, +10) */}
          <div className="flex items-center justify-center w-full gap-3 sm:gap-5 my-2">
            {/* Left Controls (-10, -1) */}
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => adjustCount(-10)}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-black text-base shadow-[0_4px_0_#9a3412] active:translate-y-1 transition flex items-center justify-center cursor-pointer select-none border-2 border-orange-700"
                aria-label="減十份"
              >
                -10
              </button>
              <button
                type="button"
                onClick={() => adjustCount(-1)}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-orange-400 hover:bg-orange-500 active:scale-95 text-white font-black text-lg shadow-[0_4px_0_#c2410c] active:translate-y-1 transition flex items-center justify-center cursor-pointer select-none border-2 border-orange-600"
                aria-label="減一份"
              >
                -1
              </button>
            </div>

            {/* Center Coin-box Circle Display */}
            <div className="relative flex items-center justify-center">
              <button
                type="button"
                onClick={() => {
                  setTempDirectInput(String(bentoCount));
                  setIsDirectInputModalOpen(true);
                }}
                title="點擊直接輸入數量"
                className="w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-gradient-to-tr from-yellow-400 via-amber-400 to-yellow-300 shadow-[0_8px_0_#b45309] hover:brightness-105 active:scale-98 transition flex flex-col items-center justify-center text-amber-950 border-4 border-amber-700 relative cursor-pointer select-none group"
              >
                {/* Floating Star */}
                <div className="absolute -top-3.5 text-2xl sm:text-3xl animate-bounce drop-shadow">
                  ⭐
                </div>

                {/* Big Number Display */}
                <span
                  className={`text-5xl sm:text-6xl font-black tracking-tight drop-shadow-md transition-transform ${
                    isBouncing ? 'scale-110' : 'scale-100'
                  }`}
                >
                  {bentoCount}
                </span>

                <span className="text-xs font-black uppercase tracking-wider mt-1 text-amber-900 bg-white/80 px-3 py-0.5 rounded-full border border-amber-500 shadow-sm flex items-center gap-1">
                  <span>份便當</span>
                  <Edit2 className="w-2.5 h-2.5 text-amber-700 opacity-60 group-hover:opacity-100" />
                </span>
              </button>
            </div>

            {/* Right Controls (+1, +10) */}
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => adjustCount(1)}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-black text-lg shadow-[0_4px_0_#065f46] active:translate-y-1 transition flex items-center justify-center cursor-pointer select-none border-2 border-emerald-700"
                aria-label="加一份"
              >
                +1
              </button>
              <button
                type="button"
                onClick={() => adjustCount(10)}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-black text-base shadow-[0_4px_0_#022c22] active:translate-y-1 transition flex items-center justify-center cursor-pointer select-none border-2 border-emerald-800"
                aria-label="加十份"
              >
                +10
              </button>
            </div>
          </div>

          {/* Optional Bento Breakdown Section (葷素/備註) */}
          <div className="w-full mt-4 border-t border-amber-300 pt-3">
            <button
              type="button"
              onClick={() => {
                setShowBreakdown(!showBreakdown);
                sounds.playCoin();
              }}
              className="w-full flex items-center justify-between text-xs font-black text-amber-900 hover:text-amber-950 py-1 px-2 rounded-lg bg-amber-200/60 transition cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Utensils className="w-3.5 h-3.5 text-amber-700" />
                <span>便當葷素細項與備註 (選填)</span>
              </span>
              {showBreakdown ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showBreakdown && (
              <div className="mt-2.5 p-3 bg-amber-50/90 rounded-2xl border-2 border-amber-200 flex flex-col gap-2.5 text-xs animate-in fade-in">
                <div className="grid grid-cols-2 gap-2">
                  {/* Meat count */}
                  <div className="bg-white p-2 rounded-xl border border-amber-200 flex items-center justify-between">
                    <span className="font-bold text-amber-900">🍗 葷食：</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setMeatCount(Math.max(0, meatCount - 1))}
                        className="w-6 h-6 rounded-lg bg-orange-100 hover:bg-orange-200 text-orange-800 flex items-center justify-center font-bold"
                      >
                        -
                      </button>
                      <span className="font-black text-sm w-5 text-center">{meatCount}</span>
                      <button
                        type="button"
                        onClick={() => setMeatCount(meatCount + 1)}
                        className="w-6 h-6 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-800 flex items-center justify-center font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Veg count */}
                  <div className="bg-white p-2 rounded-xl border border-amber-200 flex items-center justify-between">
                    <span className="font-bold text-emerald-900">🥗 素食：</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setVegCount(Math.max(0, vegCount - 1))}
                        className="w-6 h-6 rounded-lg bg-orange-100 hover:bg-orange-200 text-orange-800 flex items-center justify-center font-bold"
                      >
                        -
                      </button>
                      <span className="font-black text-sm w-5 text-center">{vegCount}</span>
                      <button
                        type="button"
                        onClick={() => setVegCount(vegCount + 1)}
                        className="w-6 h-6 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-800 flex items-center justify-center font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* Optional Note */}
                <div>
                  <input
                    type="text"
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    placeholder="補充備註 (如：志工2位、不吃牛...)"
                    className="w-full bg-white border border-amber-200 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Reset Button */}
          <div className="mt-4 w-full">
            <button
              type="button"
              onClick={() => setIsResetModalOpen(true)}
              className="w-full py-2.5 px-4 rounded-xl bg-rose-100 hover:bg-rose-200 active:scale-[0.99] text-rose-700 font-bold text-xs transition border-2 border-rose-300 shadow flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>歸零重新計算</span>
            </button>
          </div>
        </section>

        {/* Preview & Action Card */}
        <section className="w-full bg-white/95 backdrop-blur rounded-2xl shadow-xl p-4 sm:p-5 border-4 border-amber-500">
          <div className="flex flex-col gap-2 mb-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-amber-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>預覽格式與風格</span>
              </h3>
              <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-300">
                一鍵回報格式
              </span>
            </div>

            {/* 5 Emoji Theme Presets */}
            <div className="flex items-center justify-between bg-amber-50/80 p-1.5 rounded-xl border-2 border-amber-200 gap-1 overflow-x-auto no-scrollbar">
              {(Object.keys(THEMES) as ThemeKey[]).map((tKey) => {
                const t = THEMES[tKey];
                const isActive = currentTheme === tKey;
                return (
                  <button
                    key={tKey}
                    type="button"
                    onClick={() => handleSelectTheme(tKey)}
                    className={`px-2.5 py-1 text-xs font-bold rounded-lg border-2 transition active:scale-95 cursor-pointer whitespace-nowrap ${
                      isActive
                        ? t.btnActive
                        : 'border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200 shadow-sm'
                    }`}
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preview Box */}
          <div className="bg-amber-50/90 rounded-xl p-3.5 sm:p-4 text-sm font-mono font-bold text-slate-800 border-2 border-amber-300 whitespace-pre-line leading-relaxed mb-3 shadow-inner relative group">
            {generatedPreviewText}
          </div>

          {/* Action Buttons: Copy & LINE Share */}
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 active:scale-[0.99] text-white font-black shadow-[0_4px_0_#b45309] active:translate-y-1 transition flex items-center justify-center gap-2 cursor-pointer border-2 border-amber-700 text-base"
            >
              {hasCopied ? (
                <>
                  <Check className="w-5 h-5 text-emerald-200 animate-bounce" />
                  <span>已複製完成！</span>
                </>
              ) : (
                <>
                  <Copy className="w-5 h-5" />
                  <span>複製全部文字格式</span>
                </>
              )}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleShareLine}
                className="w-full py-2.5 px-3 rounded-xl bg-[#06C755] hover:bg-[#05b34c] active:scale-[0.99] text-white font-bold text-xs shadow-[0_3px_0_#048b3b] active:translate-y-0.5 transition flex items-center justify-center gap-1.5 cursor-pointer border border-[#048b3b]"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>LINE 分享</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsDesktopIconModalOpen(true);
                  sounds.playCoin();
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-amber-950 font-black text-xs shadow-[0_3px_0_#b45309] active:translate-y-0.5 transition flex items-center justify-center gap-1.5 cursor-pointer border border-amber-600"
              >
                <PlusSquare className="w-3.5 h-3.5 text-amber-900" />
                <span>桌面卡通圖示</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 text-xs font-bold text-white drop-shadow z-10 flex flex-col items-center gap-1">
        <div className="flex items-center gap-1.5">
          <img src="/bento-icon.png" alt="" className="w-4 h-4 rounded object-cover" />
          <span>據點便當統計系統 (冒險風) &copy; 2026</span>
        </div>
      </footer>

      {/* Cute Cartoon Bento Desktop Icon Modal */}
      {isDesktopIconModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full border-4 border-amber-500 shadow-2xl flex flex-col text-center relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setIsDesktopIconModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Cute Bento Icon Image Showcase */}
            <div className="mx-auto mt-2 mb-3 relative">
              <div className="w-28 h-28 sm:w-32 sm:h-32 mx-auto rounded-3xl p-1 bg-gradient-to-tr from-amber-400 to-yellow-300 shadow-xl border-4 border-amber-600 transform hover:scale-105 transition-transform duration-300 relative">
                <img
                  src="/bento-icon.png"
                  alt="可愛卡通便當圖案"
                  className="w-full h-full object-cover rounded-2xl shadow-inner"
                />
                <div className="absolute -top-2 -right-2 text-xl animate-bounce">✨</div>
              </div>
            </div>

            <h3 className="text-lg font-black text-amber-950 mb-1">
              🍱 可愛卡通便當桌面 Icon
            </h3>
            <p className="text-xs text-amber-800 font-medium mb-4">
              將此便當統計小工具加到手機或電腦桌面，點擊圖示即可直接開啟！
            </p>

            {/* Direct PWA Install Button if available */}
            {isInstallable && (
              <button
                type="button"
                onClick={() => {
                  install();
                  setIsDesktopIconModalOpen(false);
                }}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black text-sm shadow-[0_4px_0_#065f46] active:translate-y-1 mb-4 flex items-center justify-center gap-2 cursor-pointer border-2 border-emerald-700"
              >
                <PlusSquare className="w-5 h-5" />
                <span>立即一鍵安裝到桌面</span>
              </button>
            )}

            {/* Platform Guides */}
            <div className="bg-amber-50 rounded-2xl p-3.5 border-2 border-amber-200 text-left space-y-3 mb-4 text-xs">
              {/* iPhone / iPad */}
              <div className="flex items-start gap-2">
                <Smartphone className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-black text-amber-950">🍎 iPhone / iPad (Safari)：</span>
                  <p className="text-slate-600 font-medium mt-0.5">
                    1. 點擊瀏覽器底部的「<strong>分享</strong>」按鈕 📤<br />
                    2. 往下滑動並點選「<strong>加入主畫面</strong>」<br />
                    3. 桌面即會出現可愛卡通便當圖示！
                  </p>
                </div>
              </div>

              {/* Android */}
              <div className="flex items-start gap-2">
                <Smartphone className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-black text-emerald-950">🤖 Android 手機 (Chrome)：</span>
                  <p className="text-slate-600 font-medium mt-0.5">
                    點擊右上角「<strong>選單 ⋮</strong>」➔ 點選「<strong>加到主畫面</strong>」或「<strong>安裝應用程式</strong>」。
                  </p>
                </div>
              </div>

              {/* Desktop Computer */}
              <div className="flex items-start gap-2">
                <Monitor className="w-4 h-4 text-blue-700 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-black text-blue-950">💻 電腦 (Chrome / Edge)：</span>
                  <p className="text-slate-600 font-medium mt-0.5">
                    點擊上方網址列最右側的「<strong>安裝電腦版應用程式</strong>」或「<strong>建立捷徑</strong>」。
                  </p>
                </div>
              </div>
            </div>

            {/* Download Icon Option */}
            <div className="flex gap-2">
              <a
                href="/bento-icon.png"
                download="cute-bento-icon.png"
                className="flex-1 py-2.5 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs border border-amber-300 flex items-center justify-center gap-1.5 transition"
              >
                <Download className="w-4 h-4" />
                <span>下載便當圖片</span>
              </a>
              <button
                type="button"
                onClick={() => setIsDesktopIconModalOpen(false)}
                className="flex-1 py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-[0_3px_0_#b45309] active:translate-y-0.5"
              >
                我知道了
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {isResetModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 max-w-xs w-full border-4 border-amber-500 shadow-2xl text-center transform scale-100 transition-all">
            <div className="text-4xl mb-2 animate-bounce">🍄❓</div>
            <h3 className="text-lg font-black text-slate-800 mb-2">確認歸零</h3>
            <p className="text-xs text-slate-600 mb-5 font-medium">
              確定要將便當數量歸零重新計算嗎？
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition cursor-pointer border border-slate-300"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs transition cursor-pointer shadow-[0_3px_0_#9f1239] active:translate-y-0.5"
              >
                確定歸零
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Direct Input Modal */}
      {isDirectInputModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 max-w-xs w-full border-4 border-amber-500 shadow-2xl text-center">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-black text-amber-950 flex items-center gap-1.5">
                <span>⭐</span>
                <span>直接輸入便當總數</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsDirectInputModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleDirectInputSubmit}>
              <input
                type="number"
                min="0"
                max="999"
                autoFocus
                value={tempDirectInput}
                onChange={(e) => setTempDirectInput(e.target.value)}
                className="w-full text-center text-4xl font-black py-3 px-4 bg-amber-50 border-2 border-amber-400 rounded-2xl mb-4 focus:ring-2 focus:ring-amber-500 outline-none text-amber-950"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsDirectInputModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-[0_3px_0_#b45309] active:translate-y-0.5 cursor-pointer"
                >
                  確認送出
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Station Title Modal */}
      {isEditTitleModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 max-w-xs w-full border-4 border-amber-500 shadow-2xl text-center">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-black text-amber-950 flex items-center gap-1.5">
                <span>✏️</span>
                <span>自訂據點/活動名稱</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsEditTitleModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              value={tempTitle}
              onChange={(e) => setTempTitle(e.target.value)}
              placeholder="例如：陽光失智據點便當總數"
              className="w-full text-center font-bold text-sm py-2 px-3 bg-amber-50 border-2 border-amber-400 rounded-xl mb-4 focus:ring-2 focus:ring-amber-500 outline-none text-slate-800"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setStationTitle('失智據點便當總數');
                  setIsEditTitleModalOpen(false);
                }}
                className="py-2 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs cursor-pointer"
              >
                恢復預設
              </button>
              <button
                type="button"
                onClick={() => {
                  if (tempTitle.trim()) {
                    setStationTitle(tempTitle.trim());
                  }
                  setIsEditTitleModalOpen(false);
                  sounds.playCoin();
                }}
                className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-[0_3px_0_#b45309] active:translate-y-0.5 cursor-pointer"
              >
                儲存名稱
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {isHistoryModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full border-4 border-amber-500 shadow-2xl flex flex-col max-h-[80vh]">
            <div className="flex items-center justify-between border-b border-amber-200 pb-3 mb-3">
              <h3 className="text-base font-black text-amber-950 flex items-center gap-2">
                <History className="w-4 h-4 text-amber-600" />
                <span>歷史統計紀錄</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsHistoryModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* List */}
            <div className="flex-grow overflow-y-auto space-y-2 pr-1">
              {logs.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400 font-medium">
                  尚無歷史紀錄，每次點擊「複製文字」時會自動記錄喔！
                </div>
              ) : (
                logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-black text-amber-950 flex items-center gap-1">
                        <span>{THEMES[log.theme]?.titleEmoji || '🍄'}</span>
                        <span>{log.date}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {log.meatCount || log.vegCount
                          ? `葷: ${log.meatCount || 0} | 素: ${log.vegCount || 0}`
                          : '總數紀錄'}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-base text-amber-600 bg-white px-2 py-0.5 rounded-lg border border-amber-200 shadow-sm">
                        {log.count} 份
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setDateStr(log.date);
                          setBentoCount(log.count);
                          if (log.meatCount !== undefined) setMeatCount(log.meatCount);
                          if (log.vegCount !== undefined) setVegCount(log.vegCount);
                          setIsHistoryModalOpen(false);
                          sounds.playCoin();
                          showToast(`已載入 ${log.date} 的紀錄 (${log.count}份)`);
                        }}
                        title="載入至主畫面"
                        className="p-1 rounded-lg bg-amber-200 hover:bg-amber-300 text-amber-900 cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {logs.length > 0 && (
              <div className="mt-3 pt-2 border-t border-slate-100 flex justify-between items-center">
                <span className="text-[11px] text-slate-400 font-medium">共 {logs.length} 筆歷史紀錄</span>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('確定要清除所有歷史紀錄嗎？')) {
                      setLogs([]);
                    }
                  }}
                  className="text-[11px] text-rose-600 hover:text-rose-700 flex items-center gap-1 font-bold cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>清除全部</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      <div
        className={`fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-slate-900 text-white px-5 py-3 rounded-2xl text-sm font-bold shadow-2xl transition-all duration-300 z-50 flex items-center gap-2 border-2 border-amber-400 pointer-events-none ${
          toastMessage ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <span className="text-emerald-400 text-base">✓</span>
        <span>{toastMessage}</span>
      </div>
    </div>
  );
}
