import React, { useState, useEffect, useCallback } from 'react';
import { generateDays, TOTAL_DHIKR_TARGET } from './constants';
import { DayData, DailyTasks } from './types';
import { DayView } from './components/DayView';
import { CircularProgress } from './components/CircularProgress';
import { MiniCalendar } from './components/MiniCalendar';
import { MoonStar, Trophy, BookOpen, Sun, Moon, Heart, User, Users, Quote, Sparkles, Zap, Volume2, VolumeX } from 'lucide-react';

const STORAGE_KEY_MULTI = 'ramadan_tracker_2026_multi_v1';
const SOUND_PREF_KEY = 'ramadan_tracker_sound_pref';

// Sound Assets
const SOUNDS = {
  click: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3', // Soft pop
  success: 'https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3', // Gentle chime
  switch: 'https://assets.mixkit.co/active_storage/sfx/2572/2572-preview.mp3'  // Soft click
};

type UserKey = 'maryam' | 'osama';
type SoundType = 'click' | 'success' | 'switch';

interface UserData {
  maryam: DayData[];
  osama: DayData[];
}

const RAMADAN_QUOTES = [
  "من صام رمضان إيماناً واحتساباً غفر له ما تقدم من ذنبه.",
  "اجعل من رمضان ميلاداً جديداً لقلبك، وصفحة بيضاء في حياتك.",
  "القرآن ربيع القلوب، ونور الصدور، فاجعله رفيقك الدائم.",
  "رمضان فرصة للتغيير، فلا تضيعها في غير طاعة.",
  "ربّ ركعة في جوف الليل تضيء لك ظلمة القبر.",
  "الصيام والقرآن يشفعان للعبد يوم القيامة.",
  "لا تنسَ الدعاء عند الإفطار، للصائم دعوة لا ترد.",
  "جاهد نفسك في الطاعات، فإن السلعة غالية، ألا إن سلعة الله الجنة.",
  "تسوّق في سوق الحسنات، فالأيام معدودات.",
  "أعظم الخسارة أن يمر رمضان ولم يُغفر لك."
];

// Helper to calculate progress
const calculateDailyProgress = (tasks: DailyTasks): number => {
  let completedPoints = 0;
  // Weights setup (Total 100)
  if (tasks.quranJuz) completedPoints += 15;
  if (tasks.quranTadabbur) completedPoints += 5;

  completedPoints += Math.min(tasks.istighfarCount / TOTAL_DHIKR_TARGET, 1) * 10;
  completedPoints += Math.min(tasks.tasbihCount / TOTAL_DHIKR_TARGET, 1) * 10;
  completedPoints += Math.min(tasks.salawatCount / TOTAL_DHIKR_TARGET, 1) * 10;

  if (tasks.fajrSunnah) completedPoints += 4;
  if (tasks.dhuhrSunnahPre) completedPoints += 4;
  if (tasks.dhuhrSunnahPost) completedPoints += 4;
  if (tasks.maghribSunnah) completedPoints += 4;
  if (tasks.ishaSunnah) completedPoints += 4;

  if (tasks.bookReading) completedPoints += 10;
  if (tasks.morningAdhkar) completedPoints += 10;
  if (tasks.eveningAdhkar) completedPoints += 10;

  return Math.round(completedPoints);
};

const getOverallProgress = (userDays: DayData[]) => {
  if (!userDays || userDays.length === 0) return 0;
  const total = userDays.reduce((acc, day) => acc + calculateDailyProgress(day.tasks), 0);
  return Math.round(total / 30);
};

const calculateConsistency = (userDays: DayData[]) => {
  if (!userDays || userDays.length === 0) return 0;
  
  // List of all boolean tasks
  const booleanKeys: (keyof DailyTasks)[] = [
    'quranJuz', 'quranTadabbur', 'bookReading', 
    'morningAdhkar', 'eveningAdhkar', 
    'fajrSunnah', 'dhuhrSunnahPre', 'dhuhrSunnahPost', 'maghribSunnah', 'ishaSunnah'
  ];

  const perfectDays = userDays.filter(day => {
    // Check if ALL boolean tasks are true for this day
    return booleanKeys.every(key => day.tasks[key] === true);
  }).length;

  return Math.round((perfectDays / userDays.length) * 100);
};

// --- Extracted Components for Performance ---

interface CompetitionGoalRowProps {
  title: string;
  maryamVal: number;
  osamaVal: number;
  target: number;
  unit: string;
  icon: React.ReactNode;
}

