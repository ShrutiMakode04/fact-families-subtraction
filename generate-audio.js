import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const audioDir = path.join(__dirname, 'public', 'audio');

// Ensure public/audio directory exists
if (!fs.existsSync(audioDir)) {
  fs.mkdirSync(audioDir, { recursive: true });
  console.log(`Created directory: ${audioDir}`);
}

const API_KEY = 'sk_0af55b573c54fe31387443150c45624fed865ccc914cd486';
const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2'; // Alice (reference voice)

const getVoiceSettings = (style) => {
  switch (style) {
    case "celebration":
      return { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true };
    case "encouragement":
      return { stability: 0.16, similarity_boost: 0.5, style: 0.65, use_speaker_boost: true };
    case "question":
      return { stability: 0.2, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true };
    case "emphasis":
      return { stability: 0.16, similarity_boost: 0.5, style: 0.6, use_speaker_boost: true };
    case "thinking":
      return { stability: 0.24, similarity_boost: 0.6, style: 0.35, use_speaker_boost: true };
    default:
      return { stability: 0.2, similarity_boost: 0.55, style: 0.5, use_speaker_boost: true };
  }
};

const assets = [
  { file: "correct", text: "Very good!", style: "celebration" }
];

async function generateAll() {
  console.log("Starting speech generation for 24 files with ElevenLabs Alice voice (Eleven v3 Settings)...\n");
  
  for (let i = 0; i < assets.length; i++) {
    const asset = assets[i];
    const filePath = path.join(audioDir, `${asset.file}.mp3`);
    const settings = getVoiceSettings(asset.style);
    console.log(`[${i + 1}/${assets.length}] Synthesizing "${asset.file}.mp3" (style: ${asset.style}) -> "${asset.text}"`);
    
    try {
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
        method: 'POST',
        headers: {
          'xi-api-key': API_KEY,
          'Content-Type': 'application/json',
          'Accept': 'audio/mpeg'
        },
        body: JSON.stringify({
          text: asset.text,
          model_id: "eleven_v3",
          voice_settings: settings
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}: ${await response.text()}`);
      }
      
      const arrayBuffer = await response.arrayBuffer();
      fs.writeFileSync(filePath, Buffer.from(arrayBuffer));
      console.log(`Success! Saved to ${filePath}`);
    } catch (err) {
      console.error(`Error generating ${asset.file}:`, err.message);
      // Wait and try once more if it fails
      try {
        console.log(`Retrying ${asset.file}...`);
        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
          method: 'POST',
          headers: {
            'xi-api-key': API_KEY,
            'Content-Type': 'application/json',
            'Accept': 'audio/mpeg'
          },
          body: JSON.stringify({
            text: asset.text,
            model_id: "eleven_v3",
            voice_settings: settings
          })
        });
        
        if (!response.ok) throw new Error(`HTTP error ${response.status}`);
        const arrayBuffer = await response.arrayBuffer();
        fs.writeFileSync(filePath, Buffer.from(arrayBuffer));
        console.log(`Success on retry! Saved to ${filePath}`);
      } catch (retryErr) {
        console.error(`Failed to generate ${asset.file} twice:`, retryErr.message);
      }
    }
    
    // 500ms delay between API calls
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  console.log("\nAll 24 ElevenLabs Alice speech files have been generated successfully!");
}

generateAll();
