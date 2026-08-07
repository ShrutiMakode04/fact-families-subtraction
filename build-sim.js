import fs from 'fs';
import path from 'path';

const simulateCode = `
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

  // Audio Playback
  useEffect(() => {
    stopAudio();
    playAudio(\`sim\${stationIdx + 1}_r\${round}\`);
  }, [stationIdx, round]);

  const handleCorrect = (nextRoundAction) => {
    playAudio("correct");
    setTimeout(() => {
      nextRoundAction();
    }, 2000); // Wait for "Very good!" to finish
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
  const [applesLeft, setApplesLeft] = useState(0);
  const [applesRight, setApplesRight] = useState(0);
  const [appleEqParts, setAppleEqParts] = useState([]);

  // --- SCALE (Station 4) ---
  const [scaleLeft, setScaleLeft] = useState(null);
  const [scaleRight, setScaleRight] = useState(null);
  const [sortedEqs, setSortedEqs] = useState({ trueBox: [], falseBox: [] });

  // --- GRID (Station 5) ---
  const [coloredCells, setColoredCells] = useState(new Set());
  const [bondParts, setBondParts] = useState({ top: null, left: null, right: null });

  // --- TRAIN (Station 6) ---
  const [trainSplitAt, setTrainSplitAt] = useState(-1);
  
  // --- COOKIE (Station 7) ---
  const [cookiesOut, setCookiesOut] = useState(0);
  const [cookieEqPart, setCookieEqPart] = useState(null);

  // --- BALLOON (Station 8) ---
  const [poppedBalloons, setPoppedBalloons] = useState(new Set());
  const [balloonEquations, setBalloonEquations] = useState([]);

  // Reset states on station change
  useEffect(() => {
    setBeadPartA(currentStation.whole);
    setHouseEquations([]);
    setApplesLeft(0);
    setApplesRight(0);
    setAppleEqParts([]);
    setScaleLeft(null);
    setScaleRight(null);
    setSortedEqs({ trueBox: [], falseBox: [] });
    setColoredCells(new Set());
    setBondParts({ top: null, left: null, right: null });
    setTrainSplitAt(-1);
    setCookiesOut(0);
    setCookieEqPart(null);
    setPoppedBalloons(new Set());
    setBalloonEquations([]);

    // Generate equations deck for generic use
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
    setEqDeck(eqOptions.sort(() => Math.random() - 0.5).map(eq => ({ eq })));
  }, [currentStation]);

  // Renderers for different mechanics
  const renderBeads = () => {
    if (round === 1) {
      const beadPartB = currentStation.whole - beadPartA;
      return (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="w-full flex flex-col items-center p-8 bg-[#15162a] rounded-3xl">
          <h3 className="text-2xl font-black mb-6">Make the Parts: {currentStation.p1} and {currentStation.p2}</h3>
          <input type="range" min="0" max={currentStation.whole} value={beadPartA} onChange={(e) => setBeadPartA(parseInt(e.target.value))} className="w-full max-w-xl accent-[#ef476f] mb-8" />
          <div className="flex gap-2 mb-8">
            {Array.from({ length: currentStation.whole }).map((_, i) => (
              <div key={i} className={\`w-10 h-10 rounded-full flex items-center justify-center text-xl \${i < beadPartA ? 'bg-[#ef476f]' : 'bg-[#06d6a0]'}\`}>
                {i < beadPartA ? "🔴" : "🟢"}
              </div>
            ))}
          </div>
          <button onClick={() => {
            if ((beadPartA === currentStation.p1 && beadPartB === currentStation.p2) || (beadPartA === currentStation.p2 && beadPartB === currentStation.p1)) {
              handleCorrect(advanceRound);
            } else handleIncorrect(0);
          }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-10 py-4 rounded-full text-xl hover:bg-[#ffd54f]">Check Answer</button>
        </motion.div>
      );
    } else {
      return (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="w-full grid grid-cols-2 gap-8">
          <div className="bg-[#15162a] p-8 rounded-3xl flex flex-col items-center">
             <h4 className="font-black text-[#ffb703] mb-6">Fact Family House</h4>
             <div className="w-[200px] h-[200px] bg-[#1d1f3b] border-4 border-[#8B5CF6] rounded-xl flex flex-col items-center p-4">
                <div className="text-2xl font-black bg-[#ffb703] text-[#0b0d1b] px-4 py-2 rounded-full -mt-8 border-4 border-[#15162a]">{currentStation.whole}</div>
                <div className="flex gap-6 mt-2">
                  <div className="text-xl font-black bg-[#ef476f] px-3 py-1 rounded-full">{currentStation.p1}</div>
                  <div className="text-xl font-black bg-[#06d6a0] px-3 py-1 rounded-full">{currentStation.p2}</div>
                </div>
                <div className="mt-4 flex flex-col gap-2 w-full text-sm">
                  {houseEquations.map(eq => <div key={eq} className="bg-green-500/20 text-green-400 p-1 text-center font-black rounded">{eq}</div>)}
                </div>
             </div>
          </div>
          <div className="bg-[#15162a] p-8 rounded-3xl grid grid-cols-2 gap-4">
            {eqDeck.map((c, i) => (
              <button key={i} disabled={houseEquations.includes(c.eq)} onClick={() => {
                if ([\`\${currentStation.whole} − \${currentStation.p1} = \${currentStation.p2}\`, \`\${currentStation.whole} − \${currentStation.p2} = \${currentStation.p1}\`, \`\${currentStation.p1} + \${currentStation.p2} = \${currentStation.whole}\`, \`\${currentStation.p2} + \${currentStation.p1} = \${currentStation.whole}\`].includes(c.eq)) {
                   const newEqs = [...houseEquations, c.eq];
                   setHouseEquations(newEqs);
                   if (newEqs.length === (currentStation.p1 === currentStation.p2 ? 2 : 4)) handleCorrect(advanceRound);
                } else handleIncorrect(i);
              }} className={\`p-4 rounded-xl font-black border-2 \${houseEquations.includes(c.eq) ? 'opacity-30' : 'bg-[#1d1f3b] hover:border-[#ffb703]'}\`}>{c.eq}</button>
            ))}
          </div>
        </motion.div>
      );
    }
  };

  const renderApples = () => {
    if (round === 1) {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
          <h3 className="text-2xl font-black mb-6">Sort {currentStation.whole} Apples: {currentStation.p1} and {currentStation.p2}</h3>
          <div className="flex gap-10 mb-8">
            <div className="w-32 h-32 bg-[#1d1f3b] rounded-full flex items-center justify-center border-4 border-[#ef476f] cursor-pointer" onClick={() => applesLeft < currentStation.whole - applesRight && setApplesLeft(a=>a+1)}>Basket A ({applesLeft})</div>
            <div className="w-32 h-32 bg-[#1d1f3b] rounded-full flex items-center justify-center border-4 border-[#06d6a0] cursor-pointer" onClick={() => applesRight < currentStation.whole - applesLeft && setApplesRight(a=>a+1)}>Basket B ({applesRight})</div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setApplesLeft(0) || setApplesRight(0)} className="px-4 py-2 bg-white/10 rounded-full font-bold">Reset</button>
            <button onClick={() => {
              if ((applesLeft === currentStation.p1 && applesRight === currentStation.p2) || (applesLeft === currentStation.p2 && applesRight === currentStation.p1)) {
                handleCorrect(advanceRound);
              } else handleIncorrect(0);
            }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-6 py-2 rounded-full">Check</button>
          </div>
        </motion.div>
      )
    } else {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
          <h3 className="text-2xl font-black mb-6">Build the Subtraction Equation</h3>
          <div className="flex gap-4 text-4xl font-black bg-[#1d1f3b] p-6 rounded-2xl mb-8 items-center border border-white/20">
            <div className="w-16 h-16 bg-white/5 border-2 border-dashed flex justify-center items-center rounded-xl">{appleEqParts[0] || ""}</div>
            <span>−</span>
            <div className="w-16 h-16 bg-white/5 border-2 border-dashed flex justify-center items-center rounded-xl">{appleEqParts[1] || ""}</div>
            <span>=</span>
            <div className="w-16 h-16 bg-white/5 border-2 border-dashed flex justify-center items-center rounded-xl">{appleEqParts[2] || ""}</div>
          </div>
          <div className="flex gap-6 mb-8">
            {[currentStation.whole, currentStation.p1, currentStation.p2].map((n, i) => (
              <button key={i} onClick={() => appleEqParts.length < 3 && setAppleEqParts([...appleEqParts, n])} className="w-16 h-16 rounded-xl bg-purple-600 font-black text-2xl hover:scale-110 transition">{n}</button>
            ))}
          </div>
          <div className="flex gap-4">
            <button onClick={() => setAppleEqParts([])} className="px-6 py-3 bg-white/10 rounded-full font-bold">Reset</button>
            <button onClick={() => {
              if (appleEqParts[0] === currentStation.whole && ((appleEqParts[1] === currentStation.p1 && appleEqParts[2] === currentStation.p2) || (appleEqParts[1] === currentStation.p2 && appleEqParts[2] === currentStation.p1))) {
                handleCorrect(advanceRound);
              } else handleIncorrect(0);
            }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-8 py-3 rounded-full text-xl">Check</button>
          </div>
        </motion.div>
      )
    }
  };

  const renderScale = () => {
    if (round === 1) {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
          <h3 className="text-2xl font-black mb-6">Balance the Scale for {currentStation.whole}</h3>
          <div className="flex justify-center items-end gap-12 border-b-4 border-gray-600 pb-2 mb-8 w-full max-w-lg">
            <div className="w-24 h-24 bg-red-500 rounded-lg flex items-center justify-center font-black text-3xl shadow-lg">{currentStation.whole}</div>
            <div className="w-4 h-32 bg-gray-600 rounded-t-full"></div>
            <div className="flex flex-col gap-2 justify-end">
               <div className="w-20 h-20 bg-[#1d1f3b] border-4 border-dashed border-[#06d6a0] rounded-lg flex justify-center items-center text-2xl font-black">{scaleLeft || "?"}</div>
               <div className="w-20 h-20 bg-[#1d1f3b] border-4 border-dashed border-[#ef476f] rounded-lg flex justify-center items-center text-2xl font-black">{scaleRight || "?"}</div>
            </div>
          </div>
          <div className="flex gap-4 mb-8">
            {[currentStation.p1, currentStation.p1-1, currentStation.p2, currentStation.p2+2].map((w,i) => (
              <button key={i} onClick={() => { if(!scaleLeft) setScaleLeft(w); else if(!scaleRight) setScaleRight(w); }} className="w-16 h-16 bg-purple-600 rounded-lg font-black text-xl hover:-translate-y-1">{w}</button>
            ))}
          </div>
          <button onClick={() => {
            if ((scaleLeft === currentStation.p1 && scaleRight === currentStation.p2) || (scaleLeft === currentStation.p2 && scaleRight === currentStation.p1)) {
              handleCorrect(advanceRound);
            } else { handleIncorrect(0); setScaleLeft(null); setScaleRight(null); }
          }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-8 py-3 rounded-full text-xl">Balance</button>
        </motion.div>
      )
    } else {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
           <h3 className="text-2xl font-black mb-6">Sort Equations into True or False</h3>
           <div className="grid grid-cols-2 gap-8 w-full max-w-2xl mb-8">
             <div className="bg-[#1d1f3b] border border-green-500 rounded-2xl p-4 min-h-[150px] flex flex-col items-center">
               <h4 className="text-green-400 font-black mb-2">TRUE</h4>
               {sortedEqs.trueBox.map(e => <div key={e} className="bg-green-500/20 px-2 py-1 mb-1 rounded text-sm font-black">{e}</div>)}
             </div>
             <div className="bg-[#1d1f3b] border border-red-500 rounded-2xl p-4 min-h-[150px] flex flex-col items-center">
               <h4 className="text-red-400 font-black mb-2">FALSE</h4>
               {sortedEqs.falseBox.map(e => <div key={e} className="bg-red-500/20 px-2 py-1 mb-1 rounded text-sm font-black">{e}</div>)}
             </div>
           </div>
           <div className="flex gap-4">
             {eqDeck.slice(0,3).map((c, i) => {
               if(sortedEqs.trueBox.includes(c.eq) || sortedEqs.falseBox.includes(c.eq)) return null;
               return (
                 <div key={i} className="flex flex-col gap-2 items-center">
                   <div className="bg-white/10 px-4 py-2 rounded-lg font-black">{c.eq}</div>
                   <div className="flex gap-2">
                     <button onClick={() => setSortedEqs(prev => ({...prev, trueBox: [...prev.trueBox, c.eq]}))} className="bg-green-500 p-2 rounded text-xs font-black">True</button>
                     <button onClick={() => setSortedEqs(prev => ({...prev, falseBox: [...prev.falseBox, c.eq]}))} className="bg-red-500 p-2 rounded text-xs font-black">False</button>
                   </div>
                 </div>
               );
             })}
           </div>
           {sortedEqs.trueBox.length + sortedEqs.falseBox.length === 3 && (
             <button onClick={() => {
                const correctT = [\`\${currentStation.whole} − \${currentStation.p1} = \${currentStation.p2}\`, \`\${currentStation.whole} − \${currentStation.p2} = \${currentStation.p1}\`, \`\${currentStation.p1} + \${currentStation.p2} = \${currentStation.whole}\`, \`\${currentStation.p2} + \${currentStation.p1} = \${currentStation.whole}\`];
                const allGood = sortedEqs.trueBox.every(e => correctT.includes(e)) && sortedEqs.falseBox.every(e => !correctT.includes(e));
                if (allGood) handleCorrect(advanceRound);
                else { handleIncorrect(0); setSortedEqs({trueBox:[], falseBox:[]}); }
             }} className="mt-8 bg-[#ffb703] text-[#0b0d1b] font-black px-8 py-3 rounded-full text-xl">Check All</button>
           )}
        </motion.div>
      )
    }
  };

  const renderGrid = () => {
    if (round === 1) {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
          <h3 className="text-2xl font-black mb-6">Color exactly {currentStation.p1} boxes from {currentStation.whole}</h3>
          <div className="grid grid-cols-5 gap-2 mb-8">
            {Array.from({length: currentStation.whole}).map((_, i) => (
              <div key={i} onClick={() => {
                const newSet = new Set(coloredCells);
                if(newSet.has(i)) newSet.delete(i); else newSet.add(i);
                setColoredCells(newSet);
              }} className={\`w-12 h-12 rounded-lg cursor-pointer border-2 transition-colors \${coloredCells.has(i) ? 'bg-[#ffb703] border-[#ffb703]' : 'bg-transparent border-white/20'}\`} />
            ))}
          </div>
          <button onClick={() => {
            if (coloredCells.size === currentStation.p1 || coloredCells.size === currentStation.p2) {
              handleCorrect(advanceRound);
            } else handleIncorrect(0);
          }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-8 py-3 rounded-full text-xl">Check</button>
        </motion.div>
      )
    } else {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
           <h3 className="text-2xl font-black mb-6">Build the Number Bond</h3>
           <div className="flex flex-col items-center mb-8 relative">
             <div className="w-20 h-20 rounded-full border-4 border-white/20 bg-[#1d1f3b] flex items-center justify-center text-2xl font-black">{bondParts.top || "?"}</div>
             <svg width="100" height="60" className="opacity-50"><line x1="50" y1="0" x2="20" y2="60" stroke="white" strokeWidth="4"/><line x1="50" y1="0" x2="80" y2="60" stroke="white" strokeWidth="4"/></svg>
             <div className="flex gap-12">
               <div className="w-16 h-16 rounded-full border-4 border-white/20 bg-[#1d1f3b] flex items-center justify-center text-xl font-black">{bondParts.left || "?"}</div>
               <div className="w-16 h-16 rounded-full border-4 border-white/20 bg-[#1d1f3b] flex items-center justify-center text-xl font-black">{bondParts.right || "?"}</div>
             </div>
           </div>
           <div className="flex gap-4 mb-8">
             {[currentStation.whole, currentStation.p1, currentStation.p2].map((n, i) => (
                <button key={i} onClick={() => {
                  if(!bondParts.top) setBondParts({...bondParts, top: n});
                  else if(!bondParts.left) setBondParts({...bondParts, left: n});
                  else if(!bondParts.right) setBondParts({...bondParts, right: n});
                }} className="bg-purple-600 px-6 py-3 rounded-xl font-black text-xl">{n}</button>
             ))}
           </div>
           <div className="flex gap-4">
             <button onClick={() => setBondParts({top:null,left:null,right:null})} className="px-6 py-3 bg-white/10 rounded-full font-bold">Reset</button>
             <button onClick={() => {
               if(bondParts.top === currentStation.whole && ((bondParts.left === currentStation.p1 && bondParts.right === currentStation.p2) || (bondParts.left === currentStation.p2 && bondParts.right === currentStation.p1))) {
                 handleCorrect(advanceRound);
               } else handleIncorrect(0);
             }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-8 py-3 rounded-full text-xl">Check</button>
           </div>
        </motion.div>
      )
    }
  };

  const renderTrain = () => {
    if (round === 1) {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
          <h3 className="text-2xl font-black mb-6">Split {currentStation.whole} Train Cars into {currentStation.p1} & {currentStation.p2}</h3>
          <div className="flex gap-1 overflow-x-auto w-full max-w-3xl pb-4 mb-8 justify-center">
            {Array.from({length: currentStation.whole}).map((_, i) => (
               <div key={i} onClick={() => setTrainSplitAt(i)} className={\`w-12 h-16 rounded cursor-pointer border-2 transition-all \${i <= trainSplitAt ? 'bg-[#06d6a0] border-[#06d6a0]' : 'bg-[#ef476f] border-[#ef476f]'} \${i === trainSplitAt + 1 ? 'ml-8 relative after:content-["✂️"] after:absolute after:-left-6 after:-top-2' : ''}\`}></div>
            ))}
          </div>
          <button onClick={() => {
            const partA = trainSplitAt + 1;
            const partB = currentStation.whole - partA;
            if((partA === currentStation.p1 && partB === currentStation.p2) || (partA === currentStation.p2 && partB === currentStation.p1)) handleCorrect(advanceRound);
            else handleIncorrect(0);
          }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-8 py-3 rounded-full text-xl">Split Train</button>
        </motion.div>
      )
    } else {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
          <h3 className="text-2xl font-black mb-6">Select the Matching Subtraction</h3>
          <div className="flex flex-col gap-4 w-full max-w-lg">
            {eqDeck.slice(0,3).map((c, i) => (
               <button key={i} onClick={() => {
                  const correctT = [\`\${currentStation.whole} − \${currentStation.p1} = \${currentStation.p2}\`, \`\${currentStation.whole} − \${currentStation.p2} = \${currentStation.p1}\`];
                  if(correctT.includes(c.eq)) handleCorrect(advanceRound);
                  else handleIncorrect(i);
               }} className="bg-[#1d1f3b] border border-white/10 hover:border-[#ffb703] p-4 rounded-xl font-black text-xl">{c.eq}</button>
            ))}
          </div>
        </motion.div>
      )
    }
  };

  const renderCookie = () => {
    if (round === 1) {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
          <h3 className="text-2xl font-black mb-6">Take out exactly {currentStation.p1} cookies from {currentStation.whole}</h3>
          <div className="relative w-64 h-64 bg-amber-900/20 border-4 border-amber-700/50 rounded-b-3xl rounded-t-xl mb-8 flex flex-wrap content-end justify-center p-4 gap-2 overflow-hidden cursor-pointer" onClick={() => cookiesOut < currentStation.whole && setCookiesOut(c=>c+1)}>
            <div className="absolute top-0 w-full h-8 bg-amber-800/80 -mx-4 rounded-t-xl"></div>
            {Array.from({length: currentStation.whole - cookiesOut}).map((_, i) => (
               <div key={i} className="w-10 h-10 bg-amber-600 rounded-full shadow-inner border-2 border-amber-800"></div>
            ))}
          </div>
          <div className="text-xl font-black mb-6 text-amber-500">Cookies Out: {cookiesOut}</div>
          <div className="flex gap-4">
             <button onClick={() => setCookiesOut(0)} className="px-6 py-3 bg-white/10 rounded-full font-bold">Put Back</button>
             <button onClick={() => {
                if(cookiesOut === currentStation.p1 || cookiesOut === currentStation.p2) handleCorrect(advanceRound);
                else handleIncorrect(0);
             }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-8 py-3 rounded-full text-xl">Check</button>
          </div>
        </motion.div>
      )
    } else {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
          <h3 className="text-2xl font-black mb-6">Complete the Addition Fact</h3>
          <p className="text-white/60 mb-6 font-bold">If {currentStation.whole} − {currentStation.p1} = {currentStation.p2}, then...</p>
          <div className="flex gap-4 items-center text-3xl font-black mb-8 bg-[#1d1f3b] p-6 rounded-2xl border border-white/10">
            <span>{currentStation.p1}</span>
            <span>+</span>
            <div className="w-16 h-16 bg-white/5 border-2 border-dashed flex justify-center items-center rounded-xl">{cookieEqPart || "?"}</div>
            <span>=</span>
            <span>{currentStation.whole}</span>
          </div>
          <div className="flex gap-4 mb-8">
            {[currentStation.p1, currentStation.p2, currentStation.whole].map((n, i) => (
              <button key={i} onClick={() => setCookieEqPart(n)} className="w-16 h-16 bg-purple-600 font-black text-2xl rounded-xl hover:scale-105">{n}</button>
            ))}
          </div>
          <button onClick={() => {
             if(cookieEqPart === currentStation.p2) handleCorrect(advanceRound);
             else handleIncorrect(0);
          }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-8 py-3 rounded-full text-xl">Check</button>
        </motion.div>
      )
    }
  };

  const renderBalloon = () => {
    if (round === 1) {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
          <h3 className="text-2xl font-black mb-6">Pop exactly {currentStation.p2} of the {currentStation.whole} balloons!</h3>
          <div className="flex flex-wrap gap-4 justify-center max-w-2xl mb-8">
            {Array.from({length: currentStation.whole}).map((_, i) => {
               const popped = poppedBalloons.has(i);
               return (
                 <motion.div key={i} onClick={() => {
                   if(!popped) { const n = new Set(poppedBalloons); n.add(i); setPoppedBalloons(n); }
                 }} animate={popped ? { scale: 0, opacity: 0 } : { y: [0, -5, 0] }} transition={popped ? { duration: 0.2 } : { repeat: Infinity, duration: 2+Math.random() }} className="w-12 h-16 bg-sky-500 rounded-full cursor-pointer shadow-[inset_-5px_-5px_15px_rgba(0,0,0,0.2)] origin-bottom" />
               )
            })}
          </div>
          <div className="text-xl font-black mb-6 text-sky-400">Popped: {poppedBalloons.size}</div>
          <div className="flex gap-4">
             <button onClick={() => setPoppedBalloons(new Set())} className="px-6 py-3 bg-white/10 rounded-full font-bold">Reset</button>
             <button onClick={() => {
                if(poppedBalloons.size === currentStation.p2 || poppedBalloons.size === currentStation.p1) handleCorrect(advanceRound);
                else handleIncorrect(0);
             }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-8 py-3 rounded-full text-xl">Check</button>
          </div>
        </motion.div>
      )
    } else {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center bg-[#15162a] p-8 rounded-3xl">
          <h3 className="text-2xl font-black mb-6">Select the 2 correct subtraction facts</h3>
          <div className="grid grid-cols-2 gap-4 w-full max-w-lg mb-8">
            {eqDeck.slice(0,4).map((c, i) => (
              <button key={i} onClick={() => {
                 if(balloonEquations.includes(c.eq)) setBalloonEquations(balloonEquations.filter(x=>x!==c.eq));
                 else if(balloonEquations.length < 2) setBalloonEquations([...balloonEquations, c.eq]);
              }} className={\`p-4 rounded-xl font-black border-2 \${balloonEquations.includes(c.eq) ? 'bg-sky-500/20 border-sky-400 text-sky-300' : 'bg-[#1d1f3b] border-white/10'}\`}>{c.eq}</button>
            ))}
          </div>
          <button onClick={() => {
            const correctT = [\`\${currentStation.whole} − \${currentStation.p1} = \${currentStation.p2}\`, \`\${currentStation.whole} − \${currentStation.p2} = \${currentStation.p1}\`];
            const isTargetSize = currentStation.p1 === currentStation.p2 ? 1 : 2;
            if(balloonEquations.length === isTargetSize && balloonEquations.every(e => correctT.includes(e))) handleCorrect(advanceRound);
            else handleIncorrect(0);
          }} className="bg-[#ffb703] text-[#0b0d1b] font-black px-8 py-3 rounded-full text-xl">Submit</button>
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
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-5xl w-full px-4 flex flex-col items-center">
      <div className="w-full flex justify-between items-center mb-6 bg-[#15162a] border border-[#232546] p-4 sm:p-6 rounded-2xl shadow-lg">
        <h2 className="text-2xl sm:text-3xl font-display font-black text-[#ffb703]">Station {stationIdx + 1} of 8</h2>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-white/40 tracking-widest uppercase">Round</span>
          <span className="text-[#06D6A0] font-display font-black text-2xl">{round}/2</span>
        </div>
      </div>
      
      <AnimatePresence mode="wait">
        {renderCurrentStation()}
      </AnimatePresence>
      
      <div className="flex justify-start w-full mt-10">
        <button onClick={() => { stopAudio(); onBack(); }} className="bg-white/5 border border-white/10 hover:bg-white/10 text-white font-display text-sm font-bold px-6 py-3 rounded-full flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      </div>
    </motion.div>
  );
}
`;

