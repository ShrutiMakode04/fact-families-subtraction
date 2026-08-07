import fs from 'fs';

const filePath = 'src/App.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// 1. STORY PHASE UPDATE
// Find StoryPhase and replace it completely
const storyStart = content.indexOf('function StoryPhase({ onNext, onBack }) {');
const storyEnd = content.indexOf('/* -------------------------------------------------------------------------- */\n/*                               3. SIMULATE PHASE                            */');

if (storyStart === -1 || storyEnd === -1) {
    console.log("Could not find StoryPhase markers");
    process.exit(1);
}

const newStoryPhase = `function StoryPhase({ onNext, onBack }) {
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
            <img 
              key={currentStep.image}
              src={currentStep.image} 
              alt={\`Story step \${step + 1}\`} 
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090a15]/50 to-transparent pointer-events-none" />

            {currentStep.overlays.map((lay, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={\`absolute px-4 py-1.5 rounded-xl font-display font-black text-sm text-white border border-white/10 shadow-md \${lay.color || 'bg-[#090a15]/90'}\`}
                style={{ left: lay.x, top: lay.y }}
              >
                {lay.label}
              </motion.div>
            ))}

            <AnimatePresence mode="wait">
              <motion.div
                key={\`mascot-\${step}\`}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ 
                  opacity: 1, 
                  scale: 1,
                  left: currentStep.mascotPos.x, 
                  top: currentStep.mascotPos.y,
                  y: [0, -12, 0] 
                }}
                transition={{ 
                  type: "spring", 
                  stiffness: 80, 
                  damping: 10,
                  y: { repeat: 1, duration: 0.4 } 
                }}
                className="absolute w-12 h-12 bg-purple-600/95 border-2 border-white rounded-full flex items-center justify-center text-2xl shadow-lg pointer-events-none -translate-x-1/2 -translate-y-1/2"
              >
                🦉
              </motion.div>
            </AnimatePresence>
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

`;

content = content.substring(0, storyStart) + newStoryPhase + content.substring(storyEnd - 80);

// 2. SIMULATE PHASE UPDATE
const simStart = content.indexOf('const SIM_STATIONS = [');
const simEnd = content.indexOf('/* -------------------------------------------------------------------------- */\n/*                                4. PLAY PHASE                               */');

if (simStart === -1 || simEnd === -1) {
    console.log("Could not find SimulatePhase markers");
    process.exit(1);
}

