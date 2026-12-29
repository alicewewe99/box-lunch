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
  Utensils,
  Trash2,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Download,
  Smartphone,
  Monitor,
  PlusSquare,
  Minus,
  Plus,
} from 'lucide-react';
import { sounds } from './utils/audio';
import { usePWAInstall } from './hooks/usePWAInstall';
const DESKTOP_ICON_IMG = '/assets/aistudio/22EB19F8-62C8-46BF-892C-C5057DBA9DF5_aa4e439b.png';
import lunchSceneImg from './assets/images/wizard_panda_friends_lunch_1798535680749.jpg';

type ThemeKey = 'capy' | 'mario' | 'cute' | 'classic' | 'star' | 'flower';

interface ThemeDef {
  key: ThemeKey;
  label: string;
  titleEmoji: string;
  bentoEmoji: string;
}

const THEMES: Record<ThemeKey, ThemeDef> = {
  capy: {
    key: 'capy',
    label: '🍊 水豚日常',
    titleEmoji: '🍊',
    bentoEmoji: '🍱',
  },
  mario: {
    key: 'mario',
    label: '🍄 蘑菇王國',
    titleEmoji: '🍄',
    bentoEmoji: '🍱',
  },
  cute: {
    key: 'cute',
    label: '🐱 萌寵便當',
    titleEmoji: '🐾',
    bentoEmoji: '🍱',
  },
  classic: {
    key: 'classic',
    label: '✨ 經典美食',
    titleEmoji: '✨',
    bentoEmoji: '🍱',
  },
  star: {
    key: 'star',
    label: '⭐ 星星無敵',
    titleEmoji: '⭐',
    bentoEmoji: '🍱',
  },
  flower: {
    key: 'flower',
    label: '🌷 火花精靈',
    titleEmoji: '🌷',
    bentoEmoji: '🍱',
  },
};

const THEME_KEYS: ThemeKey[] = ['capy', 'mario', 'cute', 'classic', 'star', 'flower'];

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

