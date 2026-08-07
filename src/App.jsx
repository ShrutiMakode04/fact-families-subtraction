import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SimulatePhase from './SimulatePhase';
import { 
  Search, BookOpen, FlaskConical, Gamepad2, BookMarked, 
  ArrowRight, ArrowLeft, Trophy, Star, Sparkles, 
  Volume2, VolumeX, ShieldAlert, ShieldCheck, Crown, Check, AlertCircle, Home
} from 'lucide-react';

// Global audio tracking variables
let currentAudio = null;
let isAudioMuted = false;

const playAudio = (fileKey) => {
  if (isAudioMuted) return;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
  currentAudio = new Audio(`/audio/${fileKey}.mp3`);
  currentAudio.play().catch(e => console.log('Audio play blocked:', e));
};

const stopAudio = () => {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
};

const PHASES = ["welcome", "wonder", "story", "simulate", "practice", "reflect"];

// 20 Quiz Questions for Practice Phase
const STATIC_QUESTIONS = [
  {
    id: "q1",
    type: "CHOOSE",
    prompt: "Which subtraction sentence belongs to the fact family of 3, 5, and 8?",
    whole: 8,
    part1: 3,
    part2: 5,
    options: ["8 - 5 = 3", "8 - 2 = 6", "5 - 3 = 2", "8 + 3 = 11"],
    correctAnswer: "8 - 5 = 3",
    hint: "The fact family uses only 3, 5, and 8. Look for the subtraction sentence using these numbers.",
    explanation: "8 - 5 = 3 is correct because it uses the whole 8, and the parts 5 and 3."
  },
  {
    id: "q2",
    type: "INPUT",
    prompt: "Complete the sentence: 15 minus 9 equals what number?",
    whole: 15,
    part1: 9,
    part2: 6,
    correctAnswer: "6",
    hint: "Think: what number goes with 9 to make 15?",
    explanation: "15 minus 9 equals 6. The numbers 6, 9, and 15 form a fact family."
  },
  {
    id: "q3",
    type: "CHOOSE",
    prompt: "If 10 − 3 = 7, what is the other subtraction sentence in this family?",
    whole: 10,
    part1: 3,
    part2: 7,
    options: ["10 − 7 = 3", "7 − 3 = 4", "10 + 3 = 13", "10 − 2 = 8"],
    correctAnswer: "10 − 7 = 3",
    hint: "Use the same three numbers: 3, 7, and 10. Start with the whole number 10.",
    explanation: "10 − 7 = 3 is correct because it belongs to the same fact family of 3, 7, and 10."
  },
  {
    id: "q4",
    type: "ODD_ONE_OUT",
    prompt: "Which equation does NOT belong to the fact family of 4, 8, and 12?",
    whole: 12,
    part1: 4,
    part2: 8,
    options: ["12 - 4 = 8", "12 - 8 = 4", "8 + 4 = 12", "12 - 3 = 9"],
    correctAnswer: "12 - 3 = 9",
    hint: "Check which equation uses numbers other than 4, 8, and 12.",
    explanation: "12 - 3 = 9 does not belong because 3 and 9 are not in the family of 4, 8, and 12."
  },
  {
    id: "q5",
    type: "CHOOSE",
    prompt: "Benny has 14 biscuits. He gives 6 biscuits to Lily. How many biscuits does Benny have left?",
    whole: 14,
    part1: 6,
    part2: 8,
    options: ["6", "7", "8", "9"],
    correctAnswer: "8",
    hint: "Subtract 6 from 14. Think: 14 - 6 = ?",
    explanation: "Benny has 8 biscuits left because 14 - 6 = 8."
  },
  {
    id: "q6",
    type: "CHOOSE",
    prompt: "In the fact family of 4, 11, and 15, what is the whole number?",
    whole: 15,
    part1: 4,
    part2: 11,
    options: ["4", "11", "15", "19"],
    correctAnswer: "15",
    hint: "The whole number is the largest number in the fact family.",
    explanation: "15 is the whole because it is the sum of the two parts: 4 + 11 = 15."
  },
  {
    id: "q7",
    type: "CHOOSE",
    prompt: "Which subtraction sentence belongs to the fact family of 6, 7, and 13?",
    whole: 13,
    part1: 6,
    part2: 7,
    options: ["13 - 7 = 6", "13 - 5 = 8", "7 - 6 = 1", "13 + 6 = 19"],
    correctAnswer: "13 - 7 = 6",
    hint: "Look for the subtraction equation that uses only the numbers 6, 7, and 13.",
    explanation: "13 - 7 = 6 belongs to the family because 13 is the whole, and 7 and 6 are parts."
  },
  {
    id: "q8",
    type: "CHOOSE",
    prompt: "Solve the missing part: 16 minus what number equals 9?",
    whole: 16,
    part1: 9,
    part2: 7,
    options: ["7", "6", "8", "9"],
    correctAnswer: "7",
    hint: "Think: 16 minus what number leaves 9? The parts are 9 and another number.",
    explanation: "7 is correct because 16 − 7 = 9. The numbers 7, 9, and 16 belong to the same fact family."
  },
  {
    id: "q9",
    type: "ODD_ONE_OUT",
    prompt: "Which of these does NOT belong to the same family as 18 minus 10 equals 8?",
    whole: 18,
    part1: 10,
    part2: 8,
    options: ["18 - 8 = 10", "10 + 8 = 18", "8 + 10 = 18", "18 - 9 = 9"],
    correctAnswer: "18 - 9 = 9",
    hint: "The family has numbers 8, 10, and 18. Look for the odd one out.",
    explanation: "18 - 9 = 9 belongs to a different fact family (9, 9, 18)."
  },
  {
    id: "q10",
    type: "CHOOSE",
    prompt: "Mia had 17 stickers. She used 8 of them. How many stickers does she have now?",
    whole: 17,
    part1: 8,
    part2: 9,
    options: ["7", "8", "9", "10"],
    correctAnswer: "9",
    hint: "Mia has 17 total. Subtract the 8 she used to find the remaining part.",
    explanation: "Mia has 9 stickers left because 17 - 8 = 9."
  },
  {
    id: "q11",
    type: "INPUT",
    prompt: "Complete the number bond subtraction: 20 minus 12 equals what?",
    whole: 20,
    part1: 12,
    part2: 8,
    correctAnswer: "8",
    hint: "What number added to 12 makes 20?",
    explanation: "20 minus 12 equals 8. The numbers 8, 12, and 20 make a fact family."
  },
  {
    id: "q12",
    type: "CHOOSE",
    prompt: "Which subtraction sentence belongs to the fact family of 9, 8, and 17?",
    whole: 17,
    part1: 9,
    part2: 8,
    options: ["17 - 8 = 9", "17 - 7 = 10", "9 - 8 = 1", "17 + 8 = 25"],
    correctAnswer: "17 - 8 = 9",
    hint: "Find the subtraction sentence that uses 8, 9, and 17.",
    explanation: "17 - 8 = 9 belongs to the family because 17 is the whole, and 8 and 9 are parts."
  },
  {
    id: "q13",
    type: "CHOOSE",
    prompt: "Which subtraction sentence belongs to the fact family of 2, 7, and 9?",
    whole: 9,
    part1: 2,
    part2: 7,
    options: ["9 - 7 = 2", "9 - 5 = 4", "7 - 2 = 5", "9 + 2 = 11"],
    correctAnswer: "9 - 7 = 2",
    hint: "Use only the numbers 2, 7, and 9.",
    explanation: "9 - 7 = 2 uses all three numbers from the fact family."
  },
  {
    id: "q14",
    type: "INPUT",
    prompt: "Complete the sentence: 14 minus 9 equals what number?",
    whole: 14,
    part1: 9,
    part2: 5,
    correctAnswer: "5",
    hint: "What number plus 9 makes 14?",
    explanation: "14 minus 9 equals 5."
  },
  {
    id: "q15",
    type: "CHOOSE",
    prompt: "If 11 minus 6 equals 5, what is the other subtraction sentence in this family?",
    whole: 11,
    part1: 6,
    part2: 5,
    options: ["11 - 5 = 6", "6 - 5 = 1", "11 + 6 = 17", "11 - 4 = 7"],
    correctAnswer: "11 - 5 = 6",
    hint: "Start with the whole number 11 and subtract the other part.",
    explanation: "11 - 5 = 6 uses the same fact family."
  },
  {
    id: "q16",
    type: "ODD_ONE_OUT",
    prompt: "Which equation does NOT belong to the fact family of 5, 10, and 15?",
    whole: 15,
    part1: 5,
    part2: 10,
    options: ["15 - 5 = 10", "15 - 10 = 5", "5 + 10 = 15", "15 - 6 = 9"],
    correctAnswer: "15 - 6 = 9",
    hint: "Find the one using numbers other than 5, 10, and 15.",
    explanation: "15 - 6 = 9 uses 6 and 9 which are not in the family."
  },
  {
    id: "q17",
    type: "CHOOSE",
    prompt: "Lily has 16 carrots. She eats 7 carrots. How many carrots does Lily have left?",
    whole: 16,
    part1: 7,
    part2: 9,
    options: ["8", "9", "10", "11"],
    correctAnswer: "9",
    hint: "Subtract 7 from 16.",
    explanation: "16 - 7 = 9."
  },
  {
    id: "q18",
    type: "CHOOSE",
    prompt: "In the fact family of 8, 9, and 17, what is the whole number?",
    whole: 17,
    part1: 8,
    part2: 9,
    options: ["8", "9", "17", "20"],
    correctAnswer: "17",
    hint: "The whole number is the sum of the other two.",
    explanation: "17 is the whole number."
  },
  {
    id: "q19",
    type: "CHOOSE",
    prompt: "Which subtraction sentence belongs to the fact family of 4, 9, and 13?",
    whole: 13,
    part1: 4,
    part2: 9,
    options: ["13 - 9 = 4", "13 - 3 = 10", "9 - 4 = 5", "13 + 4 = 17"],
    correctAnswer: "13 - 9 = 4",
    hint: "Use only the numbers 4, 9, and 13.",
    explanation: "13 - 9 = 4 uses the family numbers."
  },
  {
    id: "q20",
    type: "CHOOSE",
    prompt: "Solve the missing part: 15 minus what number equals 8?",
    whole: 15,
    part1: 8,
    part2: 7,
    options: ["6", "7", "8", "9"],
    correctAnswer: "7",
    hint: "What number plus 8 equals 15?",
    explanation: "15 - 7 = 8."
  }
];