const CompetitionGoalRow: React.FC<CompetitionGoalRowProps> = ({ title, maryamVal, osamaVal, target, unit, icon }) => {
  const maryamPct = Math.min((maryamVal / target) * 100, 100);
  const osamaPct = Math.min((osamaVal / target) * 100, 100);
  
  return (
      <div className="bg-white dark:bg-gray-800/50 rounded-xl p-4 border border-gray-100 dark:border-gray-700 transition-all hover:border-gray-300 dark:hover:border-gray-600 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
              <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg text-emerald-600 dark:text-emerald-400">
                {icon}
              </div>
              <span className="font-bold text-gray-700 dark:text-gray-200">{title}</span>
          </div>

          {/* Maryam's Bar */}
          <div className="mb-4">
              <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-bold text-pink-700 dark:text-pink-400">مريم</span>
                  <span className="text-gray-500">{maryamVal.toLocaleString()} <span className="text-xs">{unit}</span></span>
              </div>
              <div className="h-2.5 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-pink-500 rounded-full transition-all duration-1000 ease-out shadow-sm" style={{ width: `${maryamPct}%` }} />
              </div>
          </div>

          {/* Osama's Bar */}
          <div>
              <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-bold text-cyan-700 dark:text-cyan-400">أسامة</span>
                  <span className="text-gray-500">{osamaVal.toLocaleString()} <span className="text-xs">{unit}</span></span>
              </div>
              <div className="h-2.5 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-cyan-600 rounded-full transition-all duration-1000 ease-out shadow-sm" style={{ width: `${osamaPct}%` }} />
              </div>
          </div>
      </div>
  );
};

interface UserButtonProps {
    uKey: UserKey;
    name: string;
    colorClass: string;
    activeClass: string;
    currentUser: UserKey;
    setCurrentUser: (u: UserKey) => void;
    userDays: DayData[];
    playSound: (type: SoundType) => void;
}

const UserButton = ({ uKey, name, colorClass, activeClass, currentUser, setCurrentUser, userDays, playSound }: UserButtonProps) => {
    const isActive = currentUser === uKey;
    const progress = getOverallProgress(userDays);
    const consistency = calculateConsistency(userDays);

    const handleClick = () => {
        if (!isActive) {
            playSound('switch');
            setCurrentUser(uKey);
        }
    };
    
    return (
      <button 
        onClick={handleClick}
        className={`
          relative flex-1 flex flex-col items-center p-3 rounded-xl transition-all duration-300 border-2 group active:scale-95
          ${isActive 
              ? `${activeClass} shadow-lg scale-105 z-10` 
              : 'bg-white/5 border-transparent hover:bg-white/10 opacity-70 hover:opacity-100'}
        `}
      >
           <div className="flex items-center gap-2 mb-2">
               <User size={16} className="text-white" />
               <span className="font-bold text-white text-lg">{name}</span>
           </div>
           
           <div className="flex items-center justify-center w-full gap-3">
               {/* Progress Metric */}
               <div className="flex flex-col items-center">
                  <span className="text-xs text-white/70 mb-0.5">الإنجاز</span>
                  <div className="flex items-center gap-1">
                      <span className="font-bold text-white text-sm">{progress}%</span>
                  </div>
               </div>
               
               <div className="w-px h-6 bg-white/20"></div>

               {/* Consistency Metric */}
               <div className="flex flex-col items-center">
                  <span className="text-xs text-white/70 mb-0.5">الالتزام</span>
                  <div className="flex items-center gap-1">
                      <span className="font-bold text-white text-sm">{consistency}%</span>
                      <Zap size={10} className="text-gold-400 fill-gold-400" />
                  </div>
               </div>
           </div>

           {isActive && (
               <div className="absolute -bottom-2 bg-gold-400 text-emerald-950 text-xs font-bold px-2 py-0.5 rounded-full shadow-sm animate-pop-in">
                   أنت هنا
               </div>
           )}
      </button>
    );
};

// --- Main App Component ---