function getTodayDateString(): string {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export default function App() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const [bentoCount, setBentoCount] = useState<number>(() => {
    const saved = localStorage.getItem('bento_count_current');
    return saved !== null ? Math.max(0, parseInt(saved, 10) || 0) : 0;
  });

  const [dateStr, setDateStr] = useState<string>(getTodayDateString);

  const [currentTheme, setCurrentTheme] = useState<ThemeKey>(() => {
    const saved = localStorage.getItem('bento_theme_current') as ThemeKey | null;
    return saved && saved in THEMES ? saved : 'capy';
  });

  const [stationTitle, setStationTitle] = useState<string>(() => {
    return localStorage.getItem('bento_station_title') || '失智據點便當總數';
  });

  const [showBreakdown, setShowBreakdown] = useState<boolean>(() => {
    return localStorage.getItem('bento_show_breakdown') === 'true';
  });
  const [meatCount, setMeatCount] = useState<number>(0);
  const [vegCount, setVegCount] = useState<number>(0);
  const [customNote, setCustomNote] = useState<string>('');

  const [soundEnabled, setSoundEnabled] = useState<boolean>(sounds.enabled);

  // Image load fallbacks
  const [iconImgError, setIconImgError] = useState<boolean>(false);
  const [sceneImgError, setSceneImgError] = useState<boolean>(false);

  // Modals & transient UI states
  const [isResetModalOpen, setIsResetModalOpen] = useState<boolean>(false);
  const [isDirectInputModalOpen, setIsDirectInputModalOpen] = useState<boolean>(false);
  const [tempDirectInput, setTempDirectInput] = useState<string>('');
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState<boolean>(false);
  const [confirmClearHistory, setConfirmClearHistory] = useState<boolean>(false);
  const [isEditTitleModalOpen, setIsEditTitleModalOpen] = useState<boolean>(false);
  const [tempTitle, setTempTitle] = useState<string>('');
  const [isDesktopIconModalOpen, setIsDesktopIconModalOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hasCopied, setHasCopied] = useState<boolean>(false);
  const [isBouncing, setIsBouncing] = useState<boolean>(false);

  const [logs, setLogs] = useState<BentoLog[]>(() => {
    try {
      const saved = localStorage.getItem('bento_history_logs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const toastTimeoutRef = useRef<number | null>(null);
  const bounceTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    localStorage.setItem('bento_count_current', String(bentoCount));
  }, [bentoCount]);

  useEffect(() => {
    localStorage.setItem('bento_theme_current', currentTheme);
  }, [currentTheme]);

  useEffect(() => {
    localStorage.setItem('bento_station_title', stationTitle);
  }, [stationTitle]);

  useEffect(() => {
    localStorage.setItem('bento_show_breakdown', String(showBreakdown));
  }, [showBreakdown]);

  useEffect(() => {
    localStorage.setItem('bento_history_logs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) window.clearTimeout(toastTimeoutRef.current);
      if (bounceTimeoutRef.current) window.clearTimeout(bounceTimeoutRef.current);
    };
  }, []);

  const triggerCountAnimation = () => {
    if (bounceTimeoutRef.current) window.clearTimeout(bounceTimeoutRef.current);
    setIsBouncing(true);
    bounceTimeoutRef.current = window.setTimeout(() => setIsBouncing(false), 160);
  };

  const adjustCount = (delta: number) => {
    setBentoCount((prev) => Math.max(0, prev + delta));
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

  const showToast = (msg: string) => {
    if (toastTimeoutRef.current) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    setToastMessage(msg);
    toastTimeoutRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  const handleDirectInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(tempDirectInput, 10);
    if (!isNaN(val) && val >= 0) {
      setBentoCount(Math.min(999, val));
      triggerCountAnimation();
      sounds.playCoin();
      showToast(`已設定數量為 ${Math.min(999, val)} 份`);
    }
    setIsDirectInputModalOpen(false);
  };

  const toggleSound = () => {
    const nextState = sounds.toggleSound();
    setSoundEnabled(nextState);
    showToast(nextState ? '已開啟音效' : '已切換為靜音');
  };

  const formattedReadableDate = useMemo(() => {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return dateStr;
    const dateObj = new Date(y, m - 1, d);
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    const rocYear = y - 1911;
    const yearStr = rocYear >= 1 ? String(rocYear) : String(y);
    const mm = String(m).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    return `${yearStr}／${mm}／${dd}（W${weekdays[dateObj.getDay()]}）`;
  }, [dateStr]);

  const shortDateHeader = useMemo(() => {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return '';
    const dateObj = new Date(y, m - 1, d);
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    return `${m}/${d} (${weekdays[dateObj.getDay()]})`;
  }, [dateStr]);

  const todayStr = getTodayDateString();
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
    setDateStr(getTodayDateString());
    sounds.playCoin();
  };

  const activeTheme = THEMES[currentTheme] || THEMES.capy;

  const generatedPreviewText = useMemo(() => {
    let text = `${activeTheme.titleEmoji}${stationTitle}\n📅日期：${formattedReadableDate}\n${activeTheme.bentoEmoji}便當份數：${bentoCount}份`;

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
  }, [activeTheme, stationTitle, formattedReadableDate, bentoCount, showBreakdown, meatCount, vegCount, customNote]);

  const lineShareUrl = useMemo(() => {
    return `https://line.me/R/msg/text/?${encodeURIComponent(generatedPreviewText)}`;
  }, [generatedPreviewText]);

  const saveToHistory = () => {
    const now = new Date();
    const logItem: BentoLog = {
      id: `${dateStr}_${Date.now()}`,
      date: dateStr,
      count: bentoCount,
      meatCount: showBreakdown ? meatCount : undefined,
      vegCount: showBreakdown ? vegCount : undefined,
      note: showBreakdown && customNote.trim() ? customNote.trim() : undefined,
      theme: currentTheme,
      updatedAt: `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`,
    };

    setLogs((prev) => {
      const filtered = prev.filter((item) => item.date !== dateStr);
      return [logItem, ...filtered].slice(0, 30);
    });
  };

  const fallbackCopy = (text: string): boolean => {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.className = 'fixed -left-[9999px] -top-[9999px]';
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
      window.setTimeout(() => setHasCopied(false), 2400);
      sounds.play1Up();
      showToast('已複製回報文字到剪貼簿');
      saveToHistory();

      try {
        confetti({
          particleCount: 44,
          spread: 58,
          origin: { y: 0.78 },
          colors: ['#7D2E3B', '#E5B54B', '#3E6E5E', '#8869A8', '#F2D5DC'],
        });
      } catch {
        // Ignore reduced-motion or canvas failures
      }
    } else {
      showToast('複製失敗，請長按或反白文字手動複製');
    }
  };

  const handleConfirmReset = () => {
    setBentoCount(0);
    setMeatCount(0);
    setVegCount(0);
    setCustomNote('');
    setIsResetModalOpen(false);
    sounds.playReset();
    showToast('已將便當數量歸零');
  };

  const handleSelectTheme = (themeKey: ThemeKey) => {
    setCurrentTheme(themeKey);
    sounds.playCoin();
  };

  const handleInstallAction = async () => {
    sounds.playCoin();
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        setIsDesktopIconModalOpen(false);
        showToast('已開始安裝到桌面');
        return;
      }
    }
    setIsDesktopIconModalOpen(true);
  };

  const breakdownSum = meatCount + vegCount;
  const showBreakdownHint = showBreakdown && breakdownSum > 0 && breakdownSum !== bentoCount;

  const renderIconThumbnail = (sizeClass: string, radiusClass: string) => {
    if (iconImgError) {
      return (
        <div
          className={`${sizeClass} ${radiusClass} bg-[#FFFDF8] border-[1.5px] border-[#7D2E3B]/35 flex items-center justify-center text-lg select-none shrink-0`}
          aria-hidden="true"
        >
          🐼
        </div>
      );
    }
    return (
      <img
        src={DESKTOP_ICON_IMG}
        alt="水彩繪本風格的魔法帽貓熊與花栗鼠、小白兔開心吃便當圖示"
        referrerPolicy="no-referrer"
        onError={() => setIconImgError(true)}
        className={`${sizeClass} ${radiusClass} object-cover border-[1.5px] border-[#7D2E3B]/35 shrink-0 bg-[#FFFDF8]`}
      />
    );
  };

  return (
    <div className="min-h-screen flex flex-col justify-between text-[#34232A] relative overflow-x-clip">
      {/* Subtle tactile warm paper grain overlay */}
      <div className="fixed inset-0 paper-grain pointer-events-none z-0" aria-hidden="true" />

      {/* Compact Sticky Top Bar with Enchanted Watercolor Ribbon Trim */}
      <header className="sticky top-0 z-20 w-full bg-[#F9F3E7]/94 backdrop-blur-sm border-b border-[#7D2E3B]/18">
        <div className="w-full h-1.5 storybook-ribbon" aria-hidden="true" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
          {/* Brand Zone: Wizard Panda Avatar + Single-line Title */}
          <button
            type="button"
            onClick={() => {
              sounds.playCoin();
              setIsDesktopIconModalOpen(true);
            }}
            className="flex items-center gap-2.5 min-h-[44px] text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#3E6E5E] focus-visible:outline-offset-2 rounded-xl shrink-0"
            title="檢視貓熊魔法午餐桌面圖示"
          >
            {renderIconThumbnail(
              'w-9 h-9 transition-transform duration-150 group-hover:scale-105',
              'rounded-xl'
            )}
            <span className="font-storybook text-lg sm:text-xl font-black tracking-tight text-[#34232A] whitespace-nowrap shrink-0">
              據點便當統計
            </span>
          </button>

          {/* Navigation Utility Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setConfirmClearHistory(false);
                setIsHistoryModalOpen(true);
              }}
              aria-label="查看歷史紀錄"
              title="查看歷史紀錄"
              className="min-h-[40px] min-w-[40px] sm:px-3 flex items-center justify-center gap-1.5 rounded-xl text-sm font-medium text-[#4A3540] hover:bg-[#EAE0D4] active:scale-[0.98] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#3E6E5E]"
            >
              <History className="w-[18px] h-[18px] text-[#3E6E5E]" />
              <span className="hidden sm:inline">歷史紀錄</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? '關閉音效' : '開啟音效'}
              title={soundEnabled ? '關閉音效' : '開啟音效'}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#4A3540] hover:bg-[#EAE0D4] active:scale-[0.98] transition-all duration-150 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#3E6E5E]"
            >
              {soundEnabled ? (
                <Volume2 className="w-[18px] h-[18px] text-[#3E6E5E]" />
              ) : (
                <VolumeX className="w-[18px] h-[18px] text-[#7D2E3B]" />
              )}
            </button>

            {!isInstalled && (
              <button
                type="button"
                onClick={handleInstallAction}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#3E6E5E] hover:bg-[#30584A] active:translate-y-[1px] text-[#FFFDF8] text-xs sm:text-sm font-bold shadow-[0_2px_0_#224237] transition-all duration-150 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#34232A] focus-visible:outline-offset-2"
              >
                <PlusSquare className="w-4 h-4 shrink-0" />
                <span>加到桌面</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Stationery Workbench */}
      <main className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-8 flex-grow">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
          {/* Left Column: Storybook Illustration Banner + Primary Counter */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Enchanted Woodland Watercolor Lunch Scene */}
            <figure className="w-full rounded-3xl overflow-hidden border-[1.5px] border-[#7D2E3B]/20 bg-[#FFFDF8] shadow-[0_3px_0_rgba(125,46,59,0.09)]">
              <div className="relative w-full aspect-[16/9] bg-[#EFE5D9] overflow-hidden">
                {sceneImgError ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-center bg-gradient-to-br from-[#F7E9D6] via-[#F1E8F7] to-[#E1F0EB]">
                    <span className="text-4xl" aria-hidden="true">
                      🍱
                    </span>
                    <p className="font-storybook text-base font-bold text-[#34232A]">
                      貓熊與朋友們的魔法森林午餐
                    </p>
                  </div>
                ) : (
                  <img
                    src={lunchSceneImg}
                    alt="在水彩魔法森林裡，戴著酒紅星星魔法帽與格紋披風的貓熊，正與花栗鼠、小白兔和貓頭鷹朋友們在野餐墊上開心一起吃午餐便當"
                    referrerPolicy="no-referrer"
                    onError={() => setSceneImgError(true)}
                    className="w-full h-full object-cover object-center block"
                  />
                )}
              </div>
              <figcaption className="px-5 py-2.5 flex items-center justify-between gap-3 text-xs text-[#68525D] border-t border-[#7D2E3B]/12 bg-[#FFFDF8]">
                <span className="font-storybook font-bold text-[#7D2E3B] truncate">
                  貓熊與朋友們 · 魔法森林午餐時光
                </span>
                <span className="whitespace-nowrap shrink-0 tabular-nums text-[#7A636E]">
                  {formattedReadableDate}
                </span>
              </figcaption>
            </figure>

            {/* Primary Bento Counter Card */}
            <section
              aria-label="便當數量計算區"
              className="w-full bg-[#FFFDF8] rounded-3xl border-[1.5px] border-[#3E6E5E]/25 shadow-[0_3px_0_rgba(125,46,59,0.1)] p-5 sm:p-7"
            >
              {/* Station Title Row */}
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#3E6E5E]/14">
                <div className="flex items-center gap-1.5 min-w-0">
                  <h1 className="font-storybook text-xl sm:text-2xl font-black text-[#34232A] truncate">
                    {stationTitle}
                  </h1>
                  <button
                    type="button"
                    onClick={() => {
                      setTempTitle(stationTitle);
                      setIsEditTitleModalOpen(true);
                    }}
                    aria-label="修改據點名稱"
                    title="修改據點名稱"
                    className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#7A636E] hover:text-[#34232A] hover:bg-[#EFE5D9] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#3E6E5E]"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-xs sm:text-sm font-medium text-[#7A636E] whitespace-nowrap shrink-0 tabular-nums">
                  {shortDateHeader}
                </span>
              </div>

              {/* Date Picker & Quick Switch Row */}
              <div className="py-4 border-b border-[#3E6E5E]/14 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label
                  htmlFor="bentoDate"
                  className="text-sm font-bold text-[#4A3540] flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Calendar className="w-4 h-4 text-[#7D2E3B]" />
                  <span>統計日期</span>
                </label>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
                  <input
                    type="date"
                    id="bentoDate"
                    value={dateStr}
                    onChange={(e) => {
                      setDateStr(e.target.value);
                      sounds.playCoin();
                    }}
                    className="flex-1 sm:w-44 min-h-[44px] bg-[#F4ECE2] border border-[#3E6E5E]/25 text-[#34232A] text-sm font-bold tabular-nums rounded-xl px-3 py-2 focus-visible:outline-2 focus-visible:outline-[#3E6E5E] cursor-pointer"
                  />

                  <div
                    role="group"
                    aria-label="快速切換日期"
                    className="inline-flex items-center p-1 rounded-xl bg-[#EFE5D9] border border-[#3E6E5E]/16 shrink-0"
                  >
                    <button
                      type="button"
                      onClick={() => shiftDate(-1)}
                      className="min-h-[36px] px-2.5 text-xs font-bold rounded-lg text-[#4A3540] hover:bg-[#FFFDF8]/80 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      昨天
                    </button>
                    <button
                      type="button"
                      onClick={setDateToday}
                      className={`min-h-[36px] px-2.5 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        dateStr === todayStr
                          ? 'bg-[#FFFDF8] text-[#7D2E3B] shadow-xs'
                          : 'text-[#4A3540] hover:bg-[#FFFDF8]/80'
                      }`}
                    >
                      今天
                    </button>
                    <button
                      type="button"
                      onClick={() => shiftDate(1)}
                      className="min-h-[36px] px-2.5 text-xs font-bold rounded-lg text-[#4A3540] hover:bg-[#FFFDF8]/80 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      明天
                    </button>
                  </div>
                </div>
              </div>

              {/* Main Focal Counter Stage */}
              <div className="py-7 sm:py-9 flex items-center justify-center gap-3.5 sm:gap-7">
                {/* Left Decrement Controls (-10, -1) in Cranberry Holly Red */}
                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => adjustCount(-10)}
                    aria-label="減少十份便當"
                    className="w-15 h-15 sm:w-17 sm:h-17 rounded-2xl bg-[#7D2E3B] hover:bg-[#66232F] active:translate-y-[2px] text-[#FFFDF8] font-storybook font-black text-base sm:text-lg tabular-nums border-[1.5px] border-[#4E1922] shadow-[0_3px_0_#4E1922] active:shadow-[0_1px_0_#4E1922] transition-all duration-150 flex items-center justify-center cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-[#34232A] focus-visible:outline-offset-2"
                  >
                    -10
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustCount(-1)}
                    aria-label="減少一份便當"
                    className="w-15 h-15 sm:w-17 sm:h-17 rounded-2xl bg-[#A94B5B] hover:bg-[#943E4D] active:translate-y-[2px] text-[#FFFDF8] font-storybook font-black text-lg sm:text-xl tabular-nums border-[1.5px] border-[#762E3A] shadow-[0_3px_0_#762E3A] active:shadow-[0_1px_0_#762E3A] transition-all duration-150 flex items-center justify-center cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-[#34232A] focus-visible:outline-offset-2"
                  >
                    -1
                  </button>
                </div>

                {/* Center Glowing Star Lantern Medallion */}
                <button
                  type="button"
                  onClick={() => {
                    setTempDirectInput(String(bentoCount));
                    setIsDirectInputModalOpen(true);
                  }}
                  title="點擊直接輸入便當數量"
                  aria-label={`目前便當總數 ${bentoCount} 份，點擊直接輸入數字`}
                  className="w-40 h-40 sm:w-48 sm:h-48 rounded-full bg-[#FDF1CF] hover:bg-[#FBE7B3] active:scale-[0.98] border-[3px] border-[#8B3B48]/80 ring-4 ring-[#8E6FB0]/22 shadow-[0_6px_0_rgba(125,46,59,0.16)] transition-all duration-150 flex flex-col items-center justify-center text-[#34232A] cursor-pointer select-none group relative focus-visible:outline-2 focus-visible:outline-[#3E6E5E] focus-visible:outline-offset-4"
                >
                  <span
                    className={`font-storybook text-6xl sm:text-7xl font-black tracking-tight tabular-nums leading-none transition-transform duration-150 ${
                      isBouncing ? 'scale-110' : 'scale-100'
                    }`}
                  >
                    {bentoCount}
                  </span>
                  <span className="mt-2.5 text-xs sm:text-sm font-bold text-[#68525D] flex items-center gap-1">
                    <span>份便當</span>
                    <Edit2 className="w-3 h-3 opacity-60 group-hover:opacity-100 transition-opacity" />
                  </span>
                </button>

                {/* Right Increment Controls (+1, +10) in Pine Evergreen */}
                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => adjustCount(1)}
                    aria-label="增加一份便當"
                    className="w-15 h-15 sm:w-17 sm:h-17 rounded-2xl bg-[#568B77] hover:bg-[#477664] active:translate-y-[2px] text-[#FFFDF8] font-storybook font-black text-lg sm:text-xl tabular-nums border-[1.5px] border-[#33594B] shadow-[0_3px_0_#33594B] active:shadow-[0_1px_0_#33594B] transition-all duration-150 flex items-center justify-center cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-[#34232A] focus-visible:outline-offset-2"
                  >
                    +1
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustCount(10)}
                    aria-label="增加十份便當"
                    className="w-15 h-15 sm:w-17 sm:h-17 rounded-2xl bg-[#3E6E5E] hover:bg-[#30584A] active:translate-y-[2px] text-[#FFFDF8] font-storybook font-black text-base sm:text-lg tabular-nums border-[1.5px] border-[#224237] shadow-[0_3px_0_#224237] active:shadow-[0_1px_0_#224237] transition-all duration-150 flex items-center justify-center cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-[#34232A] focus-visible:outline-offset-2"
                  >
                    +10
                  </button>
                </div>
              </div>

              {/* Optional Diet Breakdown & Note (Hairline Separated) */}
              <div className="border-t border-[#3E6E5E]/14 pt-3.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowBreakdown((prev) => !prev);
                    sounds.playCoin();
                  }}
                  aria-expanded={showBreakdown}
                  className="w-full min-h-[44px] flex items-center justify-between px-2 rounded-xl text-sm font-bold text-[#4A3540] hover:bg-[#F1E6DC] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-[#3E6E5E]" />
                    <span>便當葷素細項與備註</span>
                    <span className="text-xs font-normal text-[#7A636E]">選填</span>
                  </span>
                  {showBreakdown ? (
                    <ChevronUp className="w-4 h-4 text-[#7A636E]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#7A636E]" />
                  )}
                </button>

                {showBreakdown && (
                  <div className="pt-3 pb-1 px-1 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="flex items-center justify-between py-2 px-3 rounded-xl bg-[#F4ECE2]">
                        <span className="text-sm font-bold text-[#34232A]">葷食</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setMeatCount((c) => Math.max(0, c - 1))}
                            aria-label="減少一份葷食"
                            className="w-9 h-9 rounded-lg bg-[#F5E2E5] hover:bg-[#EBD0D5] text-[#66232F] flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="font-storybook font-black text-base tabular-nums w-7 text-center text-[#34232A]">
                            {meatCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setMeatCount((c) => c + 1)}
                            aria-label="增加一份葷食"
                            className="w-9 h-9 rounded-lg bg-[#DCECE6] hover:bg-[#CBE0D8] text-[#3E6E5E] flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between py-2 px-3 rounded-xl bg-[#F4ECE2]">
                        <span className="text-sm font-bold text-[#34232A]">素食</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setVegCount((c) => Math.max(0, c - 1))}
                            aria-label="減少一份素食"
                            className="w-9 h-9 rounded-lg bg-[#F5E2E5] hover:bg-[#EBD0D5] text-[#66232F] flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="font-storybook font-black text-base tabular-nums w-7 text-center text-[#34232A]">
                            {vegCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setVegCount((c) => c + 1)}
                            aria-label="增加一份素食"
                            className="w-9 h-9 rounded-lg bg-[#DCECE6] hover:bg-[#CBE0D8] text-[#3E6E5E] flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {showBreakdownHint && (
                      <p className="text-xs text-[#66232F] px-1">
                        小提醒：葷素合計為 {breakdownSum} 份，與目前總數 {bentoCount} 份不同。
                      </p>
                    )}

                    <input
                      type="text"
                      value={customNote}
                      onChange={(e) => setCustomNote(e.target.value)}
                      placeholder="補充備註（例如：志工 2 位、少飯、不吃牛）"
                      className="w-full min-h-[44px] bg-[#F4ECE2] border border-[#3E6E5E]/20 rounded-xl px-3.5 py-2 text-sm text-[#34232A] placeholder:text-[#8A727D] focus-visible:outline-2 focus-visible:outline-[#3E6E5E]"
                    />
                  </div>
                )}
              </div>

              {/* Quiet Reset Control */}
              <div className="mt-4 pt-3 border-t border-[#3E6E5E]/12 flex justify-center">
                <button
                  type="button"
                  onClick={() => setIsResetModalOpen(true)}
                  disabled={bentoCount === 0 && meatCount === 0 && vegCount === 0 && !customNote}
                  className="min-h-[44px] px-5 py-2 rounded-xl text-sm font-bold text-[#66232F] hover:bg-[#F5E2E5] disabled:opacity-40 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>歸零重新計算</span>
                </button>
              </div>
            </section>
          </div>

          {/* Right Column: Memo Preview, Style Selector & Desktop Icon Shortcut */}
          <div className="lg:col-span-5 flex flex-col gap-5 lg:sticky lg:top-22">
            {/* Preview & Copy Card */}
            <section
              aria-label="預覽回報格式與複製"
              className="w-full bg-[#FFFDF8] rounded-3xl border-[1.5px] border-[#3E6E5E]/25 shadow-[0_3px_0_rgba(125,46,59,0.1)] p-5 sm:p-6"
            >
              <div className="flex items-baseline justify-between gap-2 mb-3.5">
                <h2 className="font-storybook text-lg font-black text-[#34232A]">
                  預覽格式與複製
                </h2>
                <span className="text-xs text-[#7A636E] whitespace-nowrap">一鍵複製回報</span>
              </div>

              {/* Interactive Theme Emoji Selector */}
              <div
                role="group"
                aria-label="選擇回報文字表情風格"
                className="grid grid-cols-3 gap-1.5 mb-4"
              >
                {THEME_KEYS.map((tKey) => {
                  const t = THEMES[tKey];
                  const isActive = currentTheme === tKey;
                  return (
                    <button
                      key={tKey}
                      type="button"
                      onClick={() => handleSelectTheme(tKey)}
                      aria-pressed={isActive}
                      className={`min-h-[40px] px-2 py-1.5 text-xs font-bold rounded-xl border transition-all duration-150 cursor-pointer whitespace-nowrap truncate ${
                        isActive
                          ? 'bg-[#FDF1CF] border-[#7D2E3B]/65 text-[#34232A] shadow-[0_2px_0_rgba(125,46,59,0.16)]'
                          : 'bg-[#F4ECE2]/85 border-[#3E6E5E]/15 text-[#68525D] hover:bg-[#EFE5D9] hover:text-[#34232A]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {/* Warm Ruled Stationery Preview */}
              <div
                aria-live="polite"
                className="memo-ruled rounded-2xl px-4 py-3 text-sm font-mono font-medium text-[#34232A] border border-[#3E6E5E]/22 whitespace-pre-line mb-4 select-all min-h-[120px]"
              >
                {generatedPreviewText}
              </div>

              {/* Copy & Share Actions */}
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="w-full min-h-[52px] px-5 py-3 rounded-2xl bg-[#7D2E3B] hover:bg-[#66232F] active:translate-y-[2px] text-[#FFFDF8] font-storybook font-black text-base border-[1.5px] border-[#4E1922] shadow-[0_3px_0_#4E1922] active:shadow-[0_1px_0_#4E1922] transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#34232A] focus-visible:outline-offset-2"
                >
                  {hasCopied ? (
                    <>
                      <Check className="w-5 h-5" />
                      <span>已複製完成</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-5 h-5" />
                      <span>複製全部文字格式</span>
                    </>
                  )}
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={lineShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#3E6E5E] hover:bg-[#30584A] active:translate-y-[1px] text-[#FFFDF8] font-bold text-sm border border-[#224237] shadow-[0_2px_0_#224237] transition-all duration-150 flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Share2 className="w-4 h-4 shrink-0" />
                    <span>LINE 分享</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      sounds.playCoin();
                      setIsDesktopIconModalOpen(true);
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#EFE5D9] hover:bg-[#E5D8C9] active:translate-y-[1px] text-[#34232A] font-bold text-sm border border-[#3E6E5E]/25 shadow-[0_2px_0_rgba(125,46,59,0.14)] transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-4 h-4 shrink-0 text-[#7D2E3B]" />
                    <span>桌面圖示</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Wizard Panda Desktop Icon Preview Tile */}
            <button
              type="button"
              onClick={handleInstallAction}
              className="w-full bg-[#FFFDF8] hover:bg-[#F8F0E5] active:scale-[0.99] rounded-3xl border-[1.5px] border-[#7D2E3B]/20 shadow-[0_3px_0_rgba(125,46,59,0.08)] p-4 flex items-center gap-3.5 text-left transition-all duration-150 cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#3E6E5E]"
            >
              {renderIconThumbnail('w-14 h-14', 'rounded-2xl')}
              <div className="min-w-0 flex-grow">
                <p className="font-storybook text-sm font-black text-[#34232A] truncate">
                  貓熊魔法午餐桌面圖示
                </p>
                <p className="text-xs text-[#7A636E] mt-0.5 leading-snug">
                  {isInstallable
                    ? '點此直接安裝至手機或電腦桌面'
                    : '查看加入主畫面步驟或下載高清圖示'}
                </p>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#3E6E5E] group-hover:text-[#7D2E3B] shrink-0 transition-colors" />
            </button>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 text-center py-5 px-4 text-xs text-[#7A636E]">
        <span>據點便當統計</span>
        <span className="mx-2" aria-hidden="true">
          ·
        </span>
        <span>魔法森林午餐小世界</span>
        <span className="mx-2" aria-hidden="true">
          ·
        </span>
        <span>&copy; 2026</span>
      </footer>

      {/* Desktop Icon & PWA Install Modal */}
      {isDesktopIconModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="desktop-icon-title"
          className="fixed inset-0 bg-[#24171D]/45 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          onClick={() => setIsDesktopIconModalOpen(false)}
        >
          <div
            className="bg-[#FFFDF8] rounded-3xl p-6 max-w-sm w-full border-[1.5px] border-[#3E6E5E]/30 shadow-xl text-center relative max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsDesktopIconModalOpen(false)}
              aria-label="關閉視窗"
              className="absolute top-3.5 right-3.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#7A636E] hover:bg-[#EFE5D9] hover:text-[#34232A] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex justify-center mt-1 mb-4">
              {renderIconThumbnail('w-30 h-30 shadow-[0_6px_0_rgba(125,46,59,0.16)]', 'rounded-[26px]')}
            </div>

            <h3 id="desktop-icon-title" className="font-storybook text-lg font-black text-[#34232A]">
              貓熊魔法午餐桌面圖示
            </h3>
            <p className="text-xs text-[#68525D] mt-1 mb-5 leading-relaxed">
              加到手機或電腦桌面後，點一下可愛的魔法貓熊即可快速開啟統計便當。
            </p>

            {isInstallable && (
              <button
                type="button"
                onClick={async () => {
                  const accepted = await install();
                  if (accepted) {
                    setIsDesktopIconModalOpen(false);
                    showToast('已開始安裝到桌面');
                  }
                }}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#3E6E5E] hover:bg-[#30584A] active:translate-y-[1px] text-[#FFFDF8] font-storybook font-black text-sm border border-[#224237] shadow-[0_3px_0_#224237] mb-4 flex items-center justify-center gap-2 cursor-pointer"
              >
                <PlusSquare className="w-4 h-4" />
                <span>立即安裝到桌面</span>
              </button>
            )}

            <div className="text-left divide-y divide-[#3E6E5E]/12 border-y border-[#3E6E5E]/14 text-xs mb-5">
              <div className="py-3 flex items-start gap-2.5">
                <Smartphone className="w-4 h-4 text-[#7D2E3B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#34232A]">
                    iPhone / iPad（Safari）{isIOS ? ' · 目前裝置' : ''}
                  </p>
                  <p className="text-[#68525D] mt-1 leading-relaxed">
                    點擊底部「分享」按鈕，往下滑選取「加入主畫面」，再按「新增」即可。
                  </p>
                </div>
              </div>

              <div className="py-3 flex items-start gap-2.5">
                <Smartphone className="w-4 h-4 text-[#3E6E5E] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#34232A]">Android（Chrome）</p>
                  <p className="text-[#68525D] mt-1 leading-relaxed">
                    點擊右上角選單（⋮），選擇「加到主畫面」或「安裝應用程式」。
                  </p>
                </div>
              </div>

              <div className="py-3 flex items-start gap-2.5">
                <Monitor className="w-4 h-4 text-[#B6852E] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#34232A]">電腦（Chrome / Edge）</p>
                  <p className="text-[#68525D] mt-1 leading-relaxed">
                    點擊網址列右側的安裝圖示，或從瀏覽器選單選擇「儲存並分享 → 建立捷徑」。
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-2.5">
              <a
                href="/bento-icon.png?v=7"
                download="wizard-panda-bento-icon.png"
                className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-[#EFE5D9] hover:bg-[#E5D8C9] text-[#34232A] font-bold text-xs border border-[#3E6E5E]/20 flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>下載圖示 PNG</span>
              </a>
              <button
                type="button"
                onClick={() => setIsDesktopIconModalOpen(false)}
                className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-[#3E6E5E] hover:bg-[#30584A] text-[#FFFDF8] font-bold text-xs shadow-[0_2px_0_#224237] cursor-pointer whitespace-nowrap"
              >
                完成
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {isResetModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
          className="fixed inset-0 bg-[#24171D]/45 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          onClick={() => setIsResetModalOpen(false)}
        >
          <div
            className="bg-[#FFFDF8] rounded-3xl p-6 max-w-xs w-full border-[1.5px] border-[#3E6E5E]/30 shadow-xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center mb-3">
              {renderIconThumbnail('w-16 h-16', 'rounded-2xl')}
            </div>
            <h3 id="reset-modal-title" className="font-storybook text-lg font-black text-[#34232A]">
              確認歸零
            </h3>
            <p className="text-xs text-[#68525D] mt-1.5 mb-5 leading-relaxed">
              確定要將目前的便當總數、葷素細項與備註全部清空嗎？
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="flex-1 min-h-[44px] rounded-xl bg-[#EFE5D9] hover:bg-[#E5D8C9] text-[#34232A] font-bold text-sm transition-colors cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="flex-1 min-h-[44px] rounded-xl bg-[#7D2E3B] hover:bg-[#66232F] text-[#FFFDF8] font-bold text-sm shadow-[0_2px_0_#4E1922] transition-all cursor-pointer"
              >
                確定歸零
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Direct Input Modal */}
      {isDirectInputModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="direct-input-title"
          className="fixed inset-0 bg-[#24171D]/45 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          onClick={() => setIsDirectInputModalOpen(false)}
        >
          <div
            className="bg-[#FFFDF8] rounded-3xl p-6 max-w-xs w-full border-[1.5px] border-[#3E6E5E]/30 shadow-xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 id="direct-input-title" className="font-storybook text-base font-black text-[#34232A]">
                直接輸入便當總數
              </h3>
              <button
                type="button"
                onClick={() => setIsDirectInputModalOpen(false)}
                aria-label="關閉視窗"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#7A636E] hover:bg-[#EFE5D9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleDirectInputSubmit}>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={999}
                autoFocus
                value={tempDirectInput}
                onChange={(e) => setTempDirectInput(e.target.value)}
                className="w-full text-center font-storybook text-4xl font-black tabular-nums py-3 px-4 bg-[#F4ECE2] border-[1.5px] border-[#3E6E5E]/35 rounded-2xl mb-4 focus-visible:outline-2 focus-visible:outline-[#3E6E5E] text-[#34232A]"
              />
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsDirectInputModalOpen(false)}
                  className="flex-1 min-h-[44px] rounded-xl bg-[#EFE5D9] hover:bg-[#E5D8C9] text-[#34232A] font-bold text-sm cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] rounded-xl bg-[#3E6E5E] hover:bg-[#30584A] text-[#FFFDF8] font-bold text-sm shadow-[0_2px_0_#224237] cursor-pointer"
                >
                  確認
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Station Title Modal */}
      {isEditTitleModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-title-heading"
          className="fixed inset-0 bg-[#24171D]/45 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          onClick={() => setIsEditTitleModalOpen(false)}
        >
          <div
            className="bg-[#FFFDF8] rounded-3xl p-6 max-w-xs w-full border-[1.5px] border-[#3E6E5E]/30 shadow-xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 id="edit-title-heading" className="font-storybook text-base font-black text-[#34232A]">
                自訂據點名稱
              </h3>
              <button
                type="button"
                onClick={() => setIsEditTitleModalOpen(false)}
                aria-label="關閉視窗"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#7A636E] hover:bg-[#EFE5D9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (tempTitle.trim()) {
                  setStationTitle(tempTitle.trim());
                }
                setIsEditTitleModalOpen(false);
                sounds.playCoin();
              }}
            >
              <input
                type="text"
                autoFocus
                value={tempTitle}
                onChange={(e) => setTempTitle(e.target.value)}
                placeholder="例如：陽光失智據點便當總數"
                className="w-full text-center font-bold text-sm py-2.5 px-3 bg-[#F4ECE2] border-[1.5px] border-[#3E6E5E]/35 rounded-xl mb-4 focus-visible:outline-2 focus-visible:outline-[#3E6E5E] text-[#34232A]"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStationTitle('失智據點便當總數');
                    setIsEditTitleModalOpen(false);
                    sounds.playCoin();
                  }}
                  className="min-h-[44px] px-3 rounded-xl bg-[#EFE5D9] hover:bg-[#E5D8C9] text-[#4A3540] font-bold text-xs cursor-pointer whitespace-nowrap"
                >
                  恢復預設
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] rounded-xl bg-[#3E6E5E] hover:bg-[#30584A] text-[#FFFDF8] font-bold text-sm shadow-[0_2px_0_#224237] cursor-pointer"
                >
                  儲存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History Modal */}
      {isHistoryModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="history-modal-title"
          className="fixed inset-0 bg-[#24171D]/45 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          onClick={() => setIsHistoryModalOpen(false)}
        >
          <div
            className="bg-[#FFFDF8] rounded-3xl p-5 sm:p-6 max-w-sm w-full border-[1.5px] border-[#3E6E5E]/30 shadow-xl flex flex-col max-h-[80vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#3E6E5E]/14 pb-3 mb-2">
              <h3
                id="history-modal-title"
                className="font-storybook text-base font-black text-[#34232A] flex items-center gap-2"
              >
                <History className="w-4 h-4 text-[#3E6E5E]" />
                <span>歷史統計紀錄</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsHistoryModalOpen(false)}
                aria-label="關閉視窗"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#7A636E] hover:bg-[#EFE5D9] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-grow overflow-y-auto divide-y divide-[#3E6E5E]/12 pr-1">
              {logs.length === 0 ? (
                <div className="text-center py-10 text-xs text-[#7A636E] leading-relaxed">
                  尚無歷史紀錄。
                  <br />
                  每次點擊「複製全部文字格式」時會自動保存。
                </div>
              ) : (
                logs.map((log) => {
                  const emoji = THEMES[log.theme]?.titleEmoji || '🍊';
                  return (
                    <div
                      key={log.id}
                      className="py-3 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-[#34232A] tabular-nums flex items-center gap-1.5">
                          <span aria-hidden="true">{emoji}</span>
                          <span>{log.date}</span>
                          <span className="text-xs font-normal text-[#7A636E]">
                            · {log.updatedAt}
                          </span>
                        </p>
                        <p className="text-xs text-[#68525D] mt-0.5 truncate">
                          {log.meatCount || log.vegCount
                            ? `葷 ${log.meatCount || 0} · 素 ${log.vegCount || 0}${log.note ? ` · ${log.note}` : ''}`
                            : log.note || '總數紀錄'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-storybook font-black text-base tabular-nums text-[#34232A]">
                          {log.count} 份
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setDateStr(log.date);
                            setBentoCount(log.count);
                            setMeatCount(log.meatCount ?? 0);
                            setVegCount(log.vegCount ?? 0);
                            setCustomNote(log.note ?? '');
                            if (log.meatCount || log.vegCount || log.note) {
                              setShowBreakdown(true);
                            }
                            setIsHistoryModalOpen(false);
                            sounds.playCoin();
                            showToast(`已載入 ${log.date} 的紀錄（${log.count} 份）`);
                          }}
                          title="載入這筆紀錄"
                          aria-label={`載入 ${log.date} 共 ${log.count} 份的紀錄`}
                          className="min-w-[36px] min-h-[36px] rounded-xl bg-[#EFE5D9] hover:bg-[#E5D8C9] text-[#34232A] flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {logs.length > 0 && (
              <div className="mt-2 pt-3 border-t border-[#3E6E5E]/14 flex justify-between items-center gap-2">
                <span className="text-xs text-[#7A636E] tabular-nums">共 {logs.length} 筆</span>
                {confirmClearHistory ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmClearHistory(false)}
                      className="text-xs font-medium text-[#68525D] hover:text-[#34232A] px-2 py-1 cursor-pointer"
                    >
                      取消
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLogs([]);
                        setConfirmClearHistory(false);
                        sounds.playReset();
                        showToast('已清除全部歷史紀錄');
                      }}
                      className="text-xs font-bold text-[#FFFDF8] bg-[#7D2E3B] hover:bg-[#66232F] px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      確認清除
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearHistory(true)}
                    className="text-xs font-bold text-[#66232F] hover:text-[#4E1922] flex items-center gap-1 py-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>清除全部</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Subtle Toast Notification */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#3E6E5E] text-[#FFFDF8] border border-[#224237] px-4 py-2.5 rounded-2xl text-sm font-medium shadow-lg transition-all duration-200 z-50 flex items-center gap-2 pointer-events-none whitespace-nowrap ${
          toastMessage ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        }`}
      >
        <Check className="w-4 h-4 text-[#F9DC85] shrink-0" />
        <span>{toastMessage}</span>
      </div>
    </div>
  );
}