function FloatingNumbers() {
  const nums = useMemo(() => Array.from({ length: 20 }, () => ({
    val: Math.floor(Math.random() * 20),
    x: Math.random() * 100,
    delay: Math.random() * -20,
    dur: 15 + Math.random() * 10
  })), []);
  return (
    <div className="floating-numbers">
      {nums.map((n, i) => (
        <div key={i} className="floating-number" style={{ left: `${n.x}%`, animationDelay: `${n.delay}s`, animationDuration: `${n.dur}s` }}>{n.val}</div>
      ))}
    </div>
  );
}

export default function App() {
  const [phase, setPhase] = useState("welcome");
  const [muted, setMuted] = useState(false);
  const [playScore, setPlayScore] = useState({ correct: 0, total: 20, xp: 0 });

  const phaseIndex = PHASES.indexOf(phase);

  const handleNext = () => {
    if (phaseIndex < PHASES.length - 1) {
      setPhase(PHASES[phaseIndex + 1]);
    }
  };

  const handlePrev = () => {
    if (phaseIndex > 0) {
      setPhase(PHASES[phaseIndex - 1]);
    }
  };

  const toggleMute = () => {
    isAudioMuted = !isAudioMuted;
    setMuted(isAudioMuted);
    if (isAudioMuted) {
      stopAudio();
    } else {
      triggerPhaseAudio(phase);
    }
  };

  const triggerPhaseAudio = (currentPhase) => {
    if (currentPhase === "wonder") playAudio("wonder");
    else if (currentPhase === "story") playAudio("story1");
    // Simulate audio is handled inside SimulatePhase itself
    else if (currentPhase === "reflect") playAudio("reflect");
  };

  useEffect(() => {
    triggerPhaseAudio(phase);
    return () => stopAudio();
  }, [phase]);

  return (
    <div className="min-h-screen relative text-white font-sans overflow-x-hidden selection:bg-[#ffb703] selection:text-[#0b0d1b] pb-12">
      <FloatingNumbers />

      {/* Audio Mute Button */}
      <button 
        onClick={toggleMute} 
        className="fixed top-20 right-4 z-50 p-3 bg-white/10 hover:bg-white/20 active:scale-95 transition-all rounded-full border border-white/20"
        aria-label="Toggle audio mute"
      >
        {muted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5 text-white" />}
      </button>

      {/* Header bar */}
      {phase !== "welcome" && (
        <div className="relative z-40 max-w-6xl mx-auto px-6 py-4 flex items-center justify-between border-b border-white/5">
          {/* Left Home Button */}
          <button 
            onClick={() => { stopAudio(); setPhase("welcome"); }} 
            className="flex items-center gap-2 text-white/70 hover:text-white transition-colors font-display font-bold text-base sm:text-lg"
          >
            <Home className="w-5 h-5 text-[#06D6A0]" />
            <span>Home</span>
          </button>

          {/* Central Journey Navigation Dots */}
          <div className="flex items-center gap-1 sm:gap-4">
            {[
              { id: "wonder", label: "Wonder", num: "01" },
              { id: "story", label: "Story", num: "02" },
              { id: "simulate", label: "Simulate", num: "03" },
              { id: "practice", label: "Practice", num: "04" },
              { id: "reflect", label: "Reflect", num: "05" }
            ].map((step, idx) => {
              const isActive = phase === step.id;
              const isPast = PHASES.indexOf(phase) > PHASES.indexOf(step.id);
              return (
                <div key={step.id} className="flex items-center">
                  <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-display text-xs sm:text-sm font-black transition-all ${isActive ? 'bg-[#ffb703] text-[#0b0d1b] scale-110 shadow-lg shadow-[#ffb703]/25' : isPast ? 'bg-[#06D6A0] text-[#0b0d1b]' : 'bg-white/5 text-white/30 border border-white/10'}`}>
                    {isPast ? "✓" : step.num}
                  </div>
                  <span className={`text-sm font-display font-extrabold ml-2 hidden lg:inline ${isActive ? 'text-[#ffb703]' : isPast ? 'text-green-400' : 'text-white/30'}`}>
                    {step.label}
                  </span>
                  {idx < 4 && (
                    <div className={`w-4 sm:w-8 h-[2px] mx-1.5 sm:mx-2 rounded-full ${isPast ? 'bg-[#06D6A0]' : 'bg-white/10'}`} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Right spacer for alignment balance */}
          <div className="w-12 hidden md:block" />
        </div>
      )}

      {/* Main app content frame */}
      <div className="relative z-30 app-container pt-8 pb-12 px-4 flex flex-col items-center">
        <AnimatePresence mode="wait">
          {phase === "welcome" && <WelcomeScreen onStart={handleNext} playAudio={playAudio} stopAudio={stopAudio} />}
          {phase === "wonder" && <WonderPhase onNext={handleNext} onBack={() => setPhase("welcome")} />}
          {phase === "story" && <StoryPhase onNext={handleNext} onBack={() => setPhase("wonder")} />}
          {phase === "simulate" && <SimulatePhase onNext={handleNext} onBack={() => setPhase("story")} playAudio={playAudio} stopAudio={stopAudio} />}
          {phase === "practice" && <PlayPhase onComplete={(results) => { setPlayScore(results); handleNext(); }} onBack={() => setPhase("simulate")} />}
          {phase === "reflect" && <ReflectPhase score={playScore} onRestart={() => setPhase("welcome")} onBack={() => setPhase("practice")} />}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                WELCOME SCREEN                              */
/* -------------------------------------------------------------------------- */
function WelcomeScreen({ onStart, playAudio, stopAudio }) {
  const [hasStartedLearning, setHasStartedLearning] = useState(false);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }} 
      animate={{ opacity: 1, y: 0 }} 
      exit={{ opacity: 0, y: -30 }}
      className="flex flex-col items-center text-center w-full max-w-3xl px-4 py-8"
    >
      <div className="bg-[#ffb703]/10 border border-[#ffb703]/25 px-5 py-2 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider text-[#ffb703] mb-6">
        🎒 Grade 1 Mathematics Trial
      </div>

      <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-black leading-tight tracking-tight text-white mb-2">
        Fact Families
      </h1>
      <h2 className="text-4xl sm:text-5xl font-display font-black text-[#ffb703] mb-4">
        ➖ Subtraction
      </h2>
      <div className="relative mt-4 mb-8 flex flex-col items-center">
        <motion.div 
          animate={{ y: [0, -6, 0] }}
          transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
          className="w-24 h-24 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] border-4 border-white/90 flex items-center justify-center text-5xl shadow-2xl z-10"
        >
          🦉
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="absolute -top-12 left-[105px] bg-white text-[#0b0d1b] px-5 py-3 rounded-2xl rounded-bl-none font-extrabold text-sm shadow-xl border-2 border-[#8B5CF6] w-[230px] text-center"
        >
          Let's discover fact families! 🏠
        </motion.div>
      </div>

      <p className="text-lg sm:text-xl lg:text-2xl text-white/80 font-semibold max-w-2xl mb-8 leading-relaxed">
        Join Mio the Owl and Benny the Bear to learn how addition and subtraction equations form a happy math family!
      </p>

      <div className="bg-[#15162a] border border-[#232546] rounded-3xl p-6 sm:p-8 w-full max-w-2xl shadow-xl text-left">
        <div className="text-[#ffb703] font-display font-black text-sm uppercase tracking-widest mb-6 text-center">
          YOUR LEARNING JOURNEY
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-center">
          {[
            { icon: Search, label: "Wonder", desc: "House mystery" },
            { icon: BookOpen, label: "Story", desc: "Benny's cookies" },
            { icon: FlaskConical, label: "Simulate", desc: "Sandbox math" },
            { icon: Gamepad2, label: "Practice", desc: "Math challenges" },
            { icon: BookMarked, label: "Reflect", desc: "Journal entry" }
          ].map((mile, i) => (
            <div key={i} className="flex flex-col items-center bg-[#1d1f3b] border border-white/5 p-4 rounded-2xl">
              <mile.icon className="w-6 h-6 text-[#ffb703] mb-2" />
              <div className="text-sm font-bold text-white">{mile.label}</div>
              <div className="text-[11px] text-white/40 mt-1 leading-snug">{mile.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {!hasStartedLearning ? (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => { playAudio("welcome"); setHasStartedLearning(true); }}
          className="bg-[#06D6A0] text-[#0b0d1b] font-display font-black text-xl px-12 py-5 rounded-full mt-10 flex items-center gap-2 hover:bg-[#05c491] transition-colors shadow-xl"
        >
          Start Learning
        </motion.button>
      ) : (
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => { stopAudio(); onStart(); }}
          className="bg-[#ffb703] text-[#0b0d1b] font-display font-black text-xl px-12 py-5 rounded-full mt-10 flex items-center gap-2 hover:bg-[#ffd54f] transition-colors shadow-xl"
        >
          🚀 Begin Your Journey!
        </motion.button>
      )}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                1. WONDER PHASE                             */
/* -------------------------------------------------------------------------- */
function WonderPhase({ onNext, onBack }) {
  const [step, setStep] = useState(1); // 1 = Question card, 2 = Clue card flip
  const [revealed, setRevealed] = useState(false);
  const [isFirstMount, setIsFirstMount] = useState(true);

  useEffect(() => {
    if (isFirstMount) {
      setIsFirstMount(false);
      return;
    }
    if (step === 1) {
      playAudio("wonder");
    }
  }, [step]);

  useEffect(() => {
    if (step === 2 && !revealed) {
      playAudio("wonder_reveal");
    }
  }, [step, revealed]);

  const handleReveal = () => {
    if (!revealed) {
      setRevealed(true);
      playAudio("wonder_revealed");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="max-w-3xl text-center px-4 w-full flex flex-col items-center"
    >
      {/* Mascot Below Header */}
      <div className="flex flex-col items-center mt-2 mb-6">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] border-2 border-white flex items-center justify-center text-4xl shadow-lg">
          🦉
        </div>
        <div className="bg-white text-[#0b0d1b] px-4 py-2 rounded-xl rounded-bl-none font-black text-sm mt-2 border border-[#8B5CF6] shadow-md">
          {step === 1 ? "Hmm... I wonder... 💭" : "Look at the numbers! 🏠"}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.div 
            key="w-step1"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-[#15162a] border border-[#232546] rounded-3xl p-10 sm:p-12 w-full shadow-2xl flex flex-col items-center min-h-[350px] justify-center"
          >
            <div className="w-16 h-16 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl flex items-center justify-center mb-6">
              <Search className="w-8 h-8 text-[#06D6A0]" />
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-black text-white mb-4 max-w-2xl leading-tight">
              How do subtraction and addition equations make a family?
            </h2>
            <p className="text-base sm:text-lg text-white/50 italic mb-8 font-semibold">
              Fact families show how addition and subtraction are connected like best friends!
            </p>

            <button
              onClick={() => setStep(2)}
              className="bg-[#ffb703] text-[#0b0d1b] font-display font-black text-lg px-10 py-4.5 rounded-full hover:bg-[#ffd54f] transition-all shadow-lg"
            >
              Let's Discover!
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="w-step2"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-[#15162a] border border-[#232546] rounded-3xl p-8 sm:p-10 w-full shadow-2xl flex flex-col items-center"
          >
            <p className="text-xl sm:text-2xl text-white/80 max-w-2xl mx-auto mb-10 leading-relaxed font-black">
              We have a family of 3, 5, and 8. If we have 8 biscuits and give 5 to Lily, how many are left?
            </p>

            <div className="flex items-center justify-center gap-4 sm:gap-8 mb-8 w-full max-w-lg">
              {/* Whole 8 Card */}
              <div className="flex-1 bg-[#1d1f3b] border border-white/5 rounded-2xl p-6 sm:p-8 flex flex-col items-center">
                <span className="text-5xl mb-3">🧺</span>
                <div className="font-display font-black text-4xl sm:text-5xl text-[#ffb703]">8</div>
                <span className="text-xs text-white/40 uppercase mt-2 font-bold tracking-wider">Whole</span>
              </div>

              {/* Card Flip Comparison */}
              <div className="w-20 h-20 sm:w-24 sm:h-24 cursor-pointer relative" onClick={handleReveal}>
                <motion.div
                  animate={revealed ? { rotateY: 180, scale: 1.15 } : { rotateY: 0, scale: 1 }}
                  transition={{ duration: 0.6, type: "spring" }}
                  className="w-full h-full preserve-3d"
                >
                  <div 
                    className="absolute inset-0 bg-gradient-to-br from-[#1d1f3b] to-[#15162a] border border-dashed border-[#ffb703] rounded-2xl flex items-center justify-center shadow-lg backface-hidden"
                    style={{ backfaceVisibility: 'hidden' }}
                  >
                    <span className="text-3xl text-[#ffb703] animate-pulse">❓</span>
                  </div>
                  <div 
                    className="absolute inset-0 bg-[#06D6A0] border border-white/20 rounded-2xl flex items-center justify-center shadow-lg text-[#0b0d1b] font-display font-black text-4xl sm:text-5xl backface-hidden"
                    style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                  >
                    3
                  </div>
                </motion.div>
                {!revealed && (
                  <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-32 text-center text-[11px] text-white/40 font-bold tracking-widest animate-pulse">TAP CARD</span>
                )}
              </div>

              {/* Part 5 Card */}
              <div className="flex-1 bg-[#1d1f3b] border border-white/5 rounded-2xl p-6 sm:p-8 flex flex-col items-center">
                <span className="text-5xl mb-3">🐰</span>
                <div className="font-display font-black text-4xl sm:text-5xl text-sky-400">5</div>
                <span className="text-xs text-white/40 uppercase mt-2 font-bold tracking-wider">Part</span>
              </div>
            </div>

            {revealed && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 bg-[#06D6A0]/10 border border-[#06D6A0]/30 px-6 py-4 rounded-2xl max-w-md"
              >
                <p className="text-base sm:text-lg text-[#06D6A0] leading-snug font-bold">
                  Awesome! 8 − 5 = 3. Now let's explore Benny the Bear's cookie story!
                </p>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-between items-center mt-10 w-full">
        <button 
          onClick={() => {
            stopAudio();
            if (step === 2) {
              setStep(1);
              setRevealed(false);
            } else {
              onBack();
            }
          }} 
          className="bg-white/5 border border-white/10 hover:bg-white/10 text-white font-display text-sm font-bold px-6 py-3 rounded-full flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <button 
          onClick={() => {
            if (step === 1) {
              setStep(2);
            } else {
              stopAudio();
              onNext();
            }
          }} 
          className="bg-[#ffb703] hover:bg-[#ffd54f] text-[#0b0d1b] font-display font-black text-sm px-6 py-3 rounded-full flex items-center gap-2 shadow-lg"
        >
          Next <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                2. STORY PHASE                              */
/* -------------------------------------------------------------------------- */
function StoryPhase({ onNext, onBack }) {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: "Benny's Cookies",
      text: "Benny the Bear has 8 yummy cookies in his basket. He wants to share them with his friend Lily the Rabbit, so he gives 5 cookies to her. Benny wonders...",
      highlightText: "How many cookies do I have left in the basket?",
      audio: "story1",
      image: "/story1.png",
      mascotPos: { x: "25%", y: "55%" },
      overlays: [
        { label: "🧺 8 Cookies Total", x: "20%", y: "45%" },
        { label: "🐰 Lily Rabbit", x: "75%", y: "60%" }
      ],
      type: "intro"
    },
    {
      title: "Taking Away!",
      text: "To find out, we take away the 5 cookies he gave to Lily. Taking away is called subtraction. When we subtract, the number gets smaller!",
      highlightText: "8 take away 5 leaves 3!",
      audio: "story2",
      image: "/story2.png",
      mascotPos: { x: "42%", y: "65%" },
      overlays: [
        { label: "5 Cookies Removed (X)", x: "35%", y: "15%", color: "bg-red-500/90 text-white border border-red-400" },
        { label: "3 Cookies Left", x: "12%", y: "60%", color: "bg-green-500/90 text-white border border-green-400" }
      ],
      type: "takeaway"
    },
    {
      title: "The Number Bond Secret",
      text: "Benny drew a special picture called a number bond. He put the whole 8 at the top. Then he made two branches for the parts: 5 for Lily, and 3 for him.",
      highlightText: "Whole minus Part equals Part!",
      audio: "story3",
      image: "/story3.png",
      mascotPos: { x: "65%", y: "50%" },
      overlays: [
        { label: "Whole: 8", x: "44%", y: "12%", color: "bg-[#ffb703] text-[#0b0d1b] scale-110 shadow-lg border border-[#ffb703]" },
        { label: "Part: 5", x: "28%", y: "55%", color: "bg-sky-400/90 text-white border border-sky-300" },
        { label: "Part: 3", x: "58%", y: "55%", color: "bg-[#06D6A0] text-[#0b0d1b] border border-[#06D6A0]" }
      ],
      type: "bond"
    },
    {
      title: "Let's Solve Together!",
      text: "Benny was so excited! He learned he could use number bonds to solve subtraction word problems easily.",
      highlightText: "Number bonds − here we come!",
      audio: "story4",
      image: "/story4.png",
      mascotPos: { x: "80%", y: "62%" },
      overlays: [
        { label: "8 − 5 = 3", x: "42%", y: "20%", color: "bg-green-500/90 text-white font-black scale-110 border border-green-400" }
      ],
      type: "solve"
    }
  ];

  useEffect(() => {
    // Preload images instantly
    steps.forEach(s => {
      const img = new Image();
      img.src = s.image;
    });
  }, []);

  const currentStep = steps[step];

  const handleNextStep = () => {
    stopAudio();
    if (step < steps.length - 1) {
      setStep(s => s + 1);
      playAudio(steps[step + 1].audio);
    } else {
      onNext();
    }
  };

  const handlePrevStep = () => {
    stopAudio();
    if (step > 0) {
      setStep(s => s - 1);
      playAudio(steps[step - 1].audio);
    } else {
      onBack();
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="max-w-6xl w-full px-4"
    >
      <div className="bg-[#15162a] border border-[#232546] rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col items-center">
        <div className="flex justify-between items-center w-full mb-6 pb-4 border-b border-white/5">
          <h2 className="text-2xl sm:text-3xl font-display font-black text-[#ffb703]">
            {currentStep.title}
          </h2>
          <div className="text-sm font-bold text-white/40">
            Slide {step + 1} of {steps.length}
          </div>
        </div>

        <div className="flex flex-col md:flex-row w-full gap-8">
          <div className="relative flex-1 aspect-[16/10] sm:aspect-[4/3] rounded-2xl overflow-hidden border-4 border-white/5 bg-[#0d0e20] shadow-md">
            {/* Render all images hidden for instant load, show only active */}
            {steps.map((s, idx) => (
              <img 
                key={s.image}
                src={s.image} 
                alt={`Story step ${idx + 1}`} 
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${idx === step ? 'opacity-100' : 'opacity-0'}`}
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-[#090a15]/50 to-transparent pointer-events-none" />

            {currentStep.overlays.map((lay, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={`absolute px-4 py-1.5 rounded-xl font-display font-black text-sm text-white border border-white/10 shadow-md ${lay.color || 'bg-[#090a15]/90'}`}
                style={{ left: lay.x, top: lay.y }}
              >
                {lay.label}
              </motion.div>
            ))}
          </div>

          <div className="flex-1 bg-[#1d1f3b] border border-white/5 rounded-2xl p-6 sm:p-8 flex flex-col gap-6 justify-center">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] border border-white/20 flex items-center justify-center text-2xl flex-shrink-0">
                🦉
              </div>
              <div className="text-sm font-black uppercase text-[#ffb703] tracking-widest">Mio the Owl Says:</div>
            </div>
            <p className="text-xl sm:text-2xl text-white font-black leading-relaxed">
              {currentStep.text}
            </p>
            {currentStep.highlightText && (
              <div className="inline-flex items-center self-start gap-2 bg-[#ffb703]/10 border border-[#ffb703]/20 px-5 py-3 rounded-xl font-display font-black text-lg text-[#ffb703] shadow-inner">
                ✨ {currentStep.highlightText} ✨
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center mt-10 w-full">
        <button 
          onClick={handlePrevStep} 
          className="bg-white/5 border border-white/10 hover:bg-white/10 text-white font-display text-sm font-bold px-6 py-3 rounded-full flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <button 
          onClick={handleNextStep} 
          className="bg-[#ffb703] hover:bg-[#ffd54f] text-[#0b0d1b] font-display font-black text-sm px-6 py-3 rounded-full flex items-center gap-2 shadow-lg"
        >
          {step === steps.length - 1 ? "Start Simulator" : "Next"} <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               3. SIMULATE PHASE                            */
/* -------------------------------------------------------------------------- */


/* -------------------------------------------------------------------------- */
/*                                4. PLAY PHASE                               */
/* -------------------------------------------------------------------------- */
function PlayPhase({ onComplete, onBack }) {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [inputVal, setInputVal] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [isCorrect, setIsCorrect] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [showHint, setShowHint] = useState(false);

  // Lifelines
  const [lifelines, setLifelines] = useState({ fiftyFifty: true, peek: true });
  const [eliminatedOptions, setEliminatedOptions] = useState([]);
  const [peekVisible, setPeekVisible] = useState(false);

  const q = STATIC_QUESTIONS[idx];

  // Play prompt audio when question loads
  useEffect(() => {
    playAudio(q.id);
  }, [idx]);

  const handleSubmit = (ans) => {
    if (confirmed) return;
    const isRight = String(ans).trim() === q.correctAnswer;
    setConfirmed(true);
    setIsCorrect(isRight);
    if (isRight) {
      setCorrectCount(c => c + 1);
      setStreak(s => s + 1);
      setXp(x => x + 20 + streak * 5); // Streak multiplier
      playAudio("correct");
    } else {
      setStreak(0);
      playAudio("wrong");
    }
  };

  const handleNext = () => {
    setSelected(null);
    setInputVal("");
    setConfirmed(false);
    setIsCorrect(null);
    setShowHint(false);
    setEliminatedOptions([]);
    setPeekVisible(false);
    
    if (idx < STATIC_QUESTIONS.length - 1) {
      setIdx(idx + 1);
    } else {
      onComplete({ correct: correctCount + (isCorrect ? 1 : 0), total: 12, xp: xp });
    }
  };

  const use5050 = () => {
    if (!lifelines.fiftyFifty || q.type === "INPUT" || confirmed) return;
    const incorrect = q.options.filter(o => o !== q.correctAnswer);
    // Eliminate 2 random wrong options
    const eliminated = incorrect.sort(() => 0.5 - Math.random()).slice(0, 2);
    setEliminatedOptions(eliminated);
    setLifelines({ ...lifelines, fiftyFifty: false });
  };

  const usePeek = () => {
    if (!lifelines.peek || confirmed) return;
    setPeekVisible(true);
    setLifelines({ ...lifelines, peek: false });
    setTimeout(() => setPeekVisible(false), 4000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="max-w-2xl w-full px-4"
    >
      {/* Quiz HUD Header */}
      <div className="bg-[#15162a] border border-[#232546] rounded-2xl p-4 mb-6 flex flex-col gap-3 shadow-lg">
        <div className="flex justify-between items-center text-sm font-bold">
          <span className="text-white/60">XP Gained: <strong className="text-[#ffb703]">{xp} XP</strong></span>
          <span className="text-[#ffb703] font-display font-black text-base">Question {idx + 1} of 12</span>
          <span className="text-[#ef476f] flex items-center gap-1">🔥 Streak: <strong>{streak}</strong></span>
        </div>
        <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden border border-white/5">
          <motion.div 
            animate={{ width: `${((idx + 1) / 12) * 100}%` }}
            className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#06d6a0]"
          />
        </div>
      </div>

      {/* Lifeline row */}
      <div className="flex gap-3 mb-6 w-full">
        <button
          onClick={use5050}
          disabled={!lifelines.fiftyFifty || q.type === "INPUT" || confirmed}
          className={`flex-1 py-3 rounded-xl font-display font-bold text-xs sm:text-sm border-2 transition-all flex items-center justify-center gap-2 ${lifelines.fiftyFifty && q.type !== "INPUT" && !confirmed ? 'bg-[#ffb703]/10 border-[#ffb703]/30 hover:border-[#ffb703] active:scale-95 text-[#ffb703]' : 'bg-[#15162a]/50 border-white/5 text-white/20'}`}
        >
          ☯️ 50/50
        </button>
        <button
          onClick={usePeek}
          disabled={!lifelines.peek || confirmed}
          className={`flex-1 py-3 rounded-xl font-display font-bold text-xs sm:text-sm border-2 transition-all flex items-center justify-center gap-2 ${lifelines.peek && !confirmed ? 'bg-[#06D6A0]/10 border-[#06D6A0]/30 hover:border-[#06D6A0] active:scale-95 text-[#06D6A0]' : 'bg-[#15162a]/50 border-white/5 text-white/20'}`}
        >
          👁️ Peek Answer
        </button>
      </div>

      {/* Peek Alert Box */}
      {peekVisible && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#ffb703]/20 border border-[#ffb703]/40 p-3 rounded-xl text-[#ffb703] text-center font-bold text-sm mb-4"
        >
          Psst! The correct answer is: {q.correctAnswer} (Peek lasts 4 seconds)
        </motion.div>
      )}

      {/* Question Main Card */}
      <div className="bg-[#15162a] border border-[#232546] rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden flex flex-col items-center">
        {/* Type indicator */}
        <div className="absolute top-4 left-6 flex items-center gap-1.5 bg-indigo-500/10 border border-indigo-500/30 px-3 py-1 rounded-full text-xs font-bold text-indigo-400">
          <Gamepad2 className="w-3.5 h-3.5" />
          <span>{q.type === "INPUT" ? "Type Number" : q.type === "TRUE_FALSE" ? "True / False" : q.type === "ODD_ONE_OUT" ? "Odd One Out" : "Multiple Choice"}</span>
        </div>

        {/* Fact Family visual card context */}
        <div className="flex gap-4 justify-center items-center mt-6 mb-6">
          <div className="w-10 h-10 rounded-full bg-[#ffb703] text-[#0b0d1b] font-display font-black text-sm flex items-center justify-center shadow-md">{q.whole}</div>
          <span className="text-white/30 text-xs">/</span>
          <div className="w-9 h-9 rounded-full bg-[#ef476f] text-white font-display font-black text-sm flex items-center justify-center shadow-md">{q.part1}</div>
          <div className="w-9 h-9 rounded-full bg-[#06d6a0] text-white font-display font-black text-sm flex items-center justify-center shadow-md">{q.part2}</div>
        </div>

        <h3 className="text-xl sm:text-2xl font-display font-bold leading-snug mb-8 text-center text-white/90 px-4">
          {q.prompt}
        </h3>

        {/* Answer Layouts */}
        {q.type === "INPUT" ? (
          // Input Numpad layout
          <div className="w-full flex flex-col items-center gap-6">
            <div className="w-full max-w-[120px] bg-[#0d0e20] border border-white/10 rounded-2xl py-3 text-center font-display font-black text-3xl text-[#ffb703] shadow-inner">
              {inputVal || "?"}
            </div>

            {/* Custom numpad */}
            <div className="grid grid-cols-5 gap-2 w-full max-w-sm">
              {Array.from({ length: 20 }, (_, i) => String(i + 1)).map(n => (
                <button
                  key={n}
                  onClick={() => setInputVal(n)}
                  disabled={confirmed}
                  className="bg-[#1d1f3b] hover:bg-white/5 border border-white/5 active:scale-95 p-3 rounded-xl font-display font-extrabold text-sm sm:text-base text-white transition-all"
                >
                  {n}
                </button>
              ))}
              <button
                onClick={() => setInputVal("")}
                disabled={confirmed}
                className="col-span-2 bg-[#ef476f]/15 border border-[#ef476f]/30 text-[#ef476f] p-3 rounded-xl font-bold text-xs sm:text-sm uppercase transition-all"
              >
                ⌫ Clear
              </button>
              <button
                onClick={() => inputVal && handleSubmit(inputVal)}
                disabled={!inputVal || confirmed}
                className="col-span-3 bg-[#06D6A0] text-[#0b0d1b] p-3 rounded-xl font-display font-black text-sm sm:text-base hover:bg-[#05b88a] transition-all shadow"
              >
                Submit
              </button>
            </div>
          </div>
        ) : (
          // MCQ options layouts
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full">
            {q.options.map(opt => {
              const isEliminated = eliminatedOptions.includes(opt);
              const isSelected = selected === opt;
              
              // Button classes based on confirmation state
              let btnClass = "bg-[#1d1f3b] border-white/5 text-white/80 hover:border-[#ffb703]";
              if (confirmed) {
                if (opt === q.correctAnswer) {
                  btnClass = "bg-green-500/15 border-green-500/50 text-green-400";
                } else if (isSelected) {
                  btnClass = "bg-red-500/15 border-red-500/50 text-red-400";
                } else {
                  btnClass = "bg-white/5 border-white/5 text-white/20";
                }
              } else if (isSelected) {
                btnClass = "bg-[#ffb703]/10 border-[#ffb703] text-[#ffb703]";
              }

              return (
                <button
                  key={opt}
                  disabled={confirmed || isEliminated}
                  onClick={() => { setSelected(opt); handleSubmit(opt); }}
                  className={`p-4 rounded-2xl font-display font-bold text-base sm:text-lg border-2 text-center transition-all ${btnClass} ${isEliminated ? 'opacity-20 pointer-events-none line-through' : 'active:scale-95'}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {/* Feedback Card */}
        {confirmed && (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`mt-8 w-full p-5 rounded-2xl border-2 flex items-start gap-4 ${isCorrect ? 'bg-green-500/15 border-green-500/40 text-green-400' : 'bg-red-500/15 border-red-500/40 text-red-400'}`}
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0 bg-white/10">
              {isCorrect ? "✓" : "❌"}
            </div>
            <div>
              <div className="font-display font-black text-lg mb-1">{isCorrect ? "Correct! Amazing!" : "Oops! Let's review!"}</div>
              <p className="text-sm font-semibold leading-relaxed mb-3 opacity-90">{q.explanation}</p>
              
              {/* Hint option on failure */}
              {!isCorrect && !showHint && (
                <button 
                  onClick={() => setShowHint(true)}
                  className="text-xs font-bold uppercase tracking-wider text-[#ffb703] hover:underline"
                >
                  💡 Need a hint?
                </button>
              )}
              {showHint && (
                <p className="text-xs font-bold text-[#ffb703] mt-1 bg-white/5 p-2 rounded border border-white/5">
                  Hint: {q.hint}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </div>

      {/* Screen action footer */}
      <div className="flex justify-between items-center mt-8">
        <button
          onClick={() => { stopAudio(); onBack(); }}
          className="bg-white/5 border border-white/10 hover:bg-white/10 text-white font-display text-sm font-bold px-6 py-3 rounded-full flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Exit to Sandbox
        </button>

        {confirmed && (
          <button
            onClick={handleNext}
            className="bg-[#06D6A0] text-[#0b0d1b] font-display font-black text-sm px-6 py-3 rounded-full flex items-center gap-2 hover:bg-[#05b88a] transition-all shadow-lg"
          >
            {idx === 11 ? "See Results" : "Next Question"} <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                5. REFLECT PHASE                            */
/* -------------------------------------------------------------------------- */
function ReflectPhase({ score, onRestart, onBack }) {
  const [reflection, setReflection] = useState("");
  const [saved, setSaved] = useState(false);

  const accuracy = Math.round((score.correct / score.total) * 100);
  const starsEarned = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : accuracy >= 50 ? 1 : 0;
  
  const handleSaveReflection = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="max-w-2xl w-full px-4 flex flex-col items-center"
    >
      <div className="bg-[#15162a] border border-[#232546] rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col items-center w-full">
        {/* Trophy / Stars Header */}
        <div className="relative mb-6">
          <motion.div 
            animate={{ scale: [1, 1.1, 1], rotate: [0, -5, 5, 0] }}
            transition={{ repeat: Infinity, duration: 4 }}
            className="text-7xl mb-4"
          >
            🏆
          </motion.div>
          <div className="flex gap-2 justify-center">
            {Array.from({ length: 3 }).map((_, i) => (
              <Star 
                key={i} 
                className={`w-8 h-8 ${i < starsEarned ? 'text-[#ffb703] fill-[#ffb703]' : 'text-white/10'}`} 
              />
            ))}
          </div>
        </div>

        <h2 className="text-3xl sm:text-4xl font-display font-black text-white mb-2 text-center">
          Lesson Completed!
        </h2>
        <p className="text-sm text-white/50 mb-8 font-semibold text-center">
          Fact Families Subtraction Master Badge Unlocked! 🛡️
        </p>

        {/* Stats Summary Grid */}
        <div className="grid grid-cols-2 gap-4 w-full max-w-md mb-8">
          <div className="bg-[#1d1f3b] border border-white/5 rounded-2xl p-4 text-center">
            <div className="text-xs font-bold text-white/40 uppercase tracking-widest mb-1">Correct Questions</div>
            <div className="font-display font-black text-2xl text-[#06D6A0]">{score.correct} / {score.total}</div>
          </div>
          <div className="bg-[#1d1f3b] border border-white/5 rounded-2xl p-4 text-center">
            <div className="text-xs font-bold text-white/40 uppercase tracking-widest mb-1">Accuracy</div>
            <div className="font-display font-black text-2xl text-sky-400">{accuracy}%</div>
          </div>
          <div className="bg-[#1d1f3b] border border-white/5 rounded-2xl p-4 text-center">
            <div className="text-xs font-bold text-white/40 uppercase tracking-widest mb-1">XP Points Gained</div>
            <div className="font-display font-black text-2xl text-[#ffb703]">{score.xp} XP</div>
          </div>
          <div className="bg-[#1d1f3b] border border-white/5 rounded-2xl p-4 text-center">
            <div className="text-xs font-bold text-white/40 uppercase tracking-widest mb-1">Reward Rank</div>
            <div className="font-display font-black text-xl text-[#8B5CF6] flex items-center justify-center gap-1">
              <Crown className="w-5 h-5" />
              <span>Rank A</span>
            </div>
          </div>
        </div>

        {/* Reflection Journal text field */}
        <div className="w-full bg-[#1d1f3b] border border-white/5 rounded-2xl p-6 text-left">
          <h4 className="font-display font-black text-white text-base mb-3 flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-[#ffb703]" />
            Reflection Journal
          </h4>
          <p className="text-xs text-white/50 mb-4 leading-relaxed font-semibold">
            What did you find most interesting about fact families? How do addition sentences help you solve subtraction?
          </p>
          <textarea
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder="Type your reflection thoughts here..."
            className="w-full h-24 bg-[#0d0e20] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-[#ffb703] transition-colors resize-none placeholder-white/25 font-semibold"
          />
          <div className="flex justify-between items-center mt-4">
            <button
              onClick={handleSaveReflection}
              className="bg-[#ffb703] text-[#0b0d1b] font-display font-black text-xs px-5 py-2.5 rounded-xl hover:bg-[#ffd54f] active:scale-95 transition-all"
            >
              Save to Journal
            </button>
            {saved && (
              <span className="text-xs text-[#06D6A0] font-bold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Saved!
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Restart / Home action footer */}
      <div className="flex gap-4 mt-8 w-full max-w-sm justify-center">
        <button
          onClick={onRestart}
          className="flex-1 bg-[#8B5CF6] hover:bg-[#7c4dff] text-white font-display font-black text-sm py-4 rounded-full transition-all shadow-md text-center"
        >
          🔄 Restart Trial
        </button>
        <button
          onClick={() => { stopAudio(); setPhase("welcome"); }}
          className="flex-1 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-display font-bold text-sm py-4 rounded-full transition-all text-center"
        >
          🏠 Back to Home
        </button>
      </div>
    </motion.div>
  );
}
