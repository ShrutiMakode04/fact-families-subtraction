const fs = require('fs');

let appCode = fs.readFileSync('src/App.jsx', 'utf8');

// 1. Remove SIM_STATIONS
const simArrStart = appCode.indexOf('const SIM_STATIONS = [');
if (simArrStart !== -1) {
    const simArrEnd = appCode.indexOf('];', simArrStart) + 2;
    appCode = appCode.substring(0, simArrStart) + appCode.substring(simArrEnd);
}

// 2. Remove inline SimulatePhase
const simStart = appCode.indexOf('function SimulatePhase');
const simEnd = appCode.indexOf('/* -------------------------------------------------------------------------- */\n/*                                4. PLAY PHASE                               */');
if (simStart !== -1 && simEnd !== -1) {
    appCode = appCode.substring(0, simStart) + appCode.substring(simEnd);
}

// 3. Add import
appCode = appCode.replace("import { motion, AnimatePresence } from 'framer-motion';", "import { motion, AnimatePresence } from 'framer-motion';\nimport SimulatePhase from './SimulatePhase';");

// 4. Update WelcomeScreen
const welcomeStart = appCode.indexOf('function WelcomeScreen({ onStart }) {');
const welcomeEnd = appCode.indexOf('/* -------------------------------------------------------------------------- */\n/*                                1. WONDER PHASE                             */');

const newWelcome = `function WelcomeScreen({ onStart }) {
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

`;

appCode = appCode.substring(0, welcomeStart) + newWelcome + appCode.substring(welcomeEnd);

// 5. Update SimulatePhase JSX call
appCode = appCode.replace(
  '{phase === "simulate" && <SimulatePhase onNext={handleNext} onBack={() => setPhase("story")} />}',
  '{phase === "simulate" && <SimulatePhase onNext={handleNext} onBack={() => setPhase("story")} playAudio={playAudio} stopAudio={stopAudio} />}'
);

// 6. Make playAudio and stopAudio available to the WelcomeScreen
// In App component, WelcomeScreen is inside AnimatePresence. playAudio is defined inside App.
// We need to pass playAudio and stopAudio to WelcomeScreen.
appCode = appCode.replace(
  '{phase === "welcome" && <WelcomeScreen onStart={handleNext} />}',
  '{phase === "welcome" && <WelcomeScreen onStart={handleNext} playAudio={playAudio} stopAudio={stopAudio} />}'
);

// We need to update WelcomeScreen parameters to receive playAudio and stopAudio
// I just wrote newWelcome with them used, but I didn't add them to the destructuring. Let's fix that.
appCode = appCode.replace(
  'function WelcomeScreen({ onStart }) {',
  'function WelcomeScreen({ onStart, playAudio, stopAudio }) {'
);

fs.writeFileSync('src/App.jsx', appCode);
console.log("App.jsx patched successfully!");
