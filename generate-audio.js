import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const audioDir = path.join(__dirname, 'public', 'audio');

// Ensure public/audio directory exists
if (!fs.existsSync(audioDir)) {
  fs.mkdirSync(audioDir, { recursive: true });
  console.log(`Created directory: ${audioDir}`);
}

const assets = [
  { file: "welcome", text: "Fact Families Subtraction. Recognize and complete fact families for subtraction. Join Mio the Owl and Benny the Bear to learn how addition and subtraction equations form a happy math family!" },
  { file: "wonder", text: "How do subtraction and addition equations make a family? Fact families show how addition and subtraction are connected like best friends!" },
  { file: "wonder_reveal", text: "We have a family of three, five, and eight. If we have eight biscuits and give five to Lily, how many are left?" },
  { file: "wonder_revealed", text: "Awesome! Eight minus five equals three. Now let's explore Benny the Bear's cookie story!" },
  { file: "story1", text: "Benny the Bear has eight yummy cookies in his basket. He wants to share them with his friend Lily the Rabbit, so he gives five cookies to her. Benny wonders... How many cookies do I have left in the basket?" },
  { file: "story2", text: "To find out, we take away the five cookies he gave to Lily. Taking away is called subtraction. When we subtract, the number gets smaller! Eight take away five leaves three!" },
  { file: "story3", text: "Benny drew a special picture called a number bond. He put the whole eight at the top. Then he made two branches for the parts: five for Lily, and three for him. The whole minus a part equals the other part, he said." },
  { file: "story4", text: "Benny was so excited! He learned he could use number bonds to solve subtraction word problems easily. Can we practice more? he asked." },
  { file: "simulate", text: "Welcome to the sandbox! Change the sliders or click on the beads to see how the addition and subtraction sentences change! Or choose the balance scales tab to find family equations." },
  { file: "reflect", text: "Lesson Completed! Fact Families Subtraction Master Badge Unlocked! Save your thoughts in the reflection journal." },
  { file: "correct", text: "Great job! That's correct!" },
  { file: "wrong", text: "Oops! Not quite right. Let's try again!" },
  { file: "q1", text: "Which subtraction sentence belongs to the fact family of three, five, and eight?" },
  { file: "q2", text: "Complete the sentence: fifteen minus nine equals what number?" },
  { file: "q3", text: "If ten minus three equals seven, what is the other subtraction sentence in this family?" },
  { file: "q4", text: "Which equation does not belong to the fact family of four, eight, and twelve?" },
  { file: "q5", text: "Benny has fourteen biscuits. He gives six biscuits to Lily. How many biscuits does Benny have left?" },
  { file: "q6", text: "In the fact family of four, eleven, and fifteen, what is the whole number?" },
  { file: "q7", text: "Which subtraction sentence belongs to the fact family of six, seven, and thirteen?" },
  { file: "q8", text: "Solve the missing part: sixteen minus what number equals nine?" },
  { file: "q9", text: "Which of these does not belong to the same family as eighteen minus ten equals eight?" },
  { file: "q10", text: "Mia had seventeen stickers. She used eight of them. How many stickers does she have now?" },
  { file: "q11", text: "Complete the number bond subtraction: twenty minus twelve equals what?" },
  { file: "q12", text: "Which subtraction sentence belongs to the fact family of nine, eight, and seventeen?" }
];

async function generateAll() {
  const tts = new MsEdgeTTS();
  await tts.setMetadata("en-IN-NeerjaNeural", OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
  
  console.log("Starting speech generation for 26 files with en-IN-NeerjaNeural voice...\n");
  
  for (let i = 0; i < assets.length; i++) {
    const asset = assets[i];
    const filePath = path.join(audioDir, `${asset.file}.mp3`);
    console.log(`[${i + 1}/${assets.length}] Synthesizing "${asset.file}.mp3" -> "${asset.text}"`);
    
    try {
      const { audioStream } = tts.toStream(asset.text);
      const writer = fs.createWriteStream(filePath);
      audioStream.pipe(writer);
      
      await new Promise((resolve, reject) => {
        writer.on('finish', resolve);
        writer.on('error', (err) => {
          writer.close();
          reject(err);
        });
        audioStream.on('error', (err) => {
          writer.close();
          reject(err);
        });
      });
      
      console.log(`Success! Saved to ${filePath}`);
    } catch (err) {
      console.error(`Error generating ${asset.file}:`, err);
      // Wait and try once more if it fails
      try {
        console.log(`Retrying ${asset.file}...`);
        const { audioStream } = tts.toStream(asset.text);
        const writer = fs.createWriteStream(filePath);
        audioStream.pipe(writer);
        
        await new Promise((resolve, reject) => {
          writer.on('finish', resolve);
          writer.on('error', (err) => {
            writer.close();
            reject(err);
          });
          audioStream.on('error', (err) => {
            writer.close();
            reject(err);
          });
        });
        console.log(`Success on retry! Saved to ${filePath}`);
      } catch (retryErr) {
        console.error(`Failed to generate ${asset.file} twice:`, retryErr);
      }
    }
    
    // Slight delay to be gentle on MS servers
    await new Promise(resolve => setTimeout(resolve, 800));
  }
  
  // Clean disconnect
  tts.close();
  console.log("\nAll speech files have been generated successfully!");
}

generateAll();