const newSimPhase = `const SIM_STATIONS = [
  { whole: 10, p1: 3, p2: 7 },
  { whole: 12, p1: 5, p2: 7 },
  { whole: 15, p1: 6, p2: 9 },
  { whole: 14, p1: 6, p2: 8 },
  { whole: 11, p1: 4, p2: 7 },
  { whole: 18, p1: 9, p2: 9 },
  { whole: 13, p1: 5, p2: 8 },
  { whole: 16, p1: 7, p2: 9 }
];

function SimulatePhase({ onNext, onBack }) {
  const [stationIdx, setStationIdx] = useState(0);
  const [round, setRound] = useState(1);
  
  const currentStation = SIM_STATIONS[stationIdx];

  const [partA, setPartA] = useState(currentStation.whole);
  const partB = currentStation.whole - partA;

  const [houseEquations, setHouseEquations] = useState([]);
  const [shakeCard, setShakeCard] = useState(null);
  const [scaleEquations, setScaleEquations] = useState([]);

  useEffect(() => {
    stopAudio();
    const audioKey = \`sim\${stationIdx + 1}_r\${round}\`;
    playAudio(audioKey);
  }, [stationIdx, round]);

  useEffect(() => {
    setPartA(currentStation.whole);
    setHouseEquations([]);
    
    let eqOptions = [
      \`\${currentStation.whole} − \${currentStation.p1} = \${currentStation.p2}\`,
      \`\${currentStation.whole} − \${currentStation.p2} = \${currentStation.p1}\`,
      \`\${currentStation.p1} + \${currentStation.p2} = \${currentStation.whole}\`,
      \`\${currentStation.p2} + \${currentStation.p1} = \${currentStation.whole}\`,
      \`\${currentStation.whole} − \${currentStation.p1 + 1} = \${currentStation.p2 - 1}\`,
      \`\${currentStation.p1 + 2} + \${currentStation.p2 - 2} = \${currentStation.whole}\`
    ];
    if (currentStation.p1 === currentStation.p2) {
      eqOptions = [
        \`\${currentStation.whole} − \${currentStation.p1} = \${currentStation.p2}\`,
        \`\${currentStation.p1} + \${currentStation.p2} = \${currentStation.whole}\`,
        \`\${currentStation.whole} − \${currentStation.p1 + 1} = \${currentStation.p2 - 1}\`,
        \`\${currentStation.p1 + 2} + \${currentStation.p2 - 2} = \${currentStation.whole}\`
      ];
    }

    setScaleEquations(eqOptions.sort(() => Math.random() - 0.5).map(eq => ({ eq })));
  }, [currentStation]);

  const handleRound1Submit = () => {
    if ((partA === currentStation.p1 && partB === currentStation.p2) ||
        (partA === currentStation.p2 && partB === currentStation.p1)) {
      playAudio("correct");
      setTimeout(() => setRound(2), 1500);
    } else {
      playAudio("wrong");
    }
  };

  const handleCardClick = (card, idx) => {
    const isCorrect = (
      card.eq === \`\${currentStation.whole} − \${currentStation.p1} = \${currentStation.p2}\` ||
      card.eq === \`\${currentStation.whole} − \${currentStation.p2} = \${currentStation.p1}\` ||
      card.eq === \`\${currentStation.p1} + \${currentStation.p2} = \${currentStation.whole}\` ||
      card.eq === \`\${currentStation.p2} + \${currentStation.p1} = \${currentStation.whole}\`
    );

    if (isCorrect) {
      if (!houseEquations.includes(card.eq)) {
        playAudio("correct");
        const newEqs = [...houseEquations, card.eq];
        setHouseEquations(newEqs);
        
        const targetLen = currentStation.p1 === currentStation.p2 ? 2 : 4;
        
        if (newEqs.length === targetLen) {
          setTimeout(() => {
            if (stationIdx < 7) {
              setStationIdx(s => s + 1);
              setRound(1);
            } else {
              stopAudio();
              onNext();
            }
          }, 2000);
        }
      }
    } else {
      playAudio("wrong");
      setShakeCard(idx);
      setTimeout(() => setShakeCard(null), 500);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-5xl w-full px-4 flex flex-col items-center">
      <div className="w-full flex justify-between items-center mb-6 bg-[#15162a] border border-[#232546] p-4 sm:p-6 rounded-2xl shadow-lg">
        <h2 className="text-2xl sm:text-3xl font-display font-black text-[#ffb703]">Station {stationIdx + 1} of 8</h2>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-white/40 tracking-widest uppercase">Round</span>
          <span className="text-[#06D6A0] font-display font-black text-2xl">{round}/2</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {round === 1 ? (
          <motion.div 
            key="r1"
            initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
            className="w-full bg-[#15162a] border border-[#232546] rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col items-center"
          >
            <h3 className="text-2xl font-display font-black text-white mb-6 text-center">
              Make the Parts: {currentStation.p1} and {currentStation.p2} from {currentStation.whole}
            </h3>

            <div className="mb-8 w-full max-w-xl">
              <div className="flex justify-between text-sm font-bold text-white/70 mb-2">
                <span>Part A (Red)</span>
                <span className="text-[#ef476f] font-display font-black text-lg">{partA}</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max={currentStation.whole} 
                value={partA} 
                onChange={(e) => setPartA(parseInt(e.target.value))}
                className="w-full accent-[#ef476f] bg-white/10 h-2 rounded-lg cursor-pointer"
              />
            </div>

            <div className="bg-[#0d0e20] border border-white/5 rounded-2xl p-6 flex flex-col items-center w-full max-w-xl">
              <div className="flex flex-wrap gap-2 justify-center max-w-sm">
                {Array.from({ length: currentStation.whole }).map((_, i) => {
                  const isPartA = i < partA;
                  return (
                    <motion.div
                      key={i}
                      layout
                      onClick={() => setPartA(i + 1)}
                      className={\`w-10 h-10 rounded-full flex items-center justify-center text-xl cursor-pointer shadow transition-transform hover:scale-105 active:scale-95 \${isPartA ? 'bg-[#ef476f] border border-[#ff85a2]' : 'bg-[#06d6a0] border border-[#a2ffd6]'}\`}
                    >
                      {isPartA ? "🔴" : "🟢"}
                    </motion.div>
                  );
                })}
              </div>
              <div className="flex justify-around w-full mt-6 text-lg font-bold">
                <span className="text-[#ef476f]">🔴 Part A: {partA}</span>
                <span className="text-white/20">|</span>
                <span className="text-[#06d6a0]">🟢 Part B: {partB}</span>
              </div>
            </div>

            <button 
              onClick={handleRound1Submit}
              className="mt-10 bg-[#ffb703] hover:bg-[#ffd54f] text-[#0b0d1b] font-display font-black text-xl px-12 py-4 rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95"
            >
              Check My Answer
            </button>
          </motion.div>
        ) : (
          <motion.div 
            key="r2"
            initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
            className="w-full flex flex-col items-center"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
              {/* Left Side: Fact Family Target House */}
              <div className="bg-[#15162a] border border-[#232546] rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col items-center">
                <h4 className="font-display font-black text-[#ffb703] text-xl mb-6 text-center">Fact Family House ({currentStation.whole}, {currentStation.p1}, {currentStation.p2})</h4>
                
                {/* Roof */}
                <div className="w-0 h-0 border-l-[110px] border-l-transparent border-r-[110px] border-r-transparent border-b-[80px] border-b-[#8B5CF6] relative">
                  <div className="absolute top-[35px] left-1/2 -translate-x-1/2 z-10 font-display font-black text-2xl bg-[#ffb703] text-[#0b0d1b] w-12 h-12 rounded-full flex items-center justify-center border-2 border-white">{currentStation.whole}</div>
                  <div className="absolute top-[80px] left-[-60px] flex gap-10">
                    <span className="font-display font-black text-xl bg-[#ef476f] text-white w-10 h-10 rounded-full flex items-center justify-center border border-white">{currentStation.p1}</span>
                    <span className="font-display font-black text-xl bg-[#06d6a0] text-white w-10 h-10 rounded-full flex items-center justify-center border border-white">{currentStation.p2}</span>
                  </div>
                </div>

                {/* Body */}
                <div className="w-[220px] bg-[#1d1f3b] border-2 border-t-0 border-[#8B5CF6] rounded-b-2xl p-4 flex flex-col gap-3 min-h-[220px] justify-center items-center">
                  {houseEquations.length === 0 ? (
                    <span className="text-white/20 text-sm text-center font-bold italic">Tap correct cards to place equations!</span>
                  ) : (
                    houseEquations.map((eq) => (
                      <motion.div
                        key={eq}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="w-full py-2 px-3 rounded-lg text-center font-display font-black text-lg bg-green-500/15 border border-green-500/40 text-green-400 flex justify-between items-center"
                      >
                        <span>{eq}</span>
                        <Check className="w-5 h-5" />
                      </motion.div>
                    ))
                  )}
                </div>

                {houseEquations.length === (currentStation.p1 === currentStation.p2 ? 2 : 4) && (
                  <motion.div
                    initial={{ scale: 0.8 }}
                    animate={{ scale: [1, 1.05, 1] }}
                    className="mt-6 bg-[#06D6A0]/10 border border-[#06D6A0]/30 px-6 py-3 rounded-xl text-[#06D6A0] font-black text-lg text-center"
                  >
                    🎉 Excellent! House completed!
                  </motion.div>
                )}
              </div>

              {/* Right Side: Equation Deck */}
              <div className="bg-[#15162a] border border-[#232546] rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col justify-center">
                <h4 className="font-display font-black text-white text-xl mb-6 text-center md:text-left">Select correct equations:</h4>
                <div className="grid grid-cols-2 gap-4">
                  {scaleEquations.map((card, idx) => {
                    const isPlaced = houseEquations.includes(card.eq);
                    return (
                      <motion.button
                        key={card.eq + idx}
                        disabled={isPlaced}
                        onClick={() => handleCardClick(card, idx)}
                        animate={shakeCard === idx ? { x: [-8, 8, -8, 8, 0] } : {}}
                        transition={{ duration: 0.4 }}
                        className={\`p-4 rounded-2xl font-display font-black text-lg border-2 text-center transition-all \${isPlaced ? 'bg-green-500/10 border-green-500/30 text-green-400/40 cursor-default line-through' : 'bg-[#1d1f3b] border-white/10 hover:border-[#ffb703] active:scale-95 text-white'}\`}
                      >
                        {card.eq}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <div className="flex justify-start w-full mt-10">
        <button 
          onClick={() => {
            stopAudio();
            onBack();
          }} 
          className="bg-white/5 border border-white/10 hover:bg-white/10 text-white font-display text-sm font-bold px-6 py-3 rounded-full flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      </div>
    </motion.div>
  );
}
`;

content = content.substring(0, simStart) + newSimPhase + "\n\n" + content.substring(simEnd);
fs.writeFileSync(filePath, content, 'utf8');
console.log("Done phase replacements!");
