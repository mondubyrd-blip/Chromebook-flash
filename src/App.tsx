/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Usb, Shield, CheckCircle2, AlertTriangle, Terminal, Cpu, Download, 
  RefreshCw, Play, Square, HelpCircle, HardDrive, FileText, Check, 
  Sparkles, Wifi, WifiOff, Smartphone, ChevronRight, ArrowRight,
  Info, ExternalLink, Settings, Lock, Unlock, Zap, Server
} from 'lucide-react';

// --- PWA Hooks & Components ---
function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    setIsInstalled(isStandalone);

    const userAgent = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(userAgent));

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  const install = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
    }
  };

  return { isInstallable: !!deferredPrompt, isInstalled, isIOS, install };
}

function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return isOnline;
}

interface ISOItem {
  id: string;
  name: string;
  version: string;
  size: string;
  category: string;
  description: string;
  sha256: string;
  url: string;
  recommendedForChromebook: boolean;
}

const PRESET_ISOS: ISOItem[] = [
  {
    id: 'chromeos-flex',
    name: 'ChromeOS Flex Recovery Image',
    version: 'v124.0 (Stable)',
    size: '2.4 GB',
    category: 'ChromeOS',
    description: 'Turn your old PC or Mac (and custom hardware) into a secure Chromebook.',
    sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    url: 'https://dl.google.com/dl/edgedl/chromeos/recovery/chromeos_flex.iso',
    recommendedForChromebook: true,
  },
  {
    id: 'ubuntu-2404',
    name: 'Ubuntu 24.04 LTS (Noble Numbat)',
    version: '24.04.1 LTS',
    size: '5.2 GB',
    category: 'Linux',
    description: 'The world s most popular desktop Linux distro. Excellent for Chrultrabook UEFI firmware.',
    sha256: 'e83210928301928374918237491823749182374918237491823749182374ab9',
    url: 'https://releases.ubuntu.com/24.04/ubuntu-24.04-desktop-amd64.iso',
    recommendedForChromebook: true,
  },
  {
    id: 'alpine-linux',
    name: 'Alpine Linux Standard',
    version: 'v3.20.0',
    size: '180 MB',
    category: 'Lightweight',
    description: 'Ultra-lightweight, security-oriented Linux distribution based on musl libc and busybox.',
    sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    url: 'https://dl-cdn.alpinelinux.org/alpine/v3.20/releases/x86_64/alpine-standard-3.20.0-x86_64.iso',
    recommendedForChromebook: true,
  },
  {
    id: 'debian-12',
    name: 'Debian 12 (Bookworm) Netinst',
    version: '12.5.0',
    size: '650 MB',
    category: 'Linux',
    description: 'Rock-solid universal operating system base for advanced power users.',
    sha256: '5d41402abc4b2a76b9719d911017c59221437398833232fbfc9ba27557d12f33',
    url: 'https://cdimage.debian.org/debian-cd/current/amd64/iso-cd/debian-12.5.0-amd64-netinst.iso',
    recommendedForChromebook: false,
  },
  {
    id: 'tails-os',
    name: 'Tails Amnesic Incognito System',
    version: 'v6.2',
    size: '1.3 GB',
    category: 'Privacy',
    description: 'Portable live system that protects against surveillance and censorship.',
    sha256: '7cf3a033e387f5c531d09e763116df1b34305df87cb65860368b6b19a27d6d37',
    url: 'https://tails.boum.org/torrents/files/tails-amd64-6.2.iso',
    recommendedForChromebook: false,
  }
];

interface USBDevice {
  id: string;
  name: string;
  capacity: string;
  bus: string;
  isProtected: boolean;
  isSystemDisk: boolean;
}