fs.writeFileSync(path.join('src', 'SimulatePhase.jsx'), simulateCode);
console.log("SimulatePhase.jsx created successfully!");

// Update App.jsx
let appCode = fs.readFileSync('src/App.jsx', 'utf8');

// Replace the inline SimulatePhase inside App.jsx
const simStart = appCode.indexOf('function SimulatePhase');
const simEnd = appCode.indexOf('/* -------------------------------------------------------------------------- */\n/*                                4. PLAY PHASE                               */');

if (simStart !== -1 && simEnd !== -1) {
    appCode = appCode.substring(0, simStart) + appCode.substring(simEnd);
}

// Remove SIM_STATIONS array from App.jsx if present
const simArrStart = appCode.indexOf('const SIM_STATIONS = [');
if (simArrStart !== -1) {
    const simArrEnd = appCode.indexOf('];', simArrStart) + 2;
    appCode = appCode.substring(0, simArrStart) + appCode.substring(simArrEnd);
}

// Add import SimulatePhase to the top
appCode = appCode.replace("import { motion, AnimatePresence } from 'framer-motion';", "import { motion, AnimatePresence } from 'framer-motion';\nimport SimulatePhase from './SimulatePhase';");

// Update WelcomeScreen logic
const welcomeStart = appCode.indexOf('function WelcomeScreen({ onStart }) {');
const welcomeEnd = appCode.indexOf('/* -------------------------------------------------------------------------- */\n/*                                1. WONDER PHASE                             */');

const newWelcome = \`function WelcomeScreen({ onStart }) {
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
\n\n`;

appCode = appCode.substring(0, welcomeStart) + newWelcome + appCode.substring(welcomeEnd);

// Pass playAudio and stopAudio to SimulatePhase
appCode = appCode.replace(
  '{phase === "simulate" && <SimulatePhase onNext={handleNext} onBack={() => setPhase("story")} />}',
  '{phase === "simulate" && <SimulatePhase onNext={handleNext} onBack={() => setPhase("story")} playAudio={playAudio} stopAudio={stopAudio} />}'
);

fs.writeFileSync('src/App.jsx', appCode);
console.log("App.jsx updated successfully!");
