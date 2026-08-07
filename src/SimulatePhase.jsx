import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ArrowLeft, ArrowRight } from 'lucide-react';

const SIM_STATIONS = [
  { whole: 10, p1: 3, p2: 7, type: 'beads' },
  { whole: 12, p1: 5, p2: 7, type: 'beads' },
  { whole: 15, p1: 6, p2: 9, type: 'apples' },
  { whole: 14, p1: 6, p2: 8, type: 'scale' },
  { whole: 11, p1: 4, p2: 7, type: 'grid' },
  { whole: 18, p1: 9, p2: 9, type: 'train' },
  { whole: 13, p1: 5, p2: 8, type: 'cookie' },
  { whole: 16, p1: 7, p2: 9, type: 'balloon' }
];

export default function SimulatePhase({ onNext, onBack, playAudio, stopAudio }) {
  const [stationIdx, setStationIdx] = useState(0);
  const [round, setRound] = useState(1);
  const [shakeCard, setShakeCard] = useState(null);
  
  const currentStation = SIM_STATIONS[stationIdx];
  const type = currentStation.type;

  useEffect(() => {
    stopAudio();
    playAudio(`sim${stationIdx + 1}_r${round}`);
  }, [stationIdx, round]);

  const handleCorrect = (nextRoundAction) => {
    playAudio("correct"); // "Very good!"
    setTimeout(() => {
      nextRoundAction();
    }, 2000);
  };

  const advanceRound = () => {
    if (round === 1) setRound(2);
    else {
      if (stationIdx < 7) {
        setStationIdx(s => s + 1);
        setRound(1);
      } else {
        stopAudio();
        onNext();
      }
    }
  };

  const handleIncorrect = (idx) => {
    playAudio("wrong");
    setShakeCard(idx);
    setTimeout(() => setShakeCard(null), 500);
  };

  // --- BEADS (Stations 1 & 2) ---
  const [beadPartA, setBeadPartA] = useState(0);
  const [houseEquations, setHouseEquations] = useState([]);
  const [eqDeck, setEqDeck] = useState([]);

  // --- APPLES (Station 3) ---
  const [applePositions, setApplePositions] = useState([]);
  const [applesLeft, setApplesLeft] = useState([]);
  const [applesRight, setApplesRight] = useState([]);
  const [appleEqParts, setAppleEqParts] = useState([]);

  // --- SCALE (Station 4) ---
  const [scaleLeft, setScaleLeft] = useState(null);
  const [scaleRight, setScaleRight] = useState(null);
  const [droppedWeights, setDroppedWeights] = useState(0);

  // --- GRID (Station 5) ---
  const [coloredCells, setColoredCells] = useState(new Set());
  const [isPainting, setIsPainting] = useState(false);
  const [bondParts, setBondParts] = useState({ top: null, left: null, right: null });

  // --- TRAIN (Station 6) ---
  const [trainSplitAt, setTrainSplitAt] = useState(-1);
  const [trainCargoOnDock, setTrainCargoOnDock] = useState(0);
  
  // --- COOKIE (Station 7) ---
  const [cookiesOnPlate, setCookiesOnPlate] = useState(0);
  const [cookiesBackInJar, setCookiesBackInJar] = useState(0);

  // --- BALLOON (Station 8) ---
  const [poppedBalloons, setPoppedBalloons] = useState(new Set());
  const [pumpedBalloons, setPumpedBalloons] = useState(0);
  const [pumpScale, setPumpScale] = useState(1);

  useEffect(() => {
    setBeadPartA(currentStation.whole);
    setHouseEquations([]);
    
    // Randomize apple tree positions
    const pos = [];
    for(let i=0; i<currentStation.whole; i++) pos.push({ id: i, loc: 'tree', x: Math.random()*200 - 100, y: Math.random()*100 - 50 });
    setApplePositions(pos);
    setApplesLeft([]);
    setApplesRight([]);
    setAppleEqParts([]);
    
    setScaleLeft(null);
    setScaleRight(null);
    setDroppedWeights(0);
    setColoredCells(new Set());
    setBondParts({ top: null, left: null, right: null });
    setTrainSplitAt(-1);
    setTrainCargoOnDock(0);
    setCookiesOnPlate(0);
    setCookiesBackInJar(0);
    setPoppedBalloons(new Set());
    setPumpedBalloons(0);

    let eqOptions = [
      `${currentStation.whole} − ${currentStation.p1} = ${currentStation.p2}`,
      `${currentStation.whole} − ${currentStation.p2} = ${currentStation.p1}`,
      `${currentStation.p1} + ${currentStation.p2} = ${currentStation.whole}`,
      `${currentStation.p2} + ${currentStation.p1} = ${currentStation.whole}`,
      `${currentStation.whole} − ${currentStation.p1 + 1} = ${currentStation.p2 - 1}`,
      `${currentStation.p1 + 2} + ${currentStation.p2 - 2} = ${currentStation.whole}`
    ];
    if (currentStation.p1 === currentStation.p2) {
      eqOptions = [
        `${currentStation.whole} − ${currentStation.p1} = ${currentStation.p2}`,
        `${currentStation.p1} + ${currentStation.p2} = ${currentStation.whole}`,
        `${currentStation.whole} − ${currentStation.p1 + 1} = ${currentStation.p2 - 1}`,
        `${currentStation.p1 + 2} + ${currentStation.p2 - 2} = ${currentStation.whole}`
      ];
    }
    setEqDeck(eqOptions.sort(() => Math.random() - 0.5).map(eq => ({ eq })));
  }, [currentStation, round]);

  const renderBeads = () => {
    if (round === 1) {
      const beadPartB = currentStation.whole - beadPartA;
      return (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="w-full flex flex-col items-center p-8 bg-[#15162a] rounded-3xl">
          <h3 className="text-2xl font-black mb-6">Make the Parts: {currentStation.p1} and {currentStation.p2}</h3>
          <div className="w-full max-w-xl h-2 bg-white/20 rounded-full mb-8 relative">
             <input type="range" min="0" max={currentStation.whole} value={beadPartA} onChange={(e) => setBeadPartA(parseInt(e.target.value))} className="w-full absolute inset-0 opacity-0 cursor-pointer z-10" />
             <div className="absolute top-1/2 -translate-y-1/2 left-0 h-4 bg-[#ef476f] rounded-l-full" style={{ width: `${(beadPartA/currentStation.whole)*100}%` }} />
             <div className="absolute top-1/2 -translate-y-1/2 right-0 h-4 bg-[#06d6a0] rounded-r-full" style={{ width: `${(beadPartB/currentStation.whole)*100}%` }} />
             <div className="absolute top-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-lg border-4 border-[#ffb703] -ml-4" style={{ left: `${(beadPartA/currentStation.whole)*100}%` }} />
          </div>
          <div className="flex flex-wrap justify-center gap-2 mb-8 max-w-md">
            <AnimatePresence>
              {Array.from({ length: currentStation.whole }).map((_, i) => (
                <motion.div key={i} layout initial={{ scale: 0 }} animate={{ scale: 1 }} className={`w-10 h-10 rounded-full flex items-center justify-center text-xl shadow-lg border-2 ${i < beadPartA ? 'bg-[#ef476f] border-red-300' : 'bg-[#06d6a0] border-green-300'}`}>
                  {i < beadPartA ? "🔴" : "🟢"}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <button onClick={() => {
            if ((beadPartA === currentStation.p1 && beadPartB === currentStation.p2) || (beadPartA === currentStation.p2 && beadPartB === currentStation.p1)) {
              handleCorrect(advanceRound);
            } else handleIncorrect(0);
          }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-10 py-4 rounded-full text-xl hover:bg-[#ffd54f] shadow-xl hover:scale-105 transition-transform">Check Answer</button>
        </motion.div>
      );
    } else {
      return (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="w-full grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-[#15162a] p-8 rounded-3xl flex flex-col items-center shadow-xl">
             <h4 className="font-black text-[#ffb703] mb-6 text-xl">Fact Family House</h4>
             <div className="w-[200px] h-[200px] bg-gradient-to-b from-[#1d1f3b] to-[#15162a] border-4 border-[#8B5CF6] rounded-xl flex flex-col items-center p-4 shadow-2xl relative">
                <div className="absolute -top-16 border-[100px] border-transparent border-b-[#8B5CF6] -z-10" />
                <div className="text-3xl font-black bg-[#ffb703] text-[#0b0d1b] px-6 py-3 rounded-full -mt-10 border-4 border-[#15162a] shadow-lg">{currentStation.whole}</div>
                <div className="flex gap-8 mt-4">
                  <div className="text-2xl font-black bg-[#ef476f] px-4 py-2 rounded-full shadow-lg">{currentStation.p1}</div>
                  <div className="text-2xl font-black bg-[#06d6a0] px-4 py-2 rounded-full shadow-lg">{currentStation.p2}</div>
                </div>
                <div className="mt-6 flex flex-col gap-2 w-full text-sm">
                  <AnimatePresence>
                    {houseEquations.map(eq => <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={eq} className="bg-green-500/20 border border-green-500/50 text-green-400 p-1 text-center font-black rounded-lg">{eq}</motion.div>)}
                  </AnimatePresence>
                </div>
             </div>
          </div>
          <div className="bg-[#15162a] p-8 rounded-3xl grid grid-cols-2 gap-4 shadow-xl">
            {eqDeck.map((c, i) => (
              <motion.button key={i} animate={shakeCard === i ? { x: [-8, 8, -8, 8, 0] } : {}} disabled={houseEquations.includes(c.eq)} onClick={() => {
                if ([`${currentStation.whole} − ${currentStation.p1} = ${currentStation.p2}`, `${currentStation.whole} − ${currentStation.p2} = ${currentStation.p1}`, `${currentStation.p1} + ${currentStation.p2} = ${currentStation.whole}`, `${currentStation.p2} + ${currentStation.p1} = ${currentStation.whole}`].includes(c.eq)) {
                   const newEqs = [...houseEquations, c.eq];
                   setHouseEquations(newEqs);
                   if (newEqs.length === (currentStation.p1 === currentStation.p2 ? 2 : 4)) handleCorrect(advanceRound);
                } else handleIncorrect(i);
              }} className={`p-4 rounded-xl font-black border-2 transition-all shadow-md ${houseEquations.includes(c.eq) ? 'opacity-30 bg-green-500/10 border-green-500 text-green-400' : 'bg-[#1d1f3b] border-white/10 hover:border-[#ffb703] hover:-translate-y-1'}`}>{c.eq}</motion.button>
            ))}
          </div>
        </motion.div>
      );
    }
  };

  const renderApples = () => {
    if (round === 1) {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl overflow-hidden relative">
          <h3 className="text-2xl font-black mb-2 text-center text-white z-10">Sort {currentStation.whole} Apples: {currentStation.p1} and {currentStation.p2}</h3>
          <p className="text-white/50 font-bold mb-6 z-10">Click apples to drop them into Basket A!</p>
          
          <div className="relative w-full max-w-lg h-64 bg-green-900/20 rounded-t-full border-8 border-green-800 flex justify-center items-center mb-8">
            <div className="absolute bottom-0 w-8 h-16 bg-amber-900 -mb-16" />
            {applePositions.map(apple => {
               const inA = applesLeft.includes(apple.id);
               const inB = applesRight.includes(apple.id);
               return (
                 <motion.div key={apple.id} 
                   layout
                   initial={false}
                   animate={{ 
                     x: inA ? -150 : inB ? 150 : apple.x, 
                     y: inA || inB ? 180 : apple.y,
                     scale: inA || inB ? 0.7 : 1
                   }}
                   transition={{ type: "spring", stiffness: 100 }}
                   onClick={() => {
                     if (!inA && !inB) {
                       if (applesLeft.length < Math.max(currentStation.p1, currentStation.p2)) setApplesLeft([...applesLeft, apple.id]);
                       else setApplesRight([...applesRight, apple.id]);
                     } else if (inA) {
                       setApplesLeft(applesLeft.filter(id => id !== apple.id));
                     } else if (inB) {
                       setApplesRight(applesRight.filter(id => id !== apple.id));
                     }
                   }}
                   className="absolute text-4xl cursor-pointer drop-shadow-md hover:scale-110 z-20">🍎</motion.div>
               )
            })}
          </div>
          
          <div className="flex flex-row gap-16 mb-8 w-full justify-center items-center z-10 mt-12">
            <div className="w-32 h-24 bg-amber-800/80 rounded-b-3xl border-4 border-amber-700 flex flex-col items-center justify-end pb-2 relative">
              <div className="absolute -top-4 w-32 h-8 bg-amber-900 rounded-full border-4 border-amber-700" />
              <div className="font-black text-white z-10">Basket A ({applesLeft.length})</div>
            </div>
            <div className="w-32 h-24 bg-amber-800/80 rounded-b-3xl border-4 border-amber-700 flex flex-col items-center justify-end pb-2 relative">
              <div className="absolute -top-4 w-32 h-8 bg-amber-900 rounded-full border-4 border-amber-700" />
              <div className="font-black text-white z-10">Basket B ({applesRight.length})</div>
            </div>
          </div>
          
          <div className="flex gap-4 z-10">
            <button onClick={() => { setApplesLeft([]); setApplesRight([]); }} className="px-6 py-2 bg-white/10 rounded-full font-bold">Reset</button>
            <button onClick={() => {
              if ((applesLeft.length === currentStation.p1 && applesRight.length === currentStation.p2) || (applesLeft.length === currentStation.p2 && applesRight.length === currentStation.p1)) {
                handleCorrect(advanceRound);
              } else handleIncorrect(0);
            }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-8 py-2 rounded-full text-lg hover:scale-105 transition-transform">Check</button>
          </div>
        </motion.div>
      )
    } else {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
          <h3 className="text-2xl font-black mb-6 text-center">Build the Subtraction Equation</h3>
          <div className="flex gap-2 sm:gap-4 text-3xl sm:text-4xl font-black bg-[#1d1f3b] p-4 sm:p-6 rounded-2xl mb-8 items-center border border-white/20 flex-wrap justify-center shadow-inner">
            <motion.div animate={shakeCard === 0 ? { x: [-5,5,-5,5,0] } : {}} className="w-14 h-14 sm:w-16 sm:h-16 bg-white/5 border-2 border-dashed border-white/40 flex justify-center items-center rounded-xl text-yellow-400">{appleEqParts[0] || ""}</motion.div>
            <span className="text-white/50">−</span>
            <motion.div animate={shakeCard === 0 ? { x: [-5,5,-5,5,0] } : {}} className="w-14 h-14 sm:w-16 sm:h-16 bg-white/5 border-2 border-dashed border-white/40 flex justify-center items-center rounded-xl text-red-400">{appleEqParts[1] || ""}</motion.div>
            <span className="text-white/50">=</span>
            <motion.div animate={shakeCard === 0 ? { x: [-5,5,-5,5,0] } : {}} className="w-14 h-14 sm:w-16 sm:h-16 bg-white/5 border-2 border-dashed border-white/40 flex justify-center items-center rounded-xl text-green-400">{appleEqParts[2] || ""}</motion.div>
          </div>
          <div className="flex gap-6 mb-8">
            {[currentStation.whole, currentStation.p1, currentStation.p2].map((n, i) => (
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} key={i} onClick={() => appleEqParts.length < 3 && setAppleEqParts([...appleEqParts, n])} className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] font-black text-2xl shadow-lg border-2 border-white/20">{n}</motion.button>
            ))}
          </div>
          <div className="flex gap-4">
            <button onClick={() => setAppleEqParts([])} className="px-6 py-3 bg-white/10 rounded-full font-bold">Reset</button>
            <button onClick={() => {
              if (appleEqParts[0] === currentStation.whole && ((appleEqParts[1] === currentStation.p1 && appleEqParts[2] === currentStation.p2) || (appleEqParts[1] === currentStation.p2 && appleEqParts[2] === currentStation.p1))) {
                handleCorrect(advanceRound);
              } else handleIncorrect(0);
            }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-8 py-3 rounded-full text-xl hover:scale-105 shadow-xl transition-transform">Check</button>
          </div>
        </motion.div>
      )
    }
  };

  const renderScale = () => {
    if (round === 1) {
      const leftWeight = currentStation.whole;
      const rightWeight = (scaleLeft || 0) + (scaleRight || 0);
      const diff = leftWeight - rightWeight;
      // Rotation: max 15 degrees. If diff > 0, tips left (negative rotation).
      const rotation = Math.max(-15, Math.min(15, -diff * 1.5));
      
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
          <h3 className="text-2xl font-black mb-2 text-center">Balance the Scale for {currentStation.whole}</h3>
          <p className="text-white/50 font-bold mb-10">Add two weights to the right side!</p>
          
          <div className="relative w-full max-w-lg mb-16 flex flex-col items-center">
             {/* Scale Bar */}
             <motion.div animate={{ rotate: rotation }} transition={{ type: "spring", stiffness: 60, damping: 10 }} className="w-full h-4 bg-gradient-to-r from-gray-400 to-gray-500 rounded-full relative z-10 origin-center flex justify-between px-4">
                {/* Left Pan */}
                <motion.div animate={{ rotate: -rotation }} className="absolute -left-4 top-2 flex flex-col items-center origin-top">
                   <div className="w-1 h-20 bg-gray-500" />
                   <div className="w-24 h-4 bg-gray-600 rounded-full -mt-1 flex justify-center items-end pb-1">
                      <motion.div layout className="w-16 h-16 bg-red-500 rounded-lg flex items-center justify-center font-black text-3xl shadow-lg border-b-4 border-red-700 text-white z-20 absolute bottom-4">{currentStation.whole}</motion.div>
                   </div>
                </motion.div>
                {/* Right Pan */}
                <motion.div animate={{ rotate: -rotation }} className="absolute -right-4 top-2 flex flex-col items-center origin-top">
                   <div className="w-1 h-20 bg-gray-500" />
                   <div className="w-32 h-4 bg-gray-600 rounded-full -mt-1 flex justify-center items-end gap-2 pb-1">
                      <div className="w-12 h-12 bg-[#1d1f3b] border-2 border-dashed border-[#06d6a0] rounded-lg flex justify-center items-center text-xl font-black cursor-pointer absolute bottom-4 left-2 text-white hover:bg-white/10" onClick={() => setScaleLeft(null)}>{scaleLeft || "?"}</div>
                      <div className="w-12 h-12 bg-[#1d1f3b] border-2 border-dashed border-[#ef476f] rounded-lg flex justify-center items-center text-xl font-black cursor-pointer absolute bottom-4 right-2 text-white hover:bg-white/10" onClick={() => setScaleRight(null)}>{scaleRight || "?"}</div>
                   </div>
                </motion.div>
             </motion.div>
             {/* Scale Base */}
             <div className="w-8 h-32 bg-gradient-to-b from-gray-300 to-gray-500 rounded-t-full -mt-2 z-0 shadow-xl border-x-4 border-gray-600" />
             <div className="w-32 h-6 bg-gray-600 rounded-full -mt-3 z-0" />
          </div>
          
          <div className="flex gap-4 mb-8 flex-wrap justify-center">
            {[currentStation.p1, currentStation.p1-1, currentStation.p2, currentStation.p2+2].map((w,i) => (
              <motion.button whileHover={{ y: -5 }} whileTap={{ scale: 0.9 }} key={i} onClick={() => { if(!scaleLeft) setScaleLeft(w); else if(!scaleRight) setScaleRight(w); }} className="w-16 h-16 bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] rounded-xl font-black text-2xl border-b-4 border-[#5b21b6] shadow-lg text-white">{w}</motion.button>
            ))}
          </div>
          <button onClick={() => {
            if ((scaleLeft === currentStation.p1 && scaleRight === currentStation.p2) || (scaleLeft === currentStation.p2 && scaleRight === currentStation.p1)) {
              handleCorrect(advanceRound);
            } else { handleIncorrect(0); setScaleLeft(null); setScaleRight(null); }
          }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-10 py-4 rounded-full text-xl hover:scale-105 shadow-xl transition-transform">Check Balance</button>
        </motion.div>
      )
    } else {
      const leftWeight = currentStation.whole;
      const rightWeight = currentStation.p1 + droppedWeights;
      const diff = leftWeight - rightWeight;
      const rotation = Math.max(-15, Math.min(15, -diff * 1.5));
      
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
          <h3 className="text-2xl font-black mb-2 text-center">Find the Missing Weight!</h3>
          <p className="text-white/50 font-bold mb-10 text-center">The left side has {currentStation.whole}. The right side has {currentStation.p1}.<br/>Drop 1-unit blocks to balance the scale and find the missing part!</p>
          
          <div className="relative w-full max-w-lg mb-16 flex flex-col items-center">
             {/* Scale Bar */}
             <motion.div animate={{ rotate: rotation }} transition={{ type: "spring", stiffness: 60, damping: 10 }} className="w-full h-4 bg-gradient-to-r from-gray-400 to-gray-500 rounded-full relative z-10 origin-center flex justify-between px-4">
                {/* Left Pan */}
                <motion.div animate={{ rotate: -rotation }} className="absolute -left-4 top-2 flex flex-col items-center origin-top">
                   <div className="w-1 h-20 bg-gray-500" />
                   <div className="w-24 h-4 bg-gray-600 rounded-full -mt-1 flex justify-center items-end pb-1">
                      <motion.div layout className="w-16 h-16 bg-red-500 rounded-lg flex items-center justify-center font-black text-3xl shadow-lg border-b-4 border-red-700 text-white z-20 absolute bottom-4">{currentStation.whole}</motion.div>
                   </div>
                </motion.div>
                {/* Right Pan */}
                <motion.div animate={{ rotate: -rotation }} className="absolute -right-4 top-2 flex flex-col items-center origin-top">
                   <div className="w-1 h-20 bg-gray-500" />
                   <div className="w-32 h-4 bg-gray-600 rounded-full -mt-1 flex justify-center items-end gap-2 pb-1 relative">
                      <motion.div layout className="w-12 h-12 bg-emerald-500 rounded-lg flex items-center justify-center font-black text-xl shadow-lg border-b-4 border-emerald-700 text-white z-20 absolute bottom-4 left-2">{currentStation.p1}</motion.div>
                      
                      {/* Dropped weights display */}
                      <div className="w-12 h-12 absolute bottom-4 right-2 flex flex-wrap-reverse content-start items-center justify-center gap-[2px]">
                         <AnimatePresence>
                           {Array.from({length: droppedWeights}).map((_, i) => (
                             <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} key={`dw-${i}`} className="w-3 h-3 bg-blue-400 border border-blue-600 shadow-sm" />
                           ))}
                         </AnimatePresence>
                      </div>
                   </div>
                </motion.div>
             </motion.div>
             {/* Scale Base */}
             <div className="w-8 h-32 bg-gradient-to-b from-gray-300 to-gray-500 rounded-t-full -mt-2 z-0 shadow-xl border-x-4 border-gray-600" />
             <div className="w-32 h-6 bg-gray-600 rounded-full -mt-3 z-0" />
          </div>
          
          <div className="text-xl font-black mb-6 text-blue-400 bg-blue-900/30 px-6 py-2 rounded-full border border-blue-500/30 shadow-inner">Dropped: {droppedWeights}</div>
          
          <div className="flex gap-4">
             <button onClick={() => { if(currentStation.p1 + droppedWeights < currentStation.whole) setDroppedWeights(w => w+1); }} className="bg-[#8B5CF6] text-white font-black px-8 py-3 rounded-full text-xl hover:scale-105 shadow-xl transition-transform border-b-4 border-[#5b21b6]">Drop 1 Unit</button>
             <button onClick={() => setDroppedWeights(0)} className="px-6 py-3 bg-white/10 rounded-full font-bold">Reset</button>
          </div>
          
          <button onClick={() => {
            if (droppedWeights === currentStation.p2) {
              handleCorrect(advanceRound);
            } else { handleIncorrect(0); }
          }} className="mt-8 bg-[#ffb703] text-[#0b0d1b] font-black px-10 py-4 rounded-full text-xl hover:scale-105 shadow-xl transition-transform">Verify Balance</button>
        </motion.div>
      )
    }
  };

  const renderGrid = () => {
    if (round === 1) {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl" onMouseUp={() => setIsPainting(false)} onMouseLeave={() => setIsPainting(false)}>
          <h3 className="text-2xl font-black mb-2 text-center">Paint exactly {currentStation.p1} boxes</h3>
          <p className="text-white/50 font-bold mb-8">Click and drag to paint!</p>
          <div className="grid grid-cols-5 gap-2 mb-8 max-w-sm bg-white/5 p-4 rounded-2xl border border-white/10" onMouseDown={() => setIsPainting(true)}>
            {Array.from({length: currentStation.whole}).map((_, i) => (
              <motion.div key={i} layout onMouseEnter={() => {
                if(isPainting) {
                  const newSet = new Set(coloredCells);
                  if(!newSet.has(i)) { newSet.add(i); setColoredCells(newSet); }
                }
              }} onMouseDown={() => {
                 const newSet = new Set(coloredCells);
                 if(newSet.has(i)) newSet.delete(i); else newSet.add(i);
                 setColoredCells(newSet);
              }} className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl cursor-pointer border-2 transition-all shadow-sm ${coloredCells.has(i) ? 'bg-[#ef476f] border-[#ef476f] scale-105' : 'bg-[#1d1f3b] border-white/20 hover:bg-white/10 hover:scale-105'}`} />
            ))}
          </div>
          <div className="text-xl font-black mb-6 text-[#ef476f]">Painted: {coloredCells.size}</div>
          <div className="flex gap-4">
             <button onClick={() => setColoredCells(new Set())} className="px-6 py-3 bg-white/10 rounded-full font-bold">Clear</button>
             <button onClick={() => {
               if (coloredCells.size === currentStation.p1 || coloredCells.size === currentStation.p2) {
                 handleCorrect(advanceRound);
               } else handleIncorrect(0);
             }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-10 py-3 rounded-full text-xl hover:scale-105 shadow-xl transition-transform">Check</button>
          </div>
        </motion.div>
      )
    } else {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
           <h3 className="text-2xl font-black mb-8 text-center">Build the Number Bond</h3>
           <div className="flex flex-col items-center mb-12 relative bg-[#1d1f3b] p-8 rounded-3xl border border-white/5 shadow-xl w-full max-w-md">
             <div className="w-24 h-24 rounded-full border-4 border-white/20 bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] flex items-center justify-center text-4xl font-black shadow-lg z-10">{bondParts.top || "?"}</div>
             <svg width="150" height="80" className="opacity-50 absolute top-20 -z-0"><line x1="75" y1="0" x2="20" y2="80" stroke="white" strokeWidth="4"/><line x1="75" y1="0" x2="130" y2="80" stroke="white" strokeWidth="4"/></svg>
             <div className="flex gap-16 mt-8 z-10">
               <div className="w-20 h-20 rounded-full border-4 border-white/20 bg-[#15162a] flex items-center justify-center text-3xl font-black text-[#ef476f] shadow-lg bg-white/5">{bondParts.left || "?"}</div>
               <div className="w-20 h-20 rounded-full border-4 border-white/20 bg-[#15162a] flex items-center justify-center text-3xl font-black text-[#06d6a0] shadow-lg bg-white/5">{bondParts.right || "?"}</div>
             </div>
           </div>
           <div className="flex gap-6 mb-8">
             {[currentStation.whole, currentStation.p1, currentStation.p2].map((n, i) => (
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} key={i} onClick={() => {
                  if(!bondParts.top) setBondParts({...bondParts, top: n});
                  else if(!bondParts.left) setBondParts({...bondParts, left: n});
                  else if(!bondParts.right) setBondParts({...bondParts, right: n});
                }} className="bg-white text-[#0b0d1b] px-6 py-4 rounded-2xl font-black text-2xl shadow-xl border-b-4 border-gray-300">{n}</motion.button>
             ))}
           </div>
           <div className="flex gap-4">
             <button onClick={() => setBondParts({top:null,left:null,right:null})} className="px-6 py-3 bg-white/10 rounded-full font-bold hover:bg-white/20">Reset</button>
             <button onClick={() => {
               if(bondParts.top === currentStation.whole && ((bondParts.left === currentStation.p1 && bondParts.right === currentStation.p2) || (bondParts.left === currentStation.p2 && bondParts.right === currentStation.p1))) {
                 handleCorrect(advanceRound);
               } else handleIncorrect(0);
             }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-10 py-3 rounded-full text-xl hover:scale-105 shadow-xl transition-transform">Check Bond</button>
           </div>
        </motion.div>
      )
    }
  };

  const renderTrain = () => {
    if (round === 1) {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl overflow-hidden">
          <h3 className="text-2xl font-black mb-2 text-center">Split the Train into {currentStation.p1} & {currentStation.p2}</h3>
          <p className="text-white/50 font-bold mb-10">Click the connection to detach the cars!</p>
          
          <div className="flex gap-1 w-full max-w-4xl pb-4 mb-8 justify-center items-center relative min-h-[100px] border-b-4 border-gray-600 border-dashed rounded-b-xl">
            {Array.from({length: currentStation.whole}).map((_, i) => (
               <motion.div layout transition={{ type: "spring", stiffness: 50 }} key={i} onClick={() => setTrainSplitAt(i)} className={`w-8 h-12 sm:w-12 sm:h-16 rounded-lg cursor-pointer border-2 transition-all shadow-md relative z-10 ${i <= trainSplitAt ? 'bg-[#06d6a0] border-green-300' : 'bg-[#ef476f] border-red-300'} ${i === trainSplitAt + 1 ? 'ml-12 sm:ml-20' : ''}`}>
                 <div className="absolute bottom-1 left-1 w-3 h-3 bg-gray-800 rounded-full" />
                 <div className="absolute bottom-1 right-1 w-3 h-3 bg-gray-800 rounded-full" />
               </motion.div>
            ))}
          </div>
          <button onClick={() => {
            const partA = trainSplitAt + 1;
            const partB = currentStation.whole - partA;
            if((partA === currentStation.p1 && partB === currentStation.p2) || (partA === currentStation.p2 && partB === currentStation.p1)) handleCorrect(advanceRound);
            else handleIncorrect(0);
          }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-10 py-4 rounded-full text-xl hover:scale-105 shadow-xl transition-transform">Split Cargo</button>
        </motion.div>
      )
    } else {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
          <h3 className="text-2xl font-black mb-2 text-center">Load {currentStation.p2} Cargo Crates</h3>
          <p className="text-white/50 font-bold mb-8">Click crates on the train to move them to the dock to make: {currentStation.whole} - {currentStation.p1} = {currentStation.p2}</p>
          
          <div className="w-full max-w-2xl bg-gradient-to-b from-[#1d1f3b] to-[#15162a] border border-white/10 rounded-3xl p-6 mb-8 flex flex-col items-center">
            {/* Train Tracks */}
            <div className="w-full flex flex-wrap justify-center gap-2 border-b-4 border-gray-600 border-dashed pb-2 mb-8 min-h-[80px]">
               <AnimatePresence>
                 {Array.from({length: currentStation.whole - trainCargoOnDock}).map((_, i) => (
                   <motion.div layout initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} key={`train-${i}`} onClick={() => setTrainCargoOnDock(c => c+1)} className="w-12 h-12 bg-[#06d6a0] border-2 border-green-300 rounded-md cursor-pointer hover:-translate-y-2 transition-transform flex items-center justify-center font-black shadow-lg">📦</motion.div>
                 ))}
               </AnimatePresence>
            </div>
            
            {/* Loading Dock */}
            <div className="w-full bg-amber-900/40 border-t-8 border-amber-800 rounded-lg min-h-[100px] flex flex-wrap justify-center gap-2 p-4">
               <AnimatePresence>
                 {Array.from({length: trainCargoOnDock}).map((_, i) => (
                   <motion.div layout initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} key={`dock-${i}`} onClick={() => setTrainCargoOnDock(c => c-1)} className="w-12 h-12 bg-[#ef476f] border-2 border-red-300 rounded-md cursor-pointer hover:opacity-80 flex items-center justify-center font-black shadow-lg">📦</motion.div>
                 ))}
               </AnimatePresence>
            </div>
          </div>
          
          <div className="flex gap-4">
             <button onClick={() => setTrainCargoOnDock(0)} className="px-6 py-3 bg-white/10 rounded-full font-bold">Unload All</button>
             <button onClick={() => {
                if(trainCargoOnDock === currentStation.p2 || trainCargoOnDock === currentStation.p1) handleCorrect(advanceRound);
                else handleIncorrect(0);
             }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-10 py-3 rounded-full text-xl hover:scale-105 shadow-xl transition-transform">Verify Delivery</button>
          </div>
        </motion.div>
      )
    }
  };

  const renderCookie = () => {
    if (round === 1) {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
          <h3 className="text-2xl font-black mb-2 text-center">Take out {currentStation.p1} Cookies</h3>
          <p className="text-white/50 font-bold mb-8">Click cookies in the jar to move them to the plate!</p>
          
          <div className="flex flex-col md:flex-row gap-12 items-end justify-center w-full mb-8">
            {/* Jar */}
            <div className="flex flex-col items-center">
              <div className="relative w-48 h-56 bg-white/10 border-4 border-white/30 rounded-b-[40px] rounded-t-xl flex flex-wrap content-end justify-center p-4 gap-2 overflow-hidden shadow-[inset_0_-20px_40px_rgba(0,0,0,0.5)]">
                <div className="absolute top-0 w-full h-6 bg-white/20 -mx-4 rounded-t-xl" />
                <AnimatePresence>
                  {Array.from({length: currentStation.whole - cookiesOnPlate}).map((_, i) => (
                    <motion.div layout initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0, opacity: 0 }} key={`jar-${i}`} onClick={() => setCookiesOnPlate(c=>c+1)} className="w-10 h-10 bg-amber-600 rounded-full shadow-inner border-2 border-amber-800 cursor-pointer hover:scale-110 flex items-center justify-center text-amber-900 text-[10px]">🍪</motion.div>
                  ))}
                </AnimatePresence>
              </div>
              <div className="text-xl font-black mt-4 text-white/50">Jar: {currentStation.whole - cookiesOnPlate}</div>
            </div>
            
            {/* Plate */}
            <div className="flex flex-col items-center">
              <div className="w-56 h-12 bg-gray-300 rounded-[100%] border-b-8 border-gray-400 flex justify-center items-center relative shadow-2xl mb-4">
                 <div className="absolute bottom-4 flex flex-wrap justify-center gap-1 w-full px-4 z-10">
                   <AnimatePresence>
                     {Array.from({length: cookiesOnPlate}).map((_, i) => (
                       <motion.div layout initial={{ y: -50, scale: 0 }} animate={{ y: 0, scale: 1 }} onClick={() => setCookiesOnPlate(c=>c-1)} key={`plate-${i}`} className="w-10 h-10 bg-amber-600 rounded-full shadow-lg border-2 border-amber-800 cursor-pointer flex items-center justify-center text-amber-900 text-[10px] -mt-4">🍪</motion.div>
                     ))}
                   </AnimatePresence>
                 </div>
              </div>
              <div className="text-xl font-black mt-4 text-amber-500">Plate: {cookiesOnPlate}</div>
            </div>
          </div>
          
          <button onClick={() => {
             if(cookiesOnPlate === currentStation.p1 || cookiesOnPlate === currentStation.p2) handleCorrect(advanceRound);
             else handleIncorrect(0);
          }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-10 py-4 rounded-full text-xl hover:scale-105 shadow-xl transition-transform">Check</button>
        </motion.div>
      )
    } else {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
          <h3 className="text-2xl font-black mb-2 text-center">Addition Fact Family</h3>
          <p className="text-white/50 font-bold mb-6 text-center">If {currentStation.whole} − {currentStation.p1} = {currentStation.p2}, then {currentStation.p1} + {currentStation.p2} = ?<br/>Drag all cookies back into the jar!</p>
          
          <div className="flex flex-col md:flex-row gap-12 items-end justify-center w-full mb-8">
            {/* Jar */}
            <div className="flex flex-col items-center">
              <div className="relative w-48 h-56 bg-white/10 border-4 border-white/30 rounded-b-[40px] rounded-t-xl flex flex-wrap content-end justify-center p-4 gap-2 overflow-hidden shadow-[inset_0_-20px_40px_rgba(0,0,0,0.5)]">
                <div className="absolute top-0 w-full h-6 bg-white/20 -mx-4 rounded-t-xl" />
                <AnimatePresence>
                  {Array.from({length: currentStation.p1 + cookiesBackInJar}).map((_, i) => (
                    <motion.div layout initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} key={`jar-add-${i}`} className="w-10 h-10 bg-amber-600 rounded-full shadow-inner border-2 border-amber-800 flex items-center justify-center text-amber-900 text-[10px]">🍪</motion.div>
                  ))}
                </AnimatePresence>
              </div>
              <div className="text-xl font-black mt-4 text-white/50">Jar: {currentStation.p1 + cookiesBackInJar}</div>
            </div>
            
            {/* Plate */}
            <div className="flex flex-col items-center">
              <div className="w-56 h-12 bg-gray-300 rounded-[100%] border-b-8 border-gray-400 flex justify-center items-center relative shadow-2xl mb-4">
                 <div className="absolute bottom-4 flex flex-wrap justify-center gap-1 w-full px-4 z-10">
                   <AnimatePresence>
                     {Array.from({length: currentStation.p2 - cookiesBackInJar}).map((_, i) => (
                       <motion.div layout exit={{ y: -100, scale: 0, opacity: 0 }} onClick={() => setCookiesBackInJar(c=>c+1)} key={`plate-add-${i}`} className="w-10 h-10 bg-amber-600 rounded-full shadow-lg border-2 border-amber-800 cursor-pointer flex items-center justify-center text-amber-900 text-[10px] -mt-4 hover:-translate-y-2 transition-transform">🍪</motion.div>
                     ))}
                   </AnimatePresence>
                 </div>
              </div>
              <div className="text-xl font-black mt-4 text-amber-500">Plate: {currentStation.p2 - cookiesBackInJar}</div>
            </div>
          </div>
          
          <button onClick={() => {
             if(currentStation.p1 + cookiesBackInJar === currentStation.whole) handleCorrect(advanceRound);
             else handleIncorrect(0);
          }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-10 py-4 rounded-full text-xl hover:scale-105 shadow-xl transition-transform">Check Total</button>
        </motion.div>
      )
    }
  };

  const renderBalloon = () => {
    if (round === 1) {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
          <h3 className="text-2xl font-black mb-2 text-center">Pop {currentStation.p2} Balloons!</h3>
          <p className="text-white/50 font-bold mb-10">Click a balloon to pop it!</p>
          <div className="flex flex-wrap gap-6 justify-center max-w-2xl mb-12 min-h-[150px] items-center">
            {Array.from({length: currentStation.whole}).map((_, i) => {
               const popped = poppedBalloons.has(i);
               return (
                 <div key={i} className="relative w-12 h-16 flex justify-center items-center">
                   <AnimatePresence>
                     {!popped && (
                       <motion.div 
                         exit={{ scale: 2, opacity: 0, filter: "blur(10px)" }} 
                         onClick={() => { const n = new Set(poppedBalloons); n.add(i); setPoppedBalloons(n); }} 
                         animate={{ y: [0, -10, 0] }} 
                         transition={{ repeat: Infinity, duration: 2+Math.random(), ease: "easeInOut" }} 
                         className="absolute w-12 h-16 bg-gradient-to-br from-sky-400 to-blue-600 rounded-full cursor-pointer shadow-[inset_-5px_-5px_15px_rgba(0,0,0,0.3)] origin-bottom z-10">
                           <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-8 bg-white/50" />
                       </motion.div>
                     )}
                   </AnimatePresence>
                   {popped && <div className="text-2xl">💥</div>}
                 </div>
               )
            })}
          </div>
          <div className="text-xl font-black mb-6 text-sky-400 bg-sky-900/30 px-6 py-2 rounded-full border border-sky-500/30">Popped: {poppedBalloons.size}</div>
          <div className="flex gap-4">
             <button onClick={() => setPoppedBalloons(new Set())} className="px-6 py-3 bg-white/10 rounded-full font-bold hover:bg-white/20 transition-colors">Reset</button>
             <button onClick={() => {
                if(poppedBalloons.size === currentStation.p2 || poppedBalloons.size === currentStation.p1) handleCorrect(advanceRound);
                else handleIncorrect(0);
             }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-10 py-3 rounded-full text-xl hover:scale-105 shadow-xl transition-transform">Check</button>
          </div>
        </motion.div>
      )
    } else {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
          <h3 className="text-2xl font-black mb-2 text-center">Balloon Pump!</h3>
          <p className="text-white/50 font-bold mb-10 text-center">You have {currentStation.p1} balloons.<br/>Pump the missing {currentStation.p2} balloons to reach {currentStation.whole}!</p>
          
          <div className="flex flex-col md:flex-row gap-12 items-center justify-center w-full mb-12">
             {/* Pump */}
             <div className="flex flex-col items-center">
               <motion.div animate={{ scaleY: pumpScale }} className="w-16 h-32 bg-red-600 rounded-t-xl border-x-4 border-t-4 border-red-800 origin-bottom" />
               <div className="w-24 h-16 bg-gray-800 rounded-b-xl border-4 border-gray-900 flex justify-center items-center z-10 cursor-pointer shadow-2xl" onMouseDown={() => { setPumpScale(0.5); if (currentStation.p1 + pumpedBalloons < currentStation.whole) setPumpedBalloons(p=>p+1); }} onMouseUp={() => setPumpScale(1)} onMouseLeave={() => setPumpScale(1)}>
                 <span className="text-white font-black">PUMP</span>
               </div>
             </div>
             
             {/* Balloons */}
             <div className="bg-white/5 p-6 rounded-3xl border border-white/10 w-full max-w-md flex flex-wrap gap-4 justify-center min-h-[200px] content-start">
               {/* Existing */}
               {Array.from({length: currentStation.p1}).map((_, i) => (
                 <div key={`exist-${i}`} className="w-10 h-14 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full shadow-lg relative"><div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-6 bg-white/30" /></div>
               ))}
               {/* Pumped */}
               <AnimatePresence>
                 {Array.from({length: pumpedBalloons}).map((_, i) => (
                   <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} key={`pump-${i}`} className="w-10 h-14 bg-gradient-to-br from-sky-400 to-blue-600 rounded-full shadow-lg relative"><div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-6 bg-white/30" /></motion.div>
                 ))}
               </AnimatePresence>
             </div>
          </div>
          
          <div className="text-2xl font-black mb-8 text-white">Total: {currentStation.p1 + pumpedBalloons}</div>
          
          <div className="flex gap-4">
            <button onClick={() => setPumpedBalloons(0)} className="px-6 py-3 bg-white/10 rounded-full font-bold hover:bg-white/20">Deflate All</button>
            <button onClick={() => {
              if (pumpedBalloons === currentStation.p2) handleCorrect(advanceRound);
              else handleIncorrect(0);
            }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-10 py-3 rounded-full text-xl hover:scale-105 shadow-xl transition-transform">Verify Total</button>
          </div>
        </motion.div>
      )
    }
  };

  const renderCurrentStation = () => {
    switch(type) {
      case 'beads': return renderBeads();
      case 'apples': return renderApples();
      case 'scale': return renderScale();
      case 'grid': return renderGrid();
      case 'train': return renderTrain();
      case 'cookie': return renderCookie();
      case 'balloon': return renderBalloon();
      default: return renderBeads();
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-5xl w-full px-4 flex flex-col items-center pb-12">
      <div className="w-full flex justify-between items-center mb-6 bg-[#15162a] border border-[#232546] p-4 sm:p-6 rounded-2xl shadow-lg">
        <h2 className="text-2xl sm:text-3xl font-display font-black text-[#ffb703]">Station {stationIdx + 1} of 8</h2>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-white/40 tracking-widest uppercase">Round</span>
          <span className="text-[#06D6A0] font-display font-black text-2xl">{round}/2</span>
        </div>
      </div>
      
      <AnimatePresence mode="wait">
        <motion.div key={`${stationIdx}-${round}`} className="w-full flex justify-center">
          {renderCurrentStation()}
        </motion.div>
      </AnimatePresence>
      
      <div className="flex justify-start w-full mt-10 max-w-5xl">
        <button onClick={() => { stopAudio(); onBack(); }} className="bg-white/5 border border-white/10 hover:bg-white/10 text-white font-display text-sm font-bold px-6 py-3 rounded-full flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      </div>
    </motion.div>
  );
}