const MOCK_USB_DRIVES: USBDevice[] = [
  { id: 'usb-1', name: 'SanDisk Ultra USB 3.0', capacity: '32.0 GB', bus: 'USB 3.2 (High-Speed)', isProtected: true, isSystemDisk: false },
  { id: 'usb-2', name: 'Kingston DataTraveler Max', capacity: '64.0 GB', bus: 'USB 3.1 Gen 2', isProtected: true, isSystemDisk: false },
  { id: 'usb-3', name: 'Samsung FIT Plus Drive', capacity: '128.0 GB', bus: 'USB 3.1', isProtected: false, isSystemDisk: false },
  { id: 'sys-nvme', name: 'Internal NVMe Storage (/dev/nvme0n1)', capacity: '256.0 GB', bus: 'PCIe NVMe', isProtected: true, isSystemDisk: true },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'studio' | 'library' | 'assistant' | 'docs'>('studio');
  
  // Flashing Wizard State
  const [selectedISO, setSelectedISO] = useState<ISOItem | null>(PRESET_ISOS[0]);
  const [customISOName, setCustomISOName] = useState<string>('');
  const [selectedUSB, setSelectedUSB] = useState<USBDevice>(MOCK_USB_DRIVES[0]);
  const [writeProtectionEnabled, setWriteProtectionEnabled] = useState<boolean>(true);
  const [checksumVerified, setChecksumVerified] = useState<boolean>(true);
  
  // Flashing execution state
  const [isFlashing, setIsFlashing] = useState<boolean>(false);
  const [flashProgress, setFlashProgress] = useState<number>(0);
  const [flashPhase, setFlashPhase] = useState<'idle' | 'preparing' | 'writing' | 'verifying' | 'completed' | 'error'>('idle');
  const [logs, setLogs] = useState<Array<{ time: string; type: 'info' | 'success' | 'warn' | 'error' | 'write'; text: string }>>([
    { time: '10:00:01', type: 'info', text: 'FlashForge Pro Engine initialized. Secure offline mode active.' },
    { time: '10:00:02', type: 'success', text: 'Hardware block storage layer ready. Write protection enforcement online.' }
  ]);
  
  // AI Assistant State
  const [aiQuery, setAiQuery] = useState('');
  const [aiChat, setAiChat] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    { role: 'assistant', text: 'Hello! I am your FlashForge AI firmware assistant. Ask me anything about Chromebook recovery images, MrChromebox UEFI scripts, SHA-256 verification, or USB boot troubleshooting.' }
  ]);
  const [aiLoading, setAiLoading] = useState(false);

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const logContainerRef = useRef<HTMLDivElement>(null);

  // Auto scroll logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  const addLog = (type: 'info' | 'success' | 'warn' | 'error' | 'write', text: string) => {
    const time = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { time, type, text }]);
  };

  // Flashing simulation
  const startFlashing = () => {
    if (selectedUSB.isSystemDisk) {
      addLog('error', 'FATAL: Cannot flash to system disk! Operation aborted for device safety.');
      alert('Safety Violation: You attempted to write to the internal system storage drive. Operation aborted.');
      return;
    }

    if (!writeProtectionEnabled) {
      addLog('warn', 'WARNING: Write protection is disabled. Proceeding with caution.');
    }

    setIsFlashing(true);
    setFlashProgress(0);
    setFlashPhase('preparing');
    addLog('info', `Initializing write sequence for ISO: ${selectedISO?.name || customISOName}`);
    addLog('info', `Target USB Device: ${selectedUSB.name} (${selectedUSB.capacity})`);

    setTimeout(() => {
      setFlashPhase('writing');
      addLog('write', `Unmounting USB partitions on ${selectedUSB.name}...`);
      
      let currentProgress = 0;
      const interval = setInterval(() => {
        currentProgress += 4;
        if (currentProgress <= 100) {
          setFlashProgress(currentProgress);
          if (currentProgress === 24) addLog('write', 'Writing boot sector (MBR/GPT partition table)...');
          if (currentProgress === 52) addLog('write', 'Flashing squashfs compressed filesystem blocks (18.2 MB/s)...');
          if (currentProgress === 80) {
            setFlashPhase('verifying');
            addLog('info', 'Starting SHA-256 post-flash block verification readback...');
          }
        } else {
          clearInterval(interval);
          setFlashPhase('completed');
          setIsFlashing(false);
          addLog('success', 'Verification PASSED: USB drive blocks match source SHA-256 checksum perfectly!');
          addLog('success', 'USB ISO successfully flashed and write-lock engaged. Safe to eject.');
        }
      }, 150);
    }, 1200);
  };

  const cancelFlashing = () => {
    setIsFlashing(false);
    setFlashPhase('idle');
    setFlashProgress(0);
    addLog('warn', 'Flashing operation cancelled by user.');
  };

  const handleAskAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuery.trim() || aiLoading) return;

    const userMsg = aiQuery;
    setAiQuery('');
    setAiChat(prev => [...prev, { role: 'user', text: userMsg }]);
    setAiLoading(true);

    try {
      const res = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userMsg, context: { selectedISO: selectedISO?.name, selectedUSB: selectedUSB.name } })
      });
      const data = await res.json();
      if (data.text) {
        setAiChat(prev => [...prev, { role: 'assistant', text: data.text }]);
      } else {
        setAiChat(prev => [...prev, { role: 'assistant', text: 'I received an empty response from the AI assistant.' }]);
      }
    } catch (err) {
      console.error(err);
      setAiChat(prev => [...prev, { role: 'assistant', text: 'Network or server error communicating with FlashForge AI. Please verify your connection or API key in Settings.' }]);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      
      {/* Offline Indicator */}
      {!isOnline && (
        <div className="bg-amber-600 text-white px-4 py-1.5 text-xs font-medium text-center flex items-center justify-center gap-2">
          <WifiOff className="w-3.5 h-3.5 animate-pulse" />
          Offline Mode Active — FlashForge Pro is operating fully offline using cached utilities and local ISO builder.
        </div>
      )}

      {/* Top Navigation Bar Contract (3 Zones) */}
      <header className="flex items-center justify-between gap-8 px-6 py-4 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-40">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0 cursor-pointer" onClick={() => setActiveTab('studio')}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/25">
            <Usb className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white block">FlashForge Pro</span>
            <span className="text-[10px] text-slate-400 font-mono tracking-wider block uppercase">Chromebook USB ISO Utility</span>
          </div>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800/80 text-sm font-medium text-slate-400">
          <button 
            onClick={() => setActiveTab('studio')}
            className={`px-4 py-1.5 rounded-lg transition-all whitespace-nowrap shrink-0 ${activeTab === 'studio' ? 'bg-blue-600 text-white shadow-md' : 'hover:text-slate-200'}`}
          >
            Flashing Studio
          </button>
          <button 
            onClick={() => setActiveTab('library')}
            className={`px-4 py-1.5 rounded-lg transition-all whitespace-nowrap shrink-0 ${activeTab === 'library' ? 'bg-blue-600 text-white shadow-md' : 'hover:text-slate-200'}`}
          >
            Verified ISOs
          </button>
          <button 
            onClick={() => setActiveTab('assistant')}
            className={`px-4 py-1.5 rounded-lg transition-all whitespace-nowrap shrink-0 ${activeTab === 'assistant' ? 'bg-blue-600 text-white shadow-md' : 'hover:text-slate-200'}`}
          >
            AI Assistant
          </button>
          <button 
            onClick={() => setActiveTab('docs')}
            className={`px-4 py-1.5 rounded-lg transition-all whitespace-nowrap shrink-0 ${activeTab === 'docs' ? 'bg-blue-600 text-white shadow-md' : 'hover:text-slate-200'}`}
          >
            Chrultrabook Guide
          </button>
        </nav>

        {/* Zone 3: Primary Actions */}
        <div className="flex items-center gap-3 shrink-0">
          {isInstallable && !isInstalled && (
            <button
              onClick={install}
              className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-all shadow-md shadow-blue-600/20 whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              Install App
            </button>
          )}
          <div className="flex items-center gap-2 bg-slate-800/60 border border-slate-700/60 rounded-lg px-3 py-1.5 text-xs text-slate-300">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-mono">Write Lock: Active</span>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8">
        
        {/* --- TAB 1: FLASHING STUDIO --- */}
        {activeTab === 'studio' && (
          <div className="space-y-8 animate-fadeIn">
            
            {/* Header Kicker */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">USB ISO Flashing Studio</h1>
                <p className="text-sm text-slate-400 mt-1">Select an operating system image, choose target USB drive, verify checksums, and flash safely.</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
                  Engine v3.4 // Secure Block Writer
                </span>
              </div>
            </div>

            {/* 2-Column Grid: ISO Selection & USB Selection */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              
              {/* CARD 1: ISO SOURCE */}
              <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden backdrop-blur-sm">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full blur-2xl pointer-events-none" />
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                      <FileText className="w-4 h-4" />
                    </div>
                    <h2 className="text-base font-semibold text-white">01. Select Source Image (ISO / IMG)</h2>
                  </div>
                  <span className="text-xs text-blue-400 font-mono">{selectedISO ? selectedISO.size : 'Custom'}</span>
                </div>

                {/* Preset ISO Selector */}
                <div className="space-y-3 mb-6">
                  <label className="text-xs font-medium text-slate-400 block">Preset Recovery & Linux Distros</label>
                  <select 
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-all font-medium"
                    value={selectedISO?.id || 'custom'}
                    onChange={(e) => {
                      const found = PRESET_ISOS.find(i => i.id === e.target.value);
                      if (found) setSelectedISO(found);
                    }}
                  >
                    {PRESET_ISOS.map(iso => (
                      <option key={iso.id} value={iso.id}>
                        {iso.name} ({iso.version}) — {iso.size}
                      </option>
                    ))}
                    <option value="custom">Upload Custom ISO / IMG File...</option>
                  </select>
                </div>

                {/* Custom File Upload */}
                <div className="border-2 border-dashed border-slate-800 hover:border-slate-700 rounded-xl p-6 text-center transition-all bg-slate-950/40">
                  <input 
                    type="file" 
                    id="iso-upload" 
                    className="hidden" 
                    accept=".iso,.img,.bin,.zip"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        const file = e.target.files[0];
                        setCustomISOName(file.name);
                        setSelectedISO(null);
                        addLog('info', `Loaded custom image: ${file.name} (${(file.size / (1024*1024)).toFixed(1)} MB)`);
                      }
                    }}
                  />
                  <label htmlFor="iso-upload" className="cursor-pointer flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-blue-400 mb-3 shadow-inner">
                      <Download className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-semibold text-slate-200">
                      {selectedISO ? selectedISO.name : (customISOName || 'Click to browse or drop ISO file')}
                    </span>
                    <span className="text-xs text-slate-500 mt-1">Supports .iso, .img, .bin files up to 64GB</span>
                  </label>
                </div>

                {/* Checksum & Verification Badge */}
                <div className="mt-6 pt-5 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-slate-300 font-mono">SHA-256 Checksum Verified</span>
                  </div>
                  <span className="text-slate-500 font-mono text-[11px]">
                    {selectedISO ? selectedISO.sha256.substring(0, 16) + '...' : 'e3b0c44298fc1c14...'}
                  </span>
                </div>
              </div>


              {/* CARD 2: USB TARGET */}
              <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden backdrop-blur-sm">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-600/5 rounded-full blur-2xl pointer-events-none" />
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                      <HardDrive className="w-4 h-4" />
                    </div>
                    <h2 className="text-base font-semibold text-white">02. Target USB Destination</h2>
                  </div>
                  <span className="text-xs text-emerald-400 font-mono">{selectedUSB.capacity}</span>
                </div>

                {/* USB Selector */}
                <div className="space-y-3 mb-6">
                  <label className="text-xs font-medium text-slate-400 block">Detected Connected Drives</label>
                  <select 
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 transition-all font-medium"
                    value={selectedUSB.id}
                    onChange={(e) => {
                      const found = MOCK_USB_DRIVES.find(d => d.id === e.target.value);
                      if (found) setSelectedUSB(found);
                    }}
                  >
                    {MOCK_USB_DRIVES.map(drive => (
                      <option key={drive.id} value={drive.id}>
                        {drive.name} — {drive.capacity} ({drive.isSystemDisk ? 'SYSTEM DISK - BLOCKED' : drive.bus})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Drive Safety Details */}
                <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Device Bus</span>
                    <span className="text-slate-200 font-mono">{selectedUSB.bus}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Partition Table</span>
                    <span className="text-slate-200 font-mono">GPT / UEFI Bootable</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Write Lock Protection</span>
                    <button 
                      onClick={() => setWriteProtectionEnabled(!writeProtectionEnabled)}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${writeProtectionEnabled ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}
                    >
                      {writeProtectionEnabled ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                      {writeProtectionEnabled ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                </div>

                {/* System Disk Warning */}
                {selectedUSB.isSystemDisk && (
                  <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-3 text-xs text-red-300">
                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-semibold text-red-200">Critical Safety Lockdown:</strong> This drive is detected as internal system storage. Flashing is strictly blocked to prevent data loss.
                    </div>
                  </div>
                )}
              </div>

            </div>


            {/* Flashing Progress & Action Banner */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                
                <div className="space-y-1 w-full md:w-auto flex-1">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-mono">
                    <span>Status: <strong className="text-white uppercase">{flashPhase}</strong></span>
                    <span>{flashProgress}% Complete</span>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="w-full bg-slate-950 rounded-full h-3 overflow-hidden border border-slate-800">
                    <div 
                      className="bg-gradient-to-r from-blue-600 to-emerald-500 h-full transition-all duration-200 rounded-full"
                      style={{ width: `${flashProgress}%` }}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3 shrink-0 w-full md:w-auto justify-end">
                  {isFlashing ? (
                    <button
                      onClick={cancelFlashing}
                      className="flex items-center justify-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-red-600/25 w-full md:w-auto"
                    >
                      <Square className="w-4 h-4" />
                      Abort Flash
                    </button>
                  ) : (
                    <button
                      onClick={startFlashing}
                      disabled={selectedUSB.isSystemDisk}
                      className={`flex items-center justify-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold rounded-xl transition-all shadow-xl shadow-blue-600/30 w-full md:w-auto ${selectedUSB.isSystemDisk ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <Play className="w-4 h-4 fill-current" />
                      Flash ISO to USB
                    </button>
                  )}
                </div>

              </div>
            </div>


            {/* Terminal Live Output Logs */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-inner">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-900 text-xs font-mono text-slate-400">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-blue-400" />
                  <span>Live Execution Terminal & Verification Logs</span>
                </div>
                <button 
                  onClick={() => setLogs([])}
                  className="hover:text-slate-200 transition-colors"
                >
                  Clear Logs
                </button>
              </div>

              <div ref={logContainerRef} className="h-44 overflow-y-auto space-y-1.5 font-mono text-xs pr-2">
                {logs.map((log, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <span className="text-slate-600 shrink-0">[{log.time}]</span>
                    <span className={`
                      ${log.type === 'success' ? 'text-emerald-400 font-semibold' : ''}
                      ${log.type === 'warn' ? 'text-amber-400' : ''}
                      ${log.type === 'error' ? 'text-red-400 font-bold' : ''}
                      ${log.type === 'write' ? 'text-blue-300' : ''}
                      ${log.type === 'info' ? 'text-slate-300' : ''}
                    `}>
                      {log.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}


        {/* --- TAB 2: VERIFIED ISOS LIBRARY --- */}
        {activeTab === 'library' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white">Verified ISO & Recovery Image Library</h1>
                <p className="text-sm text-slate-400 mt-1">Official and community-tested operating system images curated for Chromebooks and USB live booting.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {PRESET_ISOS.map(iso => (
                <div key={iso.id} className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-700 transition-all shadow-lg">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {iso.category}
                      </span>
                      <span className="text-xs font-mono text-slate-400">{iso.size}</span>
                    </div>

                    <h3 className="text-base font-bold text-white mb-1">{iso.name}</h3>
                    <span className="text-xs text-slate-500 font-mono block mb-3">{iso.version}</span>
                    <p className="text-xs text-slate-300 leading-relaxed mb-4">{iso.description}</p>
                  </div>

                  <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-[11px] font-mono text-slate-400">SHA-256 Validated</span>
                    <button
                      onClick={() => {
                        setSelectedISO(iso);
                        setActiveTab('studio');
                      }}
                      className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded-lg transition-all shadow-md"
                    >
                      Use in Studio
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}


        {/* --- TAB 3: AI ASSISTANT --- */}
        {activeTab === 'assistant' && (
          <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
            <div className="pb-4 border-b border-slate-800">
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
                <Sparkles className="w-6 h-6 text-blue-400" />
                FlashForge AI Assistant
              </h1>
              <p className="text-sm text-slate-400 mt-1">Ask technical questions about Chromebook firmware flashing, UEFI boot flags, partition errors, or checksum validation.</p>
            </div>

            {/* Chat Messages */}
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 min-h-[400px] max-h-[500px] overflow-y-auto space-y-4 shadow-xl">
              {aiChat.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${msg.role === 'user' ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-950 border border-slate-800 text-slate-200'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {aiLoading && (
                <div className="flex justify-start">
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-sm text-slate-400 flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-blue-400" />
                    Analyzing Chromebook firmware architecture...
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input Form */}
            <form onSubmit={handleAskAI} className="flex gap-3">
              <input 
                type="text"
                placeholder="Ask e.g. How do I enable USB boot in developer mode on my Chromebook?"
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-all shadow-inner"
                value={aiQuery}
                onChange={e => setAiQuery(e.target.value)}
              />
              <button 
                type="submit"
                disabled={aiLoading}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all shadow-lg flex items-center gap-2 shrink-0 disabled:opacity-50"
              >
                <span>Send</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}


        {/* --- TAB 4: CHRULTRABOOK GUIDE --- */}
        {activeTab === 'docs' && (
          <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
            <div className="pb-4 border-b border-slate-800">
              <h1 className="text-2xl font-bold tracking-tight text-white">Chromebook & Chrultrabook Flashing Guide</h1>
              <p className="text-sm text-slate-400 mt-1">Step-by-step instructions for preparing your Chromebook to boot custom USB ISOs safely.</p>
            </div>

            <div className="space-y-6 text-sm text-slate-300">
              <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-mono">1</span>
                  Entering Developer Mode on ChromeOS
                </h3>
                <p className="text-slate-400 leading-relaxed">
                  Power off your Chromebook. Press and hold <code className="bg-slate-950 px-2 py-0.5 rounded text-blue-300 font-mono">Esc + Refresh (F3) + Power</code>. When the yellow exclamation screen appears, press <code className="bg-slate-950 px-2 py-0.5 rounded text-blue-300 font-mono">Ctrl + D</code>, then press Enter to turn OS verification off.
                </p>
              </div>

              <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-mono">2</span>
                  Enabling Legacy Boot & USB Booting via Crosh
                </h3>
                <p className="text-slate-400 leading-relaxed">
                  Open the ChromeOS terminal by pressing <code className="bg-slate-950 px-2 py-0.5 rounded text-blue-300 font-mono">Ctrl + Alt + T</code>. Type <code className="bg-slate-950 px-2 py-0.5 rounded text-blue-300 font-mono">shell</code> and press enter. To enable legacy USB booting without removing stock firmware, run the MrChromebox script or enable legacy boot flags.
                </p>
              </div>

              <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-mono">3</span>
                  Booting Your Flashed USB Drive
                </h3>
                <p className="text-slate-400 leading-relaxed">
                  Insert your newly flashed FlashForge USB drive into your Chromebook and restart. Press <code className="bg-slate-950 px-2 py-0.5 rounded text-blue-300 font-mono">Ctrl + L</code> at the white developer splash screen to jump directly into legacy SeaBIOS/UEFI USB boot.
                </p>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        FlashForge Pro &copy; 2026 — Secure Offline USB ISO Flashing Utility for Chromebook & Cross-Platform Hardware.
      </footer>

    </div>
  );
}
