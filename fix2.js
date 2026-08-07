import fs from 'fs';
const file_path = 'src/App.jsx';
let content = fs.readFileSync(file_path, 'utf8');
content = content.replace(/\r\n/g, '\n');

const start_marker = '    } else {\n      playAudio("wrong");\n      <AnimatePresence mode="wait">';
const end_marker = '    </motion.div>\n  );\n}\n\n/* -------------------------------------------------------------------------- */\n/*                                4. PLAY PHASE                               */';

const start_idx = content.indexOf(start_marker);
const end_idx = content.indexOf(end_marker);

if (start_idx === -1 || end_idx === -1) {
    console.log('Markers not found', start_idx, end_idx);
    process.exit(1);
}

const new_code = `    } else {
      playAudio("wrong");
      setShakeOpt(idx);
      setTimeout(() => setShakeOpt(null), 500);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-4xl w-full px-4 flex flex-col items-center">
      <div className="w-full flex justify-between items-center mb-6 bg-[#15162a] border border-[#232546] p-4 sm:p-6 rounded-2xl shadow-lg">
        <h2 className="text-2xl sm:text-3xl font-display font-black text-[#ffb703]">Station {stationIdx + 1} of 8</h2>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-white/40 tracking-widest uppercase">Round</span>
          <span className="text-[#06D6A0] font-display font-black text-2xl">{round}/2</span>
        </div>
      </div>
      
      <div className="bg-[#15162a] border border-[#232546] rounded-3xl p-8 sm:p-12 w-full shadow-2xl flex flex-col items-center justify-center min-h-[400px]">
        <h3 className="text-xl sm:text-3xl font-display font-black text-white mb-10 text-center leading-relaxed">
          {round === 1 ? \`Identify the whole number for the family: \${currentStation.p1}, \${currentStation.p2}, and \${currentStation.whole}\` : \`Which subtraction equation belongs to this family?\`}
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 w-full max-w-2xl">
          {(round === 1 ? currentStation.r1Opts : currentStation.r2Opts).map((opt, i) => (
            <motion.button
              key={i}
              onClick={() => handleAnswer(opt, i)}
              animate={shakeOpt === i ? { x: [-10, 10, -10, 10, 0], backgroundColor: "rgba(239, 68, 68, 0.2)", borderColor: "rgba(239, 68, 68, 0.5)" } : {}}
              transition={{ duration: 0.4 }}
              className="bg-[#1d1f3b] border-2 border-white/10 hover:border-[#ffb703] text-white hover:text-[#ffb703] font-display font-black text-2xl sm:text-3xl py-6 sm:py-8 rounded-2xl transition-all shadow-md transform hover:-translate-y-1"
            >
              {opt}
            </motion.button>
          ))}
        </div>
      </div>
      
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
`;

content = content.substring(0, start_idx) + new_code + content.substring(end_idx);
fs.writeFileSync(file_path, content, 'utf8');
console.log('Done');