const App = () => {
  const [userData, setUserData] = useState<UserData>({ maryam: [], osama: [] });
  const [currentUser, setCurrentUser] = useState<UserKey>('maryam');
  const [selectedDayId, setSelectedDayId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [quoteIndex, setQuoteIndex] = useState(0);

  // Sound State
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
     if (typeof localStorage !== 'undefined') {
         const saved = localStorage.getItem(SOUND_PREF_KEY);
         return saved !== null ? JSON.parse(saved) : true;
     }
     return true;
  });

  const toggleSound = () => {
      setSoundEnabled(prev => {
          const newValue = !prev;
          localStorage.setItem(SOUND_PREF_KEY, JSON.stringify(newValue));
          return newValue;
      });
  };

  const playSound = useCallback((type: SoundType) => {
      if (!soundEnabled) return;
      
      const audio = new Audio(SOUNDS[type]);
      audio.volume = 0.4;
      
      // Reset time to allow rapid replays (e.g. for counters)
      audio.currentTime = 0; 
      audio.play().catch(e => {
          // Ignore auto-play restriction errors
          console.log("Audio play failed", e);
      });
  }, [soundEnabled]);

  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof localStorage !== 'undefined' && localStorage.getItem('theme')) {
        return localStorage.getItem('theme') as 'light' | 'dark';
    }
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
    }
    return 'light';
  });

  // Apply theme to document
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  // Load data on mount with SAFETY CHECK
  useEffect(() => {
    const loadData = () => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY_MULTI);
            if (saved) {
              const parsed = JSON.parse(saved);
              // SAFETY CHECK: Ensure structure is valid
              if (parsed && Array.isArray(parsed.maryam) && Array.isArray(parsed.osama) && parsed.maryam.length > 0) {
                  setUserData(parsed);
              } else {
                  console.warn("Data corrupted, regenerating...");
                  throw new Error("Invalid Data");
              }
            } else {
              setUserData({
                maryam: generateDays(),
                osama: generateDays()
              });
            }
        } catch (e) {
            // Fallback to fresh data if storage is corrupted
            console.error("Failed to load user data", e);
            const freshData = {
                maryam: generateDays(),
                osama: generateDays()
            };
            setUserData(freshData);
            // Optional: Clear bad data
            localStorage.removeItem(STORAGE_KEY_MULTI); 
        } finally {
            setLoading(false);
        }
    };
    loadData();
  }, []);

  // Save data on change
  useEffect(() => {
    if (!loading && userData.maryam && userData.maryam.length > 0) {
      localStorage.setItem(STORAGE_KEY_MULTI, JSON.stringify(userData));
    }
  }, [userData, loading]);

  // Rotate quotes
  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % RAMADAN_QUOTES.length);
    }, 8000); // Change quote every 8 seconds
    return () => clearInterval(interval);
  }, []);

  const updateTask = (dayId: number, taskKey: keyof DailyTasks, value: boolean | number) => {
    setUserData(prev => ({
      ...prev,
      [currentUser]: prev[currentUser].map(day => {
        if (day.id === dayId) {
          return {
            ...day,
            tasks: {
              ...day.tasks,
              [taskKey]: value
            }
          };
        }
        return day;
      })
    }));
  };

  // Calculate goals for a specific user
  const getUserGoals = (userDays: DayData[]) => ({
    quran: userDays?.filter(d => d.tasks.quranJuz).length || 0,
    dhikr: userDays?.reduce((acc, day) => acc + day.tasks.istighfarCount + day.tasks.tasbihCount + day.tasks.salawatCount, 0) || 0,
    book: userDays?.filter(d => d.tasks.bookReading).length || 0,
  });

  const targets = {
    quran: 30,
    dhikr: TOTAL_DHIKR_TARGET * 3 * 30,
    book: 30
  };

  const maryamGoals = getUserGoals(userData.maryam);
  const osamaGoals = getUserGoals(userData.osama);

  const handleSelectDay = (id: number) => {
      playSound('switch');
      setSelectedDayId(id);
  };

  if (loading) return <div className="flex h-screen w-full items-center justify-center bg-emerald-950 text-gold-400">جارٍ التحميل...</div>;

  const currentDays = userData[currentUser] || [];
  const selectedDay = currentDays.find(d => d.id === selectedDayId);
  
  return (
    <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 font-sans text-right relative transition-colors duration-300">
        {/* Background Overlay */}
        <div className="fixed inset-0 pointer-events-none opacity-5 z-0 arabesque-bg"></div>

        {selectedDayId && selectedDay ? (
            <DayView 
                day={selectedDay} 
                onBack={() => { playSound('switch'); setSelectedDayId(null); }} 
                onUpdateTask={updateTask}
                userName={currentUser === 'maryam' ? 'مريم' : 'أسامة'}
                playSound={playSound}
            />
        ) : (
            <div className="relative z-10 pb-20 animate-fade-in">
                {/* Hero Header */}
                <header className="bg-emerald-950 text-white rounded-b-[40px] shadow-2xl overflow-hidden relative transition-all border-b-4 border-gold-600">
                     <div className="absolute inset-0 bg-arabesque opacity-20 bg-repeat bg-[length:200px_200px]"></div>
                     
                     <div className="container mx-auto px-4 py-8 relative">
                        {/* Top Bar */}
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h1 className="text-2xl font-serif font-bold text-gold-400 mb-1">رمضان مع مريم وأسامة</h1>
                                <div className="flex items-center gap-2 text-emerald-200 text-sm">
                                    <Users size={14} />
                                    <span>لوحة التنافس</span>
                                </div>
                            </div>
                            <div className="flex flex-col items-center gap-2">
                                {/* Sound Toggle */}
                                <button 
                                  onClick={toggleSound} 
                                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors duration-200 backdrop-blur-sm border border-white/10 active:scale-95"
                                  title={soundEnabled ? "كتم الصوت" : "تشغيل الصوت"}
                                >
                                  {soundEnabled ? <Volume2 className="text-emerald-200 w-5 h-5" /> : <VolumeX className="text-emerald-400/50 w-5 h-5" />}
                                </button>

                                {/* Theme Toggle */}
                                <button 
                                  onClick={toggleTheme} 
                                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors duration-200 backdrop-blur-sm border border-white/10 active:scale-95"
                                  title={theme === 'dark' ? "تفعيل الوضع النهاري" : "تفعيل الوضع الليلي"}
                                >
                                  {theme === 'dark' ? <Sun className="text-gold-400 w-5 h-5" /> : <Moon className="text-emerald-100 w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        {/* User Switcher / Scoreboard */}
                        <div className="flex gap-4 mb-6 bg-emerald-900/40 p-2 rounded-2xl backdrop-blur-sm border border-emerald-800/50">
                            <UserButton 
                                uKey="maryam" 
                                name="مريم" 
                                colorClass="bg-pink-500" 
                                activeClass="bg-gradient-to-br from-pink-600 to-pink-800 border-pink-400"
                                currentUser={currentUser}
                                setCurrentUser={setCurrentUser}
                                userDays={userData.maryam}
                                playSound={playSound}
                            />
                            <UserButton 
                                uKey="osama" 
                                name="أسامة" 
                                colorClass="bg-cyan-600" 
                                activeClass="bg-gradient-to-br from-cyan-600 to-cyan-800 border-cyan-400"
                                currentUser={currentUser}
                                setCurrentUser={setCurrentUser}
                                userDays={userData.osama}
                                playSound={playSound}
                            />
                        </div>

                         {/* Current User Summary */}
                         <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 flex items-center justify-between border border-emerald-800/50">
                             <div>
                                 <p className="text-emerald-200 text-xs mb-1">إنجازك العام يا {currentUser === 'maryam' ? 'مريم' : 'أسامة'}</p>
                                 <div className="text-3xl font-bold font-serif text-white animate-pop-in">
                                     {getOverallProgress(userData[currentUser])}%
                                 </div>
                             </div>
                             <CircularProgress 
                                percentage={getOverallProgress(userData[currentUser])} 
                                size={50} 
                                strokeWidth={4} 
                                color={currentUser === 'maryam' ? 'text-pink-400' : 'text-cyan-400'} 
                                trailColor="text-emerald-900/60"
                                textColor="hidden"
                             />
                         </div>
                     </div>
                </header>

                {/* Main Content Area */}
                <main className="container mx-auto px-4 -mt-6">
                    
                    {/* Quotes Section */}
                    <div className="mb-6 bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-md border-l-4 border-gold-500 flex items-start gap-3 transition-colors duration-200 relative overflow-hidden group">
                       <div className="absolute top-0 right-0 w-24 h-24 bg-gold-400/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                       <div className="bg-gold-50 dark:bg-gold-900/20 p-2 rounded-full shrink-0 mt-1">
                          <Quote className="text-gold-600 dark:text-gold-400 w-5 h-5 transform scale-x-[-1]" />
                       </div>
                       <div className="flex-1 z-10">
                          <h4 className="text-xs font-bold text-gold-600 dark:text-gold-400 mb-1 flex items-center gap-1">
                            <Sparkles size={10} />
                            همسة رمضانية
                          </h4>
                          <p key={quoteIndex} className="text-gray-700 dark:text-gray-300 font-serif text-lg leading-relaxed animate-[fadeIn_0.5s_ease-in-out]">
                            {RAMADAN_QUOTES[quoteIndex]}
                          </p>
                       </div>
                    </div>

                    {/* Mini Calendar Overview */}
                    <MiniCalendar 
                        days={currentDays} 
                        selectedDayId={selectedDayId} 
                        onSelectDay={handleSelectDay} 
                    />

                    {/* Competition/Goals Section */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 mb-6 relative z-10 mx-auto transition-colors duration-200">
                        <h3 className="font-bold text-gray-800 dark:text-gray-100 text-lg font-serif mb-4 flex items-center gap-2">
                            <Trophy className="text-gold-600 dark:text-gold-500" size={20} />
                            أهداف التنافس
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <CompetitionGoalRow 
                                title="ختم القرآن" 
                                maryamVal={maryamGoals.quran} 
                                osamaVal={osamaGoals.quran} 
                                target={targets.quran} 
                                unit="جزء"
                                icon={<BookOpen size={18} />}
                            />
                            
                            <CompetitionGoalRow 
                                title="الذكر الكثير" 
                                maryamVal={maryamGoals.dhikr} 
                                osamaVal={osamaGoals.dhikr} 
                                target={targets.dhikr} 
                                unit="ذكر"
                                icon={<Heart size={18} />}
                            />

                            <CompetitionGoalRow 
                                title="فجر القرآن" 
                                maryamVal={maryamGoals.book} 
                                osamaVal={osamaGoals.book} 
                                target={targets.book} 
                                unit="موضوع"
                                icon={<BookOpen size={18} />}
                            />
                             {/* Placeholder for visual balance or extra goal */}
                             <div className="flex items-center justify-center p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-dashed border-emerald-200 dark:border-emerald-800">
                                 <p className="text-sm text-emerald-700 dark:text-emerald-400 text-center font-medium">
                                     "وفي ذلك فليتنافس المتنافسون"
                                 </p>
                             </div>
                        </div>
                    </div>

                    {/* Grid Calendar (User Specific) */}
                    <div className="mb-4 flex items-center gap-2 px-2">
                        <span className={`w-2 h-6 rounded-full ${currentUser === 'maryam' ? 'bg-pink-500' : 'bg-cyan-600'}`}></span>
                        <h3 className="font-bold text-lg text-gray-800 dark:text-gray-100">سجل {currentUser === 'maryam' ? 'مريم' : 'أسامة'} اليومي</h3>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {currentDays.map((day) => {
                            const progress = calculateDailyProgress(day.tasks);
                            const isComplete = progress === 100;
                            const activeColor = currentUser === 'maryam' ? 'text-pink-600' : 'text-cyan-600';
                            const activeBorder = currentUser === 'maryam' ? 'hover:border-pink-300 dark:hover:border-pink-600' : 'hover:border-cyan-300 dark:hover:border-cyan-600';
                            const activeGradient = currentUser === 'maryam' ? 'from-pink-600 to-pink-800' : 'from-cyan-600 to-cyan-800';

                            return (
                                <button
                                    key={day.id}
                                    onClick={() => handleSelectDay(day.id)}
                                    className={`
                                        relative group flex flex-col items-center justify-between p-4 rounded-2xl shadow-sm border transition-all duration-300 hover:shadow-lg hover:-translate-y-1 active:scale-[0.98]
                                        ${isComplete 
                                            ? `bg-gradient-to-br ${activeGradient} text-white border-transparent` 
                                            : `bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 ${activeBorder}`}
                                    `}
                                >
                                    <div className="flex w-full justify-between items-start mb-2">
                                        <span className={`text-sm font-bold ${isComplete ? 'text-white/90' : 'text-gray-400 dark:text-gray-500'}`}>
                                            {day.id}
                                        </span>
                                        {isComplete && <div className="bg-gold-500 rounded-full p-1 animate-pop-in"><Trophy size={10} className="text-white"/></div>}
                                    </div>
                                    
                                    <div className="text-center mb-3">
                                        <h3 className={`text-lg font-bold font-serif ${isComplete ? 'text-white' : 'text-gray-800 dark:text-gray-200'}`}>
                                            رمضان
                                        </h3>
                                        <p className={`text-xs ${isComplete ? 'text-white/80' : 'text-gray-400 dark:text-gray-500'}`}>
                                            {day.date}
                                        </p>
                                    </div>

                                    <CircularProgress 
                                        percentage={progress} 
                                        size={45} 
                                        strokeWidth={4} 
                                        color={isComplete ? 'text-gold-400' : activeColor} 
                                        showLabelBelow={false}
                                        trailColor={isComplete ? 'text-black/20' : 'text-gray-200 dark:text-gray-700'}
                                        textColor={isComplete ? 'hidden' : 'text-gray-700 dark:text-gray-300'}
                                    />
                                </button>
                            );
                        })}
                    </div>
                </main>

                <footer className="mt-12 text-center text-gray-500 dark:text-gray-400 pb-8 text-sm">
                    <p className="flex items-center justify-center gap-2">
                         برمجة خاصة لرمضان 2026
                    </p>
                </footer>
            </div>
        )}
    </div>
  );
};

export default App;