/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from "motion/react";
import { 
  Facebook, 
  Send, 
  Youtube, 
  Instagram, 
  ExternalLink, 
  Mail, 
  MapPin, 
  Phone,
  Layout,
  Code,
  Smartphone,
  Globe,
  Volume2,
  Loader2,
  Sparkles,
  MessageSquare,
  Image as ImageIcon,
  ChevronRight,
  RefreshCw,
  Share2,
  Check,
  Mic,
  Music,
  Settings2,
  PlayCircle,
  Download,
  History,
  Trash2,
  Languages,
  Upload,
  FileSearch,
  Clock,
  FileText,
  Copy,
  Zap
} from "lucide-react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import React, { useState } from "react";
import { PostCard } from "./components/PostCard";
import { StoryCircle } from "./components/StoryCircle";
import { VideoToSrtTool } from "./components/VideoToSrtTool";
import { ToolGrid } from "./components/ToolGrid";
import { SpeedTest } from "./components/SpeedTest";
import { WebBuilder } from "./components/WebBuilder";
import { LuckySpin } from "./components/LuckySpin";
import { QRScan } from "./components/QRScan";
import { TextScanPro } from "./components/TextScanPro";
import { PdfFastConvert } from "./components/PdfFastConvert";
import { NumberAnalyzer } from "./components/NumberAnalyzer";

// @ts-ignore
const API_KEY = (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) || import.meta.env?.VITE_GEMINI_API_KEY || "";
const ai = new GoogleGenerativeAI(API_KEY);

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  
  // AI Character Studio State
  const [aiPrompt, setAiPrompt] = useState("");
  const [isGeneratingImg, setIsGeneratingImg] = useState(false);
  const [generatedImg, setGeneratedImg] = useState<string | null>(null);
  const [speakText, setSpeakText] = useState("");
  const [isSpeakingCustom, setIsSpeakingCustom] = useState(false);
  
  const [isGeneratingCaptions, setIsGeneratingCaptions] = useState(false);
  const [socialCaptions, setSocialCaptions] = useState<{platform: string, text: string}[] | null>(null);

  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'factory' | 'voice' | 'chat' | 'dashboard' | 'profile' | 'translator' | 'video-to-srt' | 'speed-test' | 'web-builder' | 'lucky-spin' | 'qr-scan' | 'text-scan' | 'pdf-convert' | 'face-magic' | 'audio-cut' | 'image-crop' | 'number-analyzer'>('home');
  const [searchQuery, setSearchQuery] = useState("");

  // Translation State
  const [uploadedVideo, setUploadedVideo] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedText, setTranslatedText] = useState("");
  const [translationStep, setTranslationStep] = useState("");

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 25 * 1024 * 1024) {
        alert("វីដេអូធំពេក! សូមប្រើវីដេអូដែលមានទំហំតូចជាង 25MB ។ (Video too large! Please use a file smaller than 25MB)");
        return;
      }
      setUploadedVideo(file);
      setVideoPreviewUrl(URL.createObjectURL(file));
      setTranslatedText("");
    }
  };

  const translateVideo = async () => {
    if (!uploadedVideo) return;
    setIsTranslating(true);
    setTranslationStep("📦 កំពុងរៀបចំឯកសារ (Preparing file)...");

    try {
      // Step 1: Convert File to Base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1];
          resolve(base64);
        };
        reader.onerror = reject;
      });
      reader.readAsDataURL(uploadedVideo);
      const videoBase64 = await base64Promise;

      setTranslationStep("🤖 AI កំពុងស្តាប់សំឡេងចិន (AI is listening to Chinese)...");

      const result = await ai.getGenerativeModel({ model: "gemini-2.0-flash" }).generateContent({
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType: uploadedVideo.type,
                  data: videoBase64,
                },
              },
              { text: "Act as a professional translator. Listen to the Chinese audio in this video. 1. Transcribe the Chinese text. 2. Translate it into natural, high-quality Khmer. 3. Output ONLY the Khmer translation. If there are timestamps, include them like [0:05] Khmer Text." },
            ],
          },
        ],
      });

      setTranslationStep("✅ រួចរាល់ (Finished)!");
      const response = await result.response;
      const finalKhmText = response.text() || "មិនអាចបកប្រែបានទេ។";
      setTranslatedText(finalKhmText);
      generateSrtFromScript(finalKhmText);
    } catch (error) {
      console.error("Translation error:", error);
      setTranslatedText("កំហុស៖ មិនអាចបកប្រែបានទេ (ប្រហែលជាវីដេអូមានបញ្ហា ឬការភ្ជាប់អ៊ីនធឺណិតមិនល្អ)។");
    } finally {
      setIsTranslating(false);
      setTimeout(() => setTranslationStep(""), 2000);
    }
  };

  // One-Click Mode State
  const [contentIdea, setContentIdea] = useState("");
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [factoryStep, setFactoryStep] = useState(""); // Describe current step: "Anayzing Script", "Synthesizing Voice", "Rendering Video"

  const generateSrtFromScript = (script: string) => {
    const sentences = script.split(/[៘.!?;]/).filter(s => s.trim().length > 0);
    let srtContent = "";
    let currentTime = 0;
    const durationPerSentence = 4; // Estimate 4 seconds per sentence

    sentences.forEach((sentence, index) => {
      const startTime = formatSrtTime(currentTime);
      const endTime = formatSrtTime(currentTime + durationPerSentence);
      srtContent += `${index + 1}\n${startTime} --> ${endTime}\n${sentence.trim()}\n\n`;
      currentTime += durationPerSentence;
    });

    setGeneratedSrt(srtContent);
  };

  const formatSrtTime = (seconds: number) => {
    const date = new Date(0);
    date.setSeconds(seconds);
    const timeStr = date.toISOString().substr(11, 8);
    const ms = (seconds % 1).toFixed(3).substring(2);
    return `${timeStr},${ms}`;
  };

  const downloadSrt = () => {
    if (!generatedSrt) return;
    const blob = new Blob([generatedSrt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subtitles-${Date.now()}.srt`;
    a.click();
  };

  const generateOneClickContent = async () => {
    if (!contentIdea.trim() || isGeneratingAll) return;
    setIsGeneratingAll(true);
    setAiVideoUrl(null);
    setGeneratedAudioUrl(null);
    
    try {
      // Step 1: Script & Hook Writing
      setFactoryStep("🧠 កំពុងសរសេរ Script...");
      const scriptResult = await ai.getGenerativeModel({ model: "gemini-2.0-flash" }).generateContent({
        contents: [{ role: "user", parts: [{ text: `Create a viral short video script for TikTok/FB about: "${contentIdea}". Use a strong hook in the first 3 seconds. The script must be in Khmer. Output JSON: {"script": "full text to be spoken", "hook": "short catchy hook", "imagePrompt": "visual description for AI image generation"}` }] }],
      });
      const scriptResponse = await scriptResult.response;
      const scriptData = JSON.parse(scriptResponse.text().replace(/```json|```/g, "").trim() || "{}");
      setVoiceText(scriptData.script || contentIdea);
      setAiPrompt(scriptData.imagePrompt || contentIdea);
      generateSrtFromScript(scriptData.script || contentIdea);

      // Step 2 & 3: Parallel Image Generation & Voice Synthesis
      setFactoryStep("🎨🎙️ កំពុងបង្កើតរូបភាព និងសំឡេង...");
      
      const [imgResult, ttsResponse] = await Promise.all([
        ai.getGenerativeModel({ model: "gemini-2.0-flash" }).generateContent({
          contents: [{ role: "user", parts: [{ text: scriptData.imagePrompt || contentIdea }] }],
        }),
        ai.getGenerativeModel({ model: "gemini-2.0-flash-lite" }).generateContent({
          contents: [{ role: "user", parts: [{ text: scriptData.script }] }],
          generationConfig: {
            // @ts-ignore
            responseModalities: ["AUDIO"],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } }
          },
        })
      ]);

      // Process Image
      const imgResp = await imgResult.response;
      const imgBase64 = imgResp.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      const imgUrl = `data:image/png;base64,${imgBase64}`;
      setSourceImageForVideo(imgUrl);
      setGeneratedImg(imgUrl);

      // Process Voice
      const ttsResp = await ttsResponse.response;
      const base64Audio = ttsResp.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const audioData = atob(base64Audio);
        const view = new Uint8Array(audioData.length);
        for (let i = 0; i < audioData.length; i++) view[i] = audioData.charCodeAt(i);
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const floatData = new Float32Array(view.length / 2);
        const dataView = new DataView(view.buffer);
        for (let i = 0; i < floatData.length; i++) floatData[i] = dataView.getInt16(i * 2, true) / 32768;
        const buffer = audioContext.createBuffer(1, floatData.length, 24000);
        buffer.getChannelData(0).set(floatData);
        const wavBlob = bufferToWav(buffer);
        setGeneratedAudioUrl(URL.createObjectURL(wavBlob));
      }

      // Step 4: Video Rendering with Subtitles
      setFactoryStep("🎬 កំពុងផលិតវីដេអូ Viral...");
      await startAIVideoGeneration(); // This now uses current sourceImageForVideo and renders

      setFactoryStep("✅ រួចរាល់!");
    } catch (error) {
      console.error("One-Click Error:", error);
      alert("មានបញ្ហាក្នុងការផលិត។ សូមព្យាយាមម្តងទៀត។");
    } finally {
      setIsGeneratingAll(false);
      setFactoryStep("");
    }
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const bioText = "សួស្ដី! ខ្ញុំបាទ សៀង ភារុណ។ ខ្ញុំគឺជាអ្នកស្រឡាញ់នូវបច្ចេកវិទ្យា និងការរចនា។ ខ្ញុំមានបទពិសោធន៍ក្នុងការកសាងដំណោះស្រាយឌីជីថលសម្រាប់អាជីវកម្ម និងបុគ្គលម្នាក់ៗ។";

  const handleGenerateCaptions = async () => {
    if (!speakText.trim() || isGeneratingCaptions) return;
    setIsGeneratingCaptions(true);
    try {
      const result = await ai.getGenerativeModel({ model: "gemini-2.0-flash" }).generateContent({
        contents: [{ role: "user", parts: [{ text: `Based on this text: "${speakText}", generate 3 engaging social media captions in Khmer: one for TikTok (viral style with emojis), one for Facebook (engaging style), and one for YouTube (interesting title style). Return in format: PLATFORM: TEXT` }] }],
      });
      
      const response = await result.response;
      const text = response.text() || "";
      const platforms = text.split('\n').filter(line => line.includes(':')).map(line => {
        const [platform, ...rest] = line.split(':');
        return { platform: platform.trim(), text: rest.join(':').trim() };
      });
      setSocialCaptions(platforms);
    } catch (error) {
      console.error("Caption Gen Error:", error);
    } finally {
      setIsGeneratingCaptions(false);
    }
  };

  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);

  // AI Image-to-Video State
  const [videoPrompt, setVideoPrompt] = useState("");
  const [sourceImageForVideo, setSourceImageForVideo] = useState<string | null>(null);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [aiVideoUrl, setAiVideoUrl] = useState<string | null>(null);
  const [videoHistory, setVideoHistory] = useState<{url: string, thumb: string, prompt: string, id: string}[]>([]);
  const [dailyLimit, setDailyLimit] = useState(3);
  const [usageCount, setUsageCount] = useState(0);

  // AI Voice Studio State
  const [voiceText, setVoiceText] = useState("");
  const [selectedVoice, setSelectedVoice] = useState<'Kore' | 'Charon' | 'Puck' | 'Aoede'>('Kore');
  const [selectedStyle, setSelectedStyle] = useState('friendly');
  const [voiceSpeed, setVoiceSpeed] = useState(1.0);
  const [voicePitch, setVoicePitch] = useState(1.0);
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);
  const [generatedAudioUrl, setGeneratedAudioUrl] = useState<string | null>(null);
  const [generatedSrt, setGeneratedSrt] = useState<string | null>(null);
  const [voiceHistory, setVoiceHistory] = useState<{id: string, text: string, url: string, date: string, style: string}[]>([]);

  const startAIVideoGeneration = async () => {
    if (!sourceImageForVideo || isGeneratingVideo) return;
    if (usageCount >= dailyLimit) {
      alert("អ្នកបាប្រើប្រាស់គ្រប់ចំនួនកំណត់សម្រាប់ថ្ងៃនេះហើយ (៣ វីដេអូ/ថ្ងៃ)។");
      return;
    }
    
    setIsGeneratingVideo(true);
    setGenerationProgress(5); // Show starting
    setAiVideoUrl(null);

    let motionConfig = {
      zoomStart: 1.0,
      zoomEnd: 1.15,
      panX: 0,
      panY: 0,
      rotation: 0,
      effect: "cinematic"
    };

    // Step 1: AI Analysis Phase
    try {
      const analysisResult = await ai.getGenerativeModel({ model: "gemini-2.0-flash" }).generateContent({
        contents: [{ 
          role: "user",
          parts: [
            { text: `Analyze this image and prompt: "${videoPrompt}". Suggest cinematic motion parameters. Return ONLY JSON: {"zoomStart": float, "zoomEnd": float, "panX": float, "panY": float, "rotation": float, "effect": "cinematic"|"dynamic"|"mystic"}` },
            { inlineData: { mimeType: "image/png", data: sourceImageForVideo.split(',')[1] } }
          ] 
        }],
      });
      
      const analysisResponse = await analysisResult.response;
      const jsonText = analysisResponse.text().replace(/```json|```/g, "").trim();
      if (jsonText) {
        motionConfig = { ...motionConfig, ...JSON.parse(jsonText) };
      }
    } catch (e) {
      console.warn("AI Analysis failed, using defaults", e);
    }

    setGenerationProgress(20);

    // Step 2: Render Phase
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 1280;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9' });
    const chunks: Blob[] = [];

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      setAiVideoUrl(url);
      setVideoHistory(prev => [{
        url,
        thumb: sourceImageForVideo,
        prompt: videoPrompt,
        id: Date.now().toString()
      }, ...prev]);
      setUsageCount(prev => prev + 1);
      setIsGeneratingVideo(false);
      setGenerationProgress(100);
    };

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = sourceImageForVideo;

    await new Promise((resolve) => {
      img.onload = resolve;
    });

    recorder.start();
    
    const duration = 4000; // 4 seconds
    const startTime = Date.now();
    
    const animate = () => {
      const now = Date.now();
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      setGenerationProgress(20 + Math.floor(progress * 80));

      if (progress >= 1) {
        if (recorder.state === 'recording') recorder.stop();
        return;
      }

      ctx.fillStyle = isDarkMode ? '#111' : '#f8fafc';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // AI-Driven Motion
      const currentZoom = motionConfig.zoomStart + (motionConfig.zoomEnd - motionConfig.zoomStart) * progress;
      const currentPanX = motionConfig.panX * progress * 50;
      const currentPanY = motionConfig.panY * progress * 50;
      const currentRot = motionConfig.rotation * progress * 0.05;
      
      const drawWidth = canvas.width * currentZoom;
      const drawHeight = (img.height / img.width) * drawWidth;
      const offsetX = (canvas.width - drawWidth) / 2 + currentPanX;
      const offsetY = (canvas.height - drawHeight) / 2 + currentPanY;

      ctx.save();
      ctx.translate(canvas.width/2, canvas.height/2);
      ctx.rotate(currentRot);
      ctx.translate(-canvas.width/2, -canvas.height/2);
      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
      
      // Mystic Glow Layer
      if (motionConfig.effect === 'mystic') {
        ctx.globalCompositeOperation = 'screen';
        const grad = ctx.createRadialGradient(canvas.width/2, canvas.height/2, 0, canvas.width/2, canvas.height/2, canvas.height);
        grad.addColorStop(0, `rgba(168, 85, 247, ${0.1 * (1-progress)})`);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fillRect(0,0, canvas.width, canvas.height);
      }

      // Watermark
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('KHMER HUB AI', canvas.width - 40, canvas.height - 40);
      
      // Record indicator
      ctx.fillStyle = 'red';
      ctx.beginPath();
      ctx.arc(40, 40, 8, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.restore();

      requestAnimationFrame(animate);
    };

    animate();
  };

  const handleImageUploadForVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSourceImageForVideo(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Video Gallery State
  const [userVideos, setUserVideos] = useState<string[]>([]);
  const [isCapturingVideo, setIsCapturingVideo] = useState(false);

  const startVideoExport = async () => {
    if (!generatedImg || isRecording) return;
    
    setIsRecording(true);
    setRecordedChunks([]);
    
    // Create a canvas to record the "Video"
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stream = canvas.captureStream(30);
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const dest = audioContext.createMediaStreamDestination();
    
    // Add audio track to stream
    const combinedStream = new MediaStream([
      ...stream.getVideoTracks(),
      ...dest.stream.getAudioTracks()
    ]);

    const recorder = new MediaRecorder(combinedStream, { mimeType: 'video/webm' });
    
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) setRecordedChunks(prev => [...prev, e.data]);
    };

    recorder.onstop = () => {
      const blob = new Blob(recordedChunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ai-flow-video-${Date.now()}.webm`;
      a.click();
      setIsRecording(false);
    };

    setMediaRecorder(recorder);
    recorder.start();

    // Redraw loop for the canvas
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = generatedImg;
    
    const startTime = Date.now();
    const draw = () => {
      if (recorder.state === 'inactive') return;
      
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      if (isSpeakingCustom) {
        // Simple mouth animation on canvas
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        const mouthWidth = 40 + Math.random() * 20;
        const mouthHeight = 10 + Math.random() * 30;
        ctx.beginPath();
        ctx.ellipse(canvas.width/2, canvas.height * 0.72, mouthWidth/2, mouthHeight/2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      
      requestAnimationFrame(draw);
    };

    img.onload = () => {
      draw();
      handleSpeak(speakText, true);
    };

    // Auto stop after 10 seconds or when speaking ends
    setTimeout(() => {
      if (recorder.state === 'recording') recorder.stop();
    }, 10000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setUserVideos(prev => [url, ...prev]);
    }
  };

  const downloadImage = () => {
    if (!generatedImg) return;
    const link = document.createElement('a');
    link.href = generatedImg;
    link.download = `ai-character-${Date.now()}.png`;
    link.click();
  };

  const handleShare = async () => {
    if (!generatedImg) return;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'AI Character by Sieng Phearun',
          text: `Check out this AI Character I created! ${speakText}`,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        alert("Link copied to clipboard!");
      }
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const bufferToWav = (buffer: AudioBuffer) => {
    const numOfChan = buffer.numberOfChannels;
    const length = buffer.length * numOfChan * 2 + 44;
    const outBuffer = new ArrayBuffer(length);
    const view = new DataView(outBuffer);
    const channels = [];
    let i, sample, offset = 0, pos = 0;

    // write WAVE header
    setUint32(0x46464952);                         // "RIFF"
    setUint32(length - 8);                         // file length - 8
    setUint32(0x45564157);                         // "WAVE"
    setUint32(0x20746d66);                         // "fmt " chunk
    setUint32(16);                                 // length = 16
    setUint16(1);                                  // PCM (uncompressed)
    setUint16(numOfChan);
    setUint32(buffer.sampleRate);
    setUint32(buffer.sampleRate * 2 * numOfChan);  // avg. bytes/sec
    setUint16(numOfChan * 2);                      // block-align
    setUint16(16);                                 // 16-bit (hardcoded in this helper)
    setUint32(0x61746164);                         // "data" - chunk
    setUint32(length - pos - 4);                   // chunk length

    for (i = 0; i < numOfChan; i++) channels.push(buffer.getChannelData(i));

    while (pos < length) {
      for (i = 0; i < numOfChan; i++) {             // interleave channels
        sample = Math.max(-1, Math.min(1, channels[i][offset])); // clamp
        sample = (sample < 0 ? sample * 0x8000 : sample * 0x7FFF) | 0; // scale to 16nd-bit signed int
        view.setInt16(pos, sample, true);          // write 16-bit sample
        pos += 2;
      }
      offset++;
    }

    return new Blob([outBuffer], { type: "audio/wav" });

    function setUint16(data: number) {
      view.setUint16(pos, data, true);
      pos += 2;
    }
    function setUint32(data: number) {
      view.setUint32(pos, data, true);
      pos += 4;
    }
  };

  const generateAIVoice = async () => {
    if (!voiceText.trim() || isGeneratingVoice) return;
    setIsGeneratingVoice(true);
    setGeneratedAudioUrl(null);

    const stylePrompt = {
      friendly: "Act as a friendly, warm assistant. Speak naturally in Khmer.",
      news: "Act as a formal news anchor. Speak clearly and authoritatively in Khmer.",
      story: "Act as an expressive storyteller. Use dramatic pauses and emotional depth in Khmer.",
      entertainment: "Act as an energetic host. Speak with excitement and high energy in Khmer.",
    }[selectedStyle] || "Speak naturally in Khmer.";

    try {
      const result = await ai.getGenerativeModel({ model: "gemini-2.0-flash-lite" }).generateContent({
        contents: [{ role: "user", parts: [{ text: `${stylePrompt} Input text: "${voiceText}"` }] }],
        generationConfig: {
          // @ts-ignore
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: selectedVoice },
            },
          },
        },
      });

      const response = await result.response;
      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        // Play and extract Blob
        const audioData = atob(base64Audio);
        const view = new Uint8Array(audioData.length);
        for (let i = 0; i < audioData.length; i++) view[i] = audioData.charCodeAt(i);
        
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const floatData = new Float32Array(view.length / 2);
        const dataView = new DataView(view.buffer);
        for (let i = 0; i < floatData.length; i++) floatData[i] = dataView.getInt16(i * 2, true) / 32768;

        const buffer = audioContext.createBuffer(1, floatData.length, 24000);
        buffer.getChannelData(0).set(floatData);
        
        const wavBlob = bufferToWav(buffer);
        const url = URL.createObjectURL(wavBlob);
        setGeneratedAudioUrl(url);

        // Add to history
        setVoiceHistory(prev => [{
          id: Date.now().toString(),
          text: voiceText,
          url: url,
          date: new Date().toLocaleTimeString(),
          style: selectedStyle
        }, ...prev]);

        // Play it automatically
        const source = audioContext.createBufferSource();
        source.buffer = buffer;
        source.playbackRate.value = voiceSpeed;
        source.connect(audioContext.destination);
        if (audioContext.state === 'suspended') await audioContext.resume();
        source.start(0);
      }
    } catch (error) {
      console.error("Voice Generation Error:", error);
    } finally {
      setIsGeneratingVoice(false);
    }
  };

  const playAudio = async (base64Audio: string, setPlaying: (val: boolean) => void) => {
    try {
      const audioData = atob(base64Audio);
      const view = new Uint8Array(audioData.length);
      for (let i = 0; i < audioData.length; i++) {
        view[i] = audioData.charCodeAt(i);
      }
      
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      // Convert raw PCM 16-bit little-endian to Float32
      const floatData = new Float32Array(view.length / 2);
      const dataView = new DataView(view.buffer);
      for (let i = 0; i < floatData.length; i++) {
        const int16 = dataView.getInt16(i * 2, true);
        floatData[i] = int16 / 32768;
      }

      const buffer = audioContext.createBuffer(1, floatData.length, 24000);
      buffer.getChannelData(0).set(floatData);
      
      const source = audioContext.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContext.destination);
      source.onended = () => setPlaying(false);
      
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }

      setPlaying(true);
      source.start(0);
    } catch (error) {
      console.error("Audio Playback Error:", error);
      setPlaying(false);
    }
  };

  const handleSpeak = async (text: string, isCustom = false) => {
    const setLoad = isCustom ? setIsSpeakingCustom : setIsSynthesizing;
    const setPlay = isCustom ? setIsSpeakingCustom : setIsPlaying;

    if (isSynthesizing || isSpeakingCustom) return;
    
    setLoad(true);
    try {
      const result = await ai.getGenerativeModel({ model: "gemini-2.0-flash-lite" }).generateContent({
        contents: [{ role: "user", parts: [{ text: `Act as a professional, friendly narrator. Say clearly and naturally in a sweet, gentle, and melodic Khmer voice. Emphasize friendliness: ${text}` }] }],
        generationConfig: {
          // @ts-ignore
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const response = await result.response;
      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        await playAudio(base64Audio, (playing) => {
          if (isCustom) setIsSpeakingCustom(playing);
          else setIsPlaying(playing);
        });
      }
    } catch (error) {
      console.error("TTS Error:", error);
    } finally {
      setLoad(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!aiPrompt.trim() || isGeneratingImg) return;
    
    setIsGeneratingImg(true);
    try {
      const result = await ai.getGenerativeModel({ model: "gemini-2.0-flash" }).generateContent({
        contents: [{
          role: "user",
          parts: [
            {
              text: `Generate a high-detail 3D character mascot in the style of a Khmer mythical creature. 
              Features:
              1. Round body with textures similar to a durian but colorful (orange, blue, white pattern).
              2. Large expressive eyes with golden pupils.
              3. Wearing an ornate traditional Khmer Golden Crown (Mkot) and golden jewelry on its chest.
              4. A friendly, slight smile.
              5. Professional 3D rendering, Octane render style, cinematic lighting, shallow depth of field.
              6. Background should be a simple concrete wall studio.
              Additional instruction: ${aiPrompt}`,
            },
          ],
        }],
      });

      const response = await result.response;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          setGeneratedImg(`data:image/png;base64,${part.inlineData.data}`);
          break;
        }
      }
    } catch (error) {
      console.error("Image Gen Error:", error);
    } finally {
      setIsGeneratingImg(false);
    }
  };

  const [aiChat, setAiChat] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatting, setIsChatting] = useState(false);
  const [isWittyMode, setIsWittyMode] = useState(true);

  const handleChat = async () => {
    if (!chatInput.trim() || isChatting) return;
    
    const newUserMsg = { role: 'user' as const, text: chatInput };
    setAiChat(prev => [...prev, newUserMsg]);
    setChatInput("");
    setIsChatting(true);

    const persona = isWittyMode 
      ? "You are a witty, sarcastic, and funny AI assistant named Khmer.com AI. You speak Khmer fluently but with a bold, funny personality. Don't be afraid to be a bit edgy but keep it helpful."
      : "You are a professional and helpful Khmer AI assistant from Khmer.com.";

    try {
      const result = await ai.getGenerativeModel({ model: "gemini-2.0-flash" }).generateContent({
        contents: [{ role: "user", parts: [{ text: `${persona}\n\nUser: ${chatInput}` }] }],
      });
      const response = await result.response;
      const text = response.text() || "I'm a bit speechless right now. Try again later!";
      
      setAiChat(prev => [...prev, { role: 'model', text }]);
    } catch (error) {
      console.error("Chat Error:", error);
    } finally {
      setIsChatting(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 }
  };

  const socialLinks = [
    { name: "Facebook", icon: <Facebook className="w-5 h-5" />, url: "https://facebook.com", color: "bg-blue-600" },
    { name: "Telegram", icon: <Send className="w-5 h-5" />, url: "https://t.me/phearun_sieng", color: "bg-sky-500" },
    { name: "YouTube", icon: <Youtube className="w-5 h-5" />, url: "https://youtube.com", color: "bg-red-600" },
    { name: "TikTok", icon: <Globe className="w-5 h-5" />, url: "https://tiktok.com", color: "bg-black" }
  ];

  const services = [
    { title: "បង្កើតវេបសាយ", icon: <Globe className="w-6 h-6 text-blue-500" />, desc: "សេវាកម្មរចនា និងអភិវឌ្ឍវេបសាយទំនើបៗ។" },
    { title: "កម្មវិធីទូរស័ព្ទ", icon: <Smartphone className="w-6 h-6 text-purple-500" />, desc: "បង្កើតកម្មវិធីទូរស័ព្ទសម្រាប់ iOS និង Android។" },
    { title: "រចនាក្រាហ្វិក", icon: <Layout className="w-6 h-6 text-pink-500" />, desc: "រចនា Logo, Banner និងសម្ភារៈផ្សព្វផ្សាយផ្សេងៗ។" },
    { title: "ប្រឹក្សាយោបល់", icon: <Code className="w-6 h-6 text-green-500" />, desc: "ប្រឹក្សាយោបល់លើការប្រើប្រាស់បច្ចេកវិទ្យា។" }
  ];

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {/* Search Header */}
      <header className="fixed top-0 inset-x-0 z-50 bg-white/90 dark:bg-slate-950/90 backdrop-blur-2xl border-b border-slate-200 dark:border-slate-800 px-4 h-16 flex items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <motion.div 
            whileHover={{ rotate: 15 }}
            className="w-11 h-11 bg-gradient-to-tr from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30"
          >
            <Sparkles className="w-7 h-7 text-white" />
          </motion.div>
          <div className="flex flex-col -space-y-1 hidden sm:flex">
            <h1 className="font-moul text-xl bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Khmer.com</h1>
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">AI Intelligence</span>
          </div>
        </div>

        <div className="flex-1 max-w-xl relative group">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
            <Search className="w-4 h-4" />
          </div>
          <input 
            type="text" 
            placeholder="ស្វែងរក..." 
            className="w-full bg-slate-100 dark:bg-slate-900/50 border border-transparent focus:border-blue-500/50 rounded-2xl py-2.5 pl-11 pr-4 text-sm focus:ring-4 focus:ring-blue-500/10 transition-all font-sans outline-none shadow-inner md:placeholder-shown:placeholder-slate-400"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="absolute inset-y-0 right-3 flex items-center hidden md:flex">
             <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 px-1.5 font-mono text-[10px] font-medium text-slate-400 opacity-100 uppercase">
                ⌘ K
             </kbd>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={toggleDarkMode}
            className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {isDarkMode ? <Globe className="w-5 h-5 text-yellow-400" /> : <Globe className="w-5 h-5 text-slate-600" />}
          </button>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 p-0.5">
            <div className="w-full h-full rounded-full bg-white dark:bg-slate-900 overflow-hidden">
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Sieng" alt="User" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="pt-20 pb-24 px-4 max-w-screen-2xl mx-auto lg:grid lg:grid-cols-[280px_1fr_320px] gap-8">
        
        {/* Left Sidebar - Desktop only */}
        <aside className="hidden lg:block space-y-6 sticky top-20 h-[calc(100vh-100px)]">
          <div className="space-y-1">
            {[
              { id: 'home', label: 'ទំព័រដើម', icon: <Globe className="w-5 h-5" /> },
              { id: 'factory', label: 'Khmer.com Plus', icon: <Sparkles className="w-5 h-5 text-yellow-500" /> },
              { id: 'video-to-srt', label: 'វីដេអូទៅ SRT Pro', icon: <FileText className="w-5 h-5 text-red-500" /> },
              { id: 'translator', label: 'Khmer Text Pro', icon: <Languages className="w-5 h-5 text-blue-500" /> },
              { id: 'voice', label: 'Khmer Voice AI', icon: <Mic className="w-5 h-5 text-purple-500" /> },
              { id: 'chat', label: 'Smart Khmer AI', icon: <MessageSquare className="w-5 h-5 text-green-500" /> },
              { id: 'speed-test', label: 'Website Speed', icon: <Zap className="w-5 h-5 text-amber-500" /> },
              { id: 'web-builder', label: 'AI Web Builder', icon: <Layout className="w-5 h-5 text-indigo-500" /> },
              { id: 'dashboard', label: 'Dashboard', icon: <History className="w-5 h-5 text-orange-500" /> },
              { id: 'profile', label: 'ព័ត៌មានផ្ទាល់ខ្លួន', icon: <Smartphone className="w-5 h-5 text-slate-500" /> },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all font-bold ${
                  activeTab === item.id 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>

          <div className="p-4 bg-blue-50 dark:bg-blue-900/10 rounded-3xl border border-blue-100 dark:border-blue-900/20">
            <h4 className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-2 px-1">Trending</h4>
            <div className="space-y-3">
              {['#AIKhmer', '#TechTip', '#KhmerNextGen'].map(tag => (
                <div key={tag} className="text-sm font-sans hover:underline cursor-pointer px-1">{tag}</div>
              ))}
            </div>
          </div>
        </aside>

        {/* Center Content Feed */}
        <section className="space-y-8 max-w-3xl mx-auto lg:max-w-none w-full">
          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <motion.div 
                key="home"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* Trending Stories */}
                <div className="relative">
                   <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                     {[1,2,3,4,5,6].map(i => (
                       <StoryCircle key={i} i={i} />
                     ))}
                   </div>
                   <div className="absolute left-0 top-0 bottom-4 w-8 bg-gradient-to-r from-slate-50 dark:from-slate-950 to-transparent pointer-events-none" />
                   <div className="absolute right-0 top-0 bottom-4 w-8 bg-gradient-to-l from-slate-50 dark:from-slate-950 to-transparent pointer-events-none" />
                </div>

                {/* Hero Welcome */}
                <div className="relative bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm mb-6">
                   <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -mr-32 -mt-32" />
                   <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
                      <div className="flex-1 text-center md:text-left space-y-3">
                         <h2 className="text-2xl md:text-4xl font-moul leading-tight">
                            សូមស្វាគមន៍មកកាន់ <span className="text-blue-600">Khmer.com AI</span>
                         </h2>
                         <p className="text-sm text-slate-500 leading-relaxed font-bold">
                            ស្វែងយល់ពីបច្ចេកវិទ្យា AI ខ្មែរឈានមុខគេ ជាមួយឧបករណ៍ឆ្លាតវៃសម្រាប់ជួយសម្រួលដល់ការងារ និងការកម្សាន្តរបស់អ្នក។
                         </p>
                      </div>
                      <div className="w-24 h-24 bg-blue-100 dark:bg-blue-900/30 rounded-3xl flex items-center justify-center animate-bounce">
                         <Zap className="w-12 h-12 text-blue-600" />
                      </div>
                   </div>
                </div>

                {/* Khmer.com Features Grid */}
                <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden relative">
                  <div className="absolute bottom-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl -mb-16 -mr-16" />
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold font-moul flex items-center gap-3">
                      <Sparkles className="w-8 h-8 text-yellow-500" />
                      បញ្ជីឧបករណ៍ AI ឆ្លាតវៃ
                    </h3>
                    <div className="flex gap-1">
                      <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                      <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse delay-75"></span>
                      <span className="w-2 h-2 rounded-full bg-blue-300 animate-pulse delay-150"></span>
                    </div>
                  </div>
                  <ToolGrid onToolClick={(id) => {
                    if (id === 'plus') setActiveTab('factory');
                    else if (id === 'text-pro') setActiveTab('translator');
                    else if (id === 'voice-ai') setActiveTab('voice');
                    else if (id === 'video-to-srt') setActiveTab('video-to-srt');
                    else if (id === 'smart-ai' || id === 'answer-bot' || id === 'idea-ai' || id === 'deep-think') {
                       setActiveTab('chat');
                    }
                    else if (id === 'speed-test') setActiveTab('speed-test');
                    else if (id === 'web-builder') setActiveTab('web-builder');
                    else if (id === 'image-creator') setActiveTab('factory');
                    else if (id === 'lucky-spin') setActiveTab('lucky-spin');
                    else if (id === 'qr-scan') setActiveTab('qr-scan');
                    else if (id === 'text-scan') setActiveTab('text-scan');
                    else if (id === 'pdf-convert') setActiveTab('pdf-convert');
                    else if (id === 'number-analyzer') setActiveTab('number-analyzer');
                    else if (id === 'face-magic') setActiveTab('factory'); 
                    else if (id === 'audio-cut') setActiveTab('voice'); 
                    else if (id === 'image-crop') setActiveTab('factory'); 
                    else if (id === 'ff-name' || id === 'love-cat' || id === 'quiz-game' || id === 'mbti-pro') {
                       setActiveTab('chat');
                       if (id === 'ff-name') setChatInput("ជួយបង្កើតឈ្មោះ FF ឡូយៗឲ្យខ្ញុំបន្តិច (Generate cool FF names)");
                       if (id === 'love-cat') setChatInput("ជួយសរសេរសារស្រឡាញ់ផ្អែមល្ហែម (Write a sweet love message)");
                       if (id === 'quiz-game') setChatInput("ចង់លេងហ្គេមទាយប្រស្នាខ្មែរ (I want to play Khmer riddle game)");
                       if (id === 'mbti-pro') setChatInput("ចង់ធ្វើតេស្តបុគ្គលិកលក្ខណៈ MBTI (I want to do MBTI personality test)");
                    }
                    else {
                      setActiveTab('home');
                    }
                  }} />
                </div>

                {/* Categories */}
                <div className="flex gap-3 overflow-x-auto scrollbar-hide">
                  {['ទាំងអស់', 'បច្ចេកវិទ្យា', 'ការរចនា', 'AI', 'វីដេអូ'].map(cat => (
                    <button key={cat} className="px-5 py-2 whitespace-nowrap bg-white dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-bold hover:shadow-md transition-shadow">
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Mock Posts */}
                {[1, 2, 3].map(i => (
                  <PostCard key={i} i={i} />
                ))}
              </motion.div>
            )}

            {activeTab === 'factory' && (
              <motion.div 
                key="factory"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                {/* One-Click Mode Section */}
                <div className="bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800 rounded-[3rem] p-8 lg:p-12 text-white relative overflow-hidden shadow-2xl">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-[100px] -mr-48 -mt-48" />
                  <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-400/20 rounded-full blur-[80px] -ml-32 -mb-32" />
                  
                  <div className="relative z-10 text-center max-w-2xl mx-auto space-y-6">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-xl rounded-full border border-white/20 text-xs font-bold tracking-widest uppercase mb-4">
                      <Sparkles className="w-3.5 h-3.5 text-yellow-400" /> One-Click Content Maker
                    </div>
                    <h2 className="text-3xl md:text-5xl font-bold font-moul leading-tight">គ្រាន់តែប្រាប់ពីអ្វីដែលអ្នកចង់បាន</h2>
                    <p className="text-blue-100 font-sans text-base opacity-80">AI នឹងរៀបចំ Script, សំឡេង និងវីដេអូជូនអ្នកត្រឹមតែមួយឃ្លីកប៉ុណ្ណោះ!</p>
                    
                    <div className="relative mt-8 group">
                      <input 
                        type="text" 
                        placeholder="ឧទាហរណ៍៖ រឿងខ្លីពីការតស៊ូរបស់កសិករខ្មែរ..." 
                        className="w-full h-18 bg-white/10 border-2 border-white/20 rounded-[2rem] px-8 pr-20 text-lg focus:bg-white/20 focus:border-white/40 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all font-sans placeholder:text-white/40"
                        value={contentIdea}
                        onChange={(e) => setContentIdea(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && generateOneClickContent()}
                      />
                      <button 
                        onClick={generateOneClickContent}
                        disabled={isGeneratingAll || !contentIdea.trim()}
                        className={`absolute right-2.5 top-2.5 bottom-2.5 w-13 bg-white text-indigo-700 rounded-full flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 ${isGeneratingAll ? 'animate-pulse' : ''}`}
                      >
                        {isGeneratingAll ? <RefreshCw className="w-6 h-6 animate-spin" /> : <ChevronRight className="w-6 h-6" />}
                      </button>
                    </div>

                    <AnimatePresence>
                      {factoryStep && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="flex items-center justify-center gap-3 text-sm font-sans font-bold text-yellow-300"
                        >
                          <div className="w-2 h-2 bg-yellow-400 rounded-full animate-ping" />
                          {factoryStep}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                    <div className="w-14 h-14 bg-orange-100 dark:bg-orange-900/30 rounded-2xl flex items-center justify-center text-orange-600 font-bold text-xl">S</div>
                    <h3 className="text-lg font-bold">Script Writer</h3>
                    <p className="text-xs text-slate-500 font-sans">សរសេរ Script សម្រាប់ TikTok ជាមួយ Hook ទាក់ទាញ។</p>
                    <button onClick={() => setActiveTab('chat')} className="w-full py-3 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold">ចាប់ផ្តើម</button>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                    <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center text-blue-600 font-bold text-xl">V</div>
                    <h3 className="text-lg font-bold">Voice Factory</h3>
                    <p className="text-xs text-slate-500 font-sans">សំឡេង AI ភាសាខ្មែរច្រើនជម្រើស ទាំងបែបរឿងនិទាន។</p>
                    <button onClick={() => setActiveTab('voice')} className="w-full py-3 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold">ចាប់ផ្តើម</button>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                    <div className="w-14 h-14 bg-red-100 dark:bg-red-900/30 rounded-2xl flex items-center justify-center text-red-600 font-bold text-xl">M</div>
                    <h3 className="text-lg font-bold">TikTok Maker</h3>
                    <p className="text-xs text-slate-500 font-sans">បង្កើតវីដេអូខ្លីៗពីអត្ថបទ និងរូបភាព AI។</p>
                    <button onClick={() => {
                        const el = document.getElementById('studio-section');
                        el?.scrollIntoView({ behavior: 'smooth' });
                    }} className="w-full py-3 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold">ចាប់ផ្តើម</button>
                  </div>
                </div>

                {/* Video Studio Section */}
                <div id="studio-section" className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 lg:p-10 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-2xl font-bold flex items-center gap-2">
                      <div className="w-8 h-1 bg-red-600 rounded-full" />
                      Video Studio
                    </h3>
                    <label className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 p-3 rounded-2xl cursor-pointer transition-colors border border-slate-200 dark:border-slate-700">
                      <input type="file" accept="video/*" className="hidden" onChange={handleFileUpload} />
                      <Share2 className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="aspect-[9/16] bg-slate-50 dark:bg-slate-800/50 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center p-6 text-center group hover:border-blue-400 transition-colors">
                      <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center shadow-md mb-4 group-hover:scale-110 transition-transform">
                        <Smartphone className="w-8 h-8 text-blue-500" />
                      </div>
                      <h4 className="font-bold mb-2">ផ្ទុកឡើងវីដេអូ</h4>
                      <p className="text-xs text-slate-400 mb-6 font-sans">បង្កើតវីដេអូខ្លីៗដើម្បីចែករំលែក</p>
                      <button 
                        onClick={() => document.querySelector<HTMLInputElement>('input[type="file"]')?.click()}
                        className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:bg-blue-700 transition-all"
                      >
                        <Share2 className="w-4 h-4" />
                        ជ្រើសរើសវីដេអូ
                      </button>
                    </div>

                    {userVideos.length > 0 ? (
                      <div className="aspect-[9/16] bg-black rounded-[2.5rem] overflow-hidden shadow-2xl relative border-4 border-white dark:border-slate-800">
                        <video src={userVideos[0]} controls className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="aspect-[9/16] bg-slate-100 dark:bg-slate-800/30 rounded-[2.5rem] border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-300 dark:text-slate-600">
                        <p className="font-sans text-sm italic">រង់ចាំការផ្ទុកឡើង...</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* AI Studio Section */}
                <div className="bg-slate-900 rounded-[2.5rem] p-6 lg:p-10 text-white relative overflow-hidden shadow-2xl border border-white/5">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] -mr-48 -mt-48" />
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-8">
                      <div className="bg-blue-600 p-2 rounded-xl">
                        <Sparkles className="w-6 h-6" />
                      </div>
                      <h3 className="text-2xl font-bold tracking-tight font-moul">AI Studio (ភារុណ Flow)</h3>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
                      <div className="space-y-6">
                        <div className="space-y-3">
                          <label className="text-sm font-medium text-slate-400 ml-1 flex items-center gap-2">
                            <ImageIcon className="w-4 h-4" /> បង្កើតរូបតំណាង
                          </label>
                          <div className="relative">
                            <textarea 
                              placeholder="ឧទាហរណ៍៖ រូប masoct ធុរេនពាក់ម្កុដ..."
                              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pr-14 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none h-24 font-sans"
                              value={aiPrompt}
                              onChange={(e) => setAiPrompt(e.target.value)}
                            />
                            <button 
                              onClick={handleGenerateImage}
                              disabled={isGeneratingImg || !aiPrompt.trim()}
                              className="absolute right-3 bottom-3 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-500 disabled:opacity-50 transition-all shadow-lg"
                            >
                              {isGeneratingImg ? <RefreshCw className="w-5 h-5 animate-spin" /> : <ChevronRight className="w-5 h-5" />}
                            </button>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <label className="text-sm font-medium text-slate-400 ml-1 flex items-center gap-2">
                            <MessageSquare className="w-4 h-4" /> អត្ថបទនិយាយ
                          </label>
                          <div className="relative">
                            <input 
                              type="text"
                              placeholder="សរសេរអត្ថបទនៅទីនេះ..."
                              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pr-14 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all font-sans"
                              value={speakText}
                              onChange={(e) => setSpeakText(e.target.value)}
                            />
                            <button 
                              onClick={() => handleSpeak(speakText, true)}
                              disabled={isSpeakingCustom || !speakText.trim()}
                              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-green-600 text-white rounded-xl hover:bg-green-500 disabled:opacity-50 transition-all"
                            >
                              {isSpeakingCustom ? <Loader2 className="w-5 h-5 animate-spin" /> : <Volume2 className="w-5 h-5" />}
                            </button>
                          </div>
                        </div>

                        <button
                          onClick={handleGenerateCaptions}
                          disabled={isGeneratingCaptions || !speakText.trim()}
                          className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all disabled:opacity-50"
                        >
                          {isGeneratingCaptions ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                          បង្កើត Social Captions
                        </button>
                      </div>

                      <div className="flex items-center justify-center">
                        <div className="relative group w-full max-w-sm aspect-square bg-white/5 rounded-[2.5rem] border border-white/10 flex items-center justify-center overflow-hidden">
                          {generatedImg ? (
                            <motion.img 
                              animate={isSpeakingCustom ? { scale: [1, 1.05, 1], y: [0, -4, 0] } : {}}
                              src={generatedImg} 
                              className="w-full h-full object-cover" 
                            />
                          ) : (
                            <ImageIcon className="w-12 h-12 text-white/20" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* AI Image-to-Video Section */}
                <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 lg:p-10 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-32 h-32 bg-red-500/5 rounded-full -ml-16 -mt-16 blur-3xl" />
                  
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <h3 className="text-2xl font-bold flex items-center gap-2">
                          <div className="w-8 h-1 bg-indigo-600 rounded-full" />
                          AI Image-to-Video
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 font-sans">បង្កើតវីដេអូខ្លី ៨វិនាទី ចេញពីរូបភាព</p>
                      </div>
                      <div className="flex gap-2">
                        {aiVideoUrl && (
                          <a 
                            href={aiVideoUrl} 
                            download={`ai-video-${Date.now()}.webm`}
                            className="bg-green-600 text-white p-3 rounded-xl shadow-lg hover:bg-green-700 transition-all"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                        {generatedImg && (
                          <button 
                            onClick={() => setSourceImageForVideo(generatedImg)}
                            className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 p-3 rounded-xl hover:bg-indigo-200 transition-all border border-indigo-200 dark:border-indigo-800/50"
                            title="ប្រើរូបភាពដែលបង្កើតដោយ AI"
                          >
                            <Sparkles className="w-5 h-5" />
                          </button>
                        )}
                        <label className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 p-3 rounded-xl cursor-pointer transition-colors border border-slate-200 dark:border-slate-700">
                          <input type="file" accept="image/*" className="hidden" onChange={handleImageUploadForVideo} />
                          <ImageIcon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                      <div className="space-y-6">
                        <div className="aspect-[4/3] bg-slate-50 dark:bg-slate-800/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700 overflow-hidden group relative">
                          {sourceImageForVideo ? (
                            <>
                              <img src={sourceImageForVideo} className="w-full h-full object-cover" alt="Source" />
                              <button 
                                onClick={() => setSourceImageForVideo(null)}
                                className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                {<RefreshCw className="w-4 h-4" />}
                              </button>
                            </>
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                              <ImageIcon className="w-10 h-10 text-slate-300 mb-3" />
                              <p className="text-sm text-slate-400 font-sans italic">សូមដាក់រូបភាពនៅទីនេះ</p>
                            </div>
                          )}
                        </div>

                        <div className="space-y-4">
                          <textarea 
                            placeholder="បរិយាយពីចលនាដែលអ្នកចង់បាន (ឧទាហរណ៍៖ ចលនាដូចភាពយន្ត បែបយឺតៗ...)"
                            className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none h-20 font-sans"
                            value={videoPrompt}
                            onChange={(e) => setVideoPrompt(e.target.value)}
                          />
                          
                          <button
                            onClick={startAIVideoGeneration}
                            disabled={!sourceImageForVideo || isGeneratingVideo}
                            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold flex flex-col items-center justify-center gap-1 shadow-lg shadow-indigo-500/20 disabled:grayscale transition-all active:scale-95"
                          >
                            <div className="flex items-center gap-2">
                              {isGeneratingVideo ? (
                                <>
                                  <RefreshCw className="w-5 h-5 animate-spin" />
                                  <span>កំពុងផលិត ({generationProgress}%)</span>
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-5 h-5" />
                                  <span>បង្កើតវីដេអូ AI</span>
                                </>
                              )}
                            </div>
                            <span className="text-[10px] font-normal opacity-60">នៅសល់ {dailyLimit - usageCount} ដង/ថ្ងៃ</span>
                          </button>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="aspect-[3/4] bg-slate-900 rounded-[2.5rem] overflow-hidden flex flex-col items-center justify-center text-white relative shadow-2xl">
                          {isGeneratingVideo ? (
                            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-6">
                              <div className="relative w-24 h-24">
                                <svg className="w-full h-full -rotate-90">
                                  <circle cx="48" cy="48" r="44" fill="none" stroke="currentColor" strokeWidth="4" className="text-white/10" />
                                  <circle cx="48" cy="48" r="44" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="276" strokeDashoffset={276 - (276 * generationProgress) / 100} className="text-indigo-500 transition-all duration-300" />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <Sparkles className="w-6 h-6 text-indigo-400 animate-pulse" />
                                </div>
                              </div>
                              <div>
                                <h4 className="font-bold mb-1">AI Video Processing</h4>
                                <p className="text-xs text-slate-400 font-sans">{generationProgress < 20 ? 'Analyzing image context...' : 'Generating cinematic motion...'}</p>
                              </div>
                            </div>
                          ) : aiVideoUrl ? (
                            <div className="w-full h-full relative group">
                              <video src={aiVideoUrl} autoPlay loop muted className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity gap-4">
                                <a 
                                  href={aiVideoUrl} 
                                  download={`ai-export-${Date.now()}.webm`}
                                  className="p-4 bg-white text-black rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all"
                                >
                                  <Download className="w-6 h-6" />
                                </a>
                                <button className="p-4 bg-white text-black rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all">
                                  <Share2 className="w-6 h-6" />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="p-10 text-center">
                              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/10">
                                <Code className="w-8 h-8 text-white/20" />
                              </div>
                              <p className="text-xs text-slate-500 font-sans">Preview នឹងបង្ហាញនៅទីនេះ</p>
                            </div>
                          )}
                        </div>

                        {/* Video History Gallery */}
                        {videoHistory.length > 0 && (
                          <div className="space-y-3">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-2">History</h4>
                            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                              {videoHistory.map(vid => (
                                <button 
                                  key={vid.id}
                                  onClick={() => setAiVideoUrl(vid.url)}
                                  className={`flex-shrink-0 w-24 aspect-[3/4] rounded-xl overflow-hidden border-2 transition-all ${aiVideoUrl === vid.url ? 'border-blue-500' : 'border-transparent shadow-sm'}`}
                                >
                                  <img src={vid.thumb} className="w-full h-full object-cover opacity-60" alt="History Thumb" />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'chat' && (
              <motion.div 
                key="chat"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-[70vh]"
              >
                <div className="bg-slate-950 rounded-[3rem] border border-slate-800 overflow-hidden flex flex-col h-full shadow-2xl relative">
                  <div className="p-6 border-b border-white/5 flex items-center justify-between">
                    <h3 className="font-bold flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-indigo-500" /> Grok Chat
                    </h3>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-hide">
                    {aiChat.map((msg, i) => (
                      <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] rounded-3xl px-5 py-3 text-sm font-sans ${msg.role === 'user' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-800 text-slate-200 border border-slate-700'}`}>
                          {msg.text}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 bg-slate-900">
                    <div className="relative">
                      <input 
                        type="text" 
                        placeholder="សួរសំណួរ..." 
                        className="w-full bg-slate-800 border-none rounded-2xl p-4 pr-16 text-white text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-sans"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleChat()}
                      />
                      <button onClick={handleChat} disabled={isChatting} className="absolute right-2 top-2 p-3 bg-indigo-600 text-white rounded-xl shadow-lg">
                        <Send className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'voice' && (
              <motion.div 
                key="voice"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-6 lg:p-10 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -mr-32 -mt-32" />
                  
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-3">
                        <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-lg shadow-indigo-500/20">
                          <Mic className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold font-moul">AI Voice Studio</h3>
                          <p className="text-xs text-slate-500 font-sans mt-0.5">បម្លែងអត្ថបទទៅជាសំឡេង AI ធម្មជាតិ</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-[1fr_350px] gap-8">
                      {/* Left: Input & Config */}
                      <div className="space-y-6">
                        <div className="space-y-3">
                          <label className="text-sm font-bold text-slate-400 ml-1 flex items-center gap-2">
                            <MessageSquare className="w-4 h-4" /> អត្ថបទដែលចង់បម្លែង
                          </label>
                          <textarea 
                            placeholder="បញ្ចូលអត្ថបទជាភាសាខ្មែរនៅទីនេះ..."
                            className="w-full h-48 bg-slate-50 dark:bg-slate-800 border-none rounded-[2rem] p-6 text-base focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-sans resize-none shadow-inner"
                            value={voiceText}
                            onChange={(e) => setVoiceText(e.target.value)}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-4">
                            <div className="flex justify-between items-center">
                              <label className="text-sm font-bold text-slate-400">ល្បឿននៃការនិយាយ (Speed)</label>
                              <span className="text-xs font-sans text-indigo-500 font-bold">{voiceSpeed}x</span>
                            </div>
                            <input 
                              type="range" min="0.5" max="2.0" step="0.1" 
                              className="w-full accent-indigo-600 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
                              value={voiceSpeed}
                              onChange={(e) => setVoiceSpeed(parseFloat(e.target.value))}
                            />
                          </div>
                          <div className="space-y-4">
                            <div className="flex justify-between items-center">
                              <label className="text-sm font-bold text-slate-400">កម្រិតសំឡេង (Pitch)</label>
                              <span className="text-xs font-sans text-indigo-500 font-bold">{voicePitch}x</span>
                            </div>
                            <input 
                              type="range" min="0.5" max="2.0" step="0.1" 
                              className="w-full accent-indigo-600 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
                              value={voicePitch}
                              onChange={(e) => setVoicePitch(parseFloat(e.target.value))}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-3">
                            <label className="text-sm font-bold text-slate-400 ml-1">ជ្រើសរើសសំឡេង</label>
                            <div className="grid grid-cols-2 gap-3">
                              {[
                                { id: 'Kore', name: 'ស្រី (Kore)', icon: '👩' },
                                { id: 'Charon', name: 'ប្រុស (Charon)', icon: '👨' },
                                { id: 'Aoede', name: 'ស្រី (Aoede)', icon: '👧' },
                                { id: 'Puck', name: 'ប្រុស (Puck)', icon: '👦' },
                              ].map(v => (
                                <button
                                  key={v.id}
                                  onClick={() => setSelectedVoice(v.id as any)}
                                  className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 ${selectedVoice === v.id ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600'}`}
                                >
                                  <span className="text-2xl">{v.icon}</span>
                                  <span className="text-xs font-bold">{v.name}</span>
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-3">
                            <label className="text-sm font-bold text-slate-400 ml-1">របៀបនៃការនិយាយ (Style)</label>
                            <div className="grid grid-cols-2 gap-3">
                              {[
                                { id: 'friendly', name: 'ធម្មតា/មិត្តភាព', icon: <Globe className="w-4 h-4" /> },
                                { id: 'news', name: 'ព័ត៌មាន', icon: <MessageSquare className="w-4 h-4" /> },
                                { id: 'story', name: 'និទានរឿង', icon: <Music className="w-4 h-4" /> },
                                { id: 'entertainment', name: 'កម្សាន្ត', icon: <Sparkles className="w-4 h-4" /> },
                              ].map(s => (
                                <button
                                  key={s.id}
                                  onClick={() => setSelectedStyle(s.id)}
                                  className={`p-3 rounded-2xl border transition-all flex items-center gap-2 ${selectedStyle === s.id ? 'bg-slate-900 border-slate-800 text-white dark:bg-white dark:text-slate-900' : 'bg-slate-100 dark:bg-slate-800 border-transparent text-slate-500'}`}
                                >
                                  {s.icon}
                                  <span className="text-xs font-bold truncate">{s.name}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={generateAIVoice}
                          disabled={isGeneratingVoice || !voiceText.trim()}
                          className="w-full py-5 bg-indigo-600 text-white rounded-[2rem] font-bold text-lg flex items-center justify-center gap-3 shadow-xl shadow-indigo-500/30 hover:bg-indigo-500 transition-all active:scale-[0.98]"
                        >
                          {isGeneratingVoice ? (
                            <>
                              <RefreshCw className="w-6 h-6 animate-spin" />
                              <span>កំពុងផលិតសំឡេង...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-6 h-6" />
                              <span>ផលិតសំឡេង AI</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Right: Preview & History */}
                      <div className="space-y-6">
                        <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-[2.5rem] border border-slate-100 dark:border-slate-700 shadow-inner h-fit">
                          <h4 className="text-sm font-bold text-slate-400 mb-6 flex items-center gap-2">
                             <PlayCircle className="w-4 h-4" /> លទ្ធផលបានផលិត
                          </h4>
                          
                          {generatedAudioUrl ? (
                            <div className="space-y-6">
                              <div className="w-20 h-20 bg-indigo-600 rounded-full mx-auto flex items-center justify-center shadow-lg animate-pulse">
                                <Volume2 className="w-10 h-10 text-white" />
                              </div>
                              <audio controls src={generatedAudioUrl} className="w-full h-10 accent-indigo-600" />
                              <div className="grid grid-cols-2 gap-4">
                                <a 
                                  href={generatedAudioUrl} 
                                  download={`ai-voice-${Date.now()}.wav`}
                                  className="flex items-center justify-center gap-2 py-3 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-2xl border border-slate-200 dark:border-slate-600 font-bold text-sm shadow-sm hover:shadow-md transition-shadow"
                                >
                                  <Download className="w-4 h-4" /> សំឡេង
                                </a>
                                {generatedSrt && (
                                  <button 
                                    onClick={downloadSrt}
                                    className="flex items-center justify-center gap-2 py-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl border border-indigo-100 dark:border-indigo-800 font-bold text-sm shadow-sm hover:shadow-md transition-shadow"
                                  >
                                    <Download className="w-4 h-4" /> SRT (Sub)
                                  </button>
                                )}
                                {aiVideoUrl && (
                                  <a 
                                    href={aiVideoUrl}
                                    download={`ai-video-${Date.now()}.webm`}
                                    className="flex items-center justify-center gap-2 py-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-2xl border border-red-100 dark:border-red-800 font-bold text-sm shadow-sm hover:shadow-md transition-shadow"
                                  >
                                    <Download className="w-4 h-4" /> វីដេអូ
                                  </a>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="py-12 text-center">
                              <div className="w-16 h-16 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Mic className="w-8 h-8 text-slate-400" />
                              </div>
                              <p className="text-xs text-slate-400 font-sans italic">រង់ចាំការផលិតសំឡេង...</p>
                            </div>
                          )}
                        </div>

                        <div className="p-6 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-700 shadow-sm flex-1">
                          <h4 className="text-sm font-bold text-slate-400 mb-4 flex items-center gap-2">
                            <History className="w-4 h-4" /> ប្រវត្តិនៃការផលិត
                          </h4>
                          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide">
                            {voiceHistory.length > 0 ? voiceHistory.map(item => (
                              <div key={item.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 flex items-center gap-3 group relative">
                                <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                                  <Volume2 className="w-5 h-5 text-indigo-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs text-slate-900 dark:text-white font-bold truncate line-clamp-1">{item.text}</p>
                                  <p className="text-[10px] text-slate-500 font-sans">{item.date} • {item.style}</p>
                                </div>
                                <button 
                                  onClick={() => {
                                    const audio = new Audio(item.url);
                                    audio.play();
                                  }}
                                  className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-lg text-slate-500"
                                >
                                  <PlayCircle className="w-4 h-4" />
                                </button>
                              </div>
                            )) : (
                              <p className="text-[10px] text-slate-400 text-center py-8">មិនទាន់មានប្រវត្តិនៅឡើយ</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { label: 'Followers', val: '12.4K', sub: '+12% this month', color: 'text-blue-600' },
                    { label: 'Views', val: '154K', sub: '+5% today', color: 'text-indigo-600' },
                    { label: 'Revenue', val: '$1,250', sub: 'Est. this month', color: 'text-green-600' },
                    { label: 'AI Usage', val: '84%', sub: 'Premium Plan', color: 'text-orange-600' }
                  ].map((stat, i) => (
                    <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                      <h4 className={`text-2xl font-bold ${stat.color}`}>{stat.val}</h4>
                      <p className="text-[10px] text-slate-500 mt-1 font-sans">{stat.sub}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h3 className="text-xl font-bold mb-8">កិច្ចការដែលកំពុងដំណើរការ (Running Tasks)</h3>
                  <div className="space-y-4">
                    {[
                      { name: 'Video Rendering', progress: 65, color: 'bg-blue-600' },
                      { name: 'Voice Synthesis', progress: 100, color: 'bg-green-600' },
                      { name: 'Script Generation', progress: 20, color: 'bg-orange-600' }
                    ].map((task, i) => (
                      <div key={i} className="space-y-2">
                        <div className="flex justify-between text-sm font-bold">
                          <span>{task.name}</span>
                          <span className="font-sans">{task.progress}%</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${task.progress}%` }}
                            className={`h-full ${task.color}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'translator' && (
              <motion.div 
                key="translator"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Left: Upload & Video */}
                  <div className="space-y-6">
                    <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center min-h-[400px] text-center">
                      {!videoPreviewUrl ? (
                        <>
                          <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-6">
                            <Upload className="w-10 h-10 text-indigo-600" />
                          </div>
                          <h3 className="text-xl font-bold mb-2">បញ្ចូលវីដេអូចិនរបស់អ្នក (Upload Chinese Video)</h3>
                          <p className="text-slate-500 mb-8 max-w-sm">ជ្រើសរើសវីដេអូដើម្បីបកប្រែសំឡេងចិនទៅជាអក្សរខ្មែរដោយស្វ័យប្រវត្តិ។</p>
                          <input 
                            type="file" 
                            accept="video/*" 
                            id="video-translator-upload" 
                            className="hidden" 
                            onChange={handleVideoUpload}
                          />
                          <label 
                            htmlFor="video-translator-upload" 
                            className="px-10 py-4 bg-indigo-600 text-white rounded-full font-bold shadow-xl hover:bg-indigo-700 cursor-pointer transition-all"
                          >
                            ជ្រើសរើសវីដេអូ
                          </label>
                        </>
                      ) : (
                        <div className="w-full space-y-4">
                          <video src={videoPreviewUrl} controls className="w-full rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700" />
                          <div className="flex gap-4">
                            <label htmlFor="video-translator-upload" className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-2xl font-bold cursor-pointer text-center">
                              ប្តូរវីដេអូ
                            </label>
                            <input 
                              type="file" 
                              accept="video/*" 
                              id="video-translator-upload" 
                              className="hidden" 
                              onChange={handleVideoUpload}
                            />
                            <button 
                              onClick={translateVideo}
                              disabled={isTranslating}
                              className="flex-[2] py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-3"
                            >
                              {isTranslating ? (
                                <>
                                  <motion.div 
                                    animate={{ rotate: 360 }}
                                    transition={{ repeat: Infinity, duration: 1 }}
                                    className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                                  />
                                  បកប្រែ...
                                </>
                              ) : (
                                <>
                                  <Languages className="w-5 h-5" /> បកប្រែឥឡូវនេះ
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Results */}
                  <div className="space-y-6">
                    <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-8 border border-slate-200 dark:border-slate-800 shadow-xl h-full flex flex-col">
                      <div className="flex items-center justify-between mb-8">
                        <div>
                          <h3 className="text-xl font-bold">លទ្ធផលបកប្រែ</h3>
                          <p className="text-xs text-slate-400 font-sans uppercase tracking-widest font-bold mt-1">Transcribed Khmer Text</p>
                        </div>
                        {translatedText && (
                          <div className="flex gap-2">
                             <button 
                              onClick={downloadSrt}
                              className="p-3 bg-red-50 text-red-600 rounded-2xl border border-red-100"
                              title="Download SRT"
                            >
                              <FileText className="w-5 h-5" />
                            </button>
                            <button 
                              onClick={() => {
                                navigator.clipboard.writeText(translatedText);
                              }}
                              className="p-3 bg-slate-50 text-slate-600 rounded-2xl border border-slate-100"
                            >
                              <Copy className="w-5 h-5" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="flex-1 bg-slate-50 dark:bg-slate-800/30 rounded-[2rem] p-6 overflow-y-auto border border-slate-100 dark:border-slate-800 min-h-[300px]">
                        {isTranslating ? (
                          <div className="h-full flex flex-col items-center justify-center space-y-4 text-center">
                            <p className="text-slate-600 dark:text-slate-400 font-bold ">{translationStep}</p>
                          </div>
                        ) : translatedText ? (
                          <div className="whitespace-pre-line text-lg leading-relaxed text-slate-900 dark:text-slate-100 font-sans">
                            {translatedText}
                          </div>
                        ) : (
                          <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                            <FileSearch className="w-12 h-12 opacity-20" />
                            <p className="font-bold">មិនទាន់មានទិន្នន័យ</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'video-to-srt' && (
              <motion.div 
                key="video-to-srt"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-3 mb-6">
                   <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-2xl flex items-center justify-center text-red-600 shadow-lg shadow-red-500/10">
                      <FileText className="w-6 h-6" />
                   </div>
                   <div>
                     <h2 className="text-2xl font-bold font-moul tracking-tight">Video to SRT Tool</h2>
                     <p className="text-xs text-slate-500 font-sans">បម្លែងវីដេអូទៅជាហ្វាល់អក្សររត់ (Subtitle) បែបអាជីព</p>
                   </div>
                </div>
                
                <VideoToSrtTool 
                  apiKey={API_KEY} 
                  isDarkMode={isDarkMode} 
                />
              </motion.div>
            )}

            {activeTab === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 border border-slate-200 dark:border-slate-800 shadow-xl text-center">
                  <div className="w-20 h-20 bg-orange-100 dark:bg-orange-900/30 rounded-3xl flex items-center justify-center text-orange-600 mx-auto mb-6">
                    <History className="w-10 h-10" />
                  </div>
                  <h2 className="text-3xl font-bold font-moul mb-4">Dashboard</h2>
                  <p className="text-slate-500 dark:text-slate-400 font-sans max-w-md mx-auto">
                    ប្រវត្តិការងារ និងការប្រើប្រាស់របស់អ្នកនឹងបង្ហាញនៅទីនេះ (Your activity history and usage statistics will appear here).
                  </p>
                  
                  <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                    <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700">
                      <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Total Tasks</div>
                      <div className="text-3xl font-bold">1,280</div>
                    </div>
                    <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700">
                      <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Credits Used</div>
                      <div className="text-3xl font-bold">450 / 10k</div>
                    </div>
                    <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700">
                      <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Status</div>
                      <div className="text-xl font-bold text-green-500">Premium Plus</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'profile' && (
              <motion.div 
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 text-center"
              >
                <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="w-32 h-32 rounded-full bg-slate-200 dark:bg-slate-800 mx-auto mb-6" />
                  <h2 className="text-3xl font-bold mb-2">សៀង ភារុណ</h2>
                  <p className="text-slate-500 font-sans mb-8">@phearun_sieng</p>
                  <p className="font-sans text-sm">{bioText}</p>
                </div>
              </motion.div>
            )}

            {activeTab === 'speed-test' && (
              <motion.div 
                key="speed-test"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <SpeedTest isDarkMode={isDarkMode} />
              </motion.div>
            )}

            {activeTab === 'web-builder' && (
              <motion.div 
                key="web-builder"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <WebBuilder isDarkMode={isDarkMode} />
              </motion.div>
            )}

            {activeTab === 'lucky-spin' && (
              <motion.div 
                key="lucky-spin"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <LuckySpin isDarkMode={isDarkMode} />
              </motion.div>
            )}

            {activeTab === 'qr-scan' && (
              <motion.div 
                key="qr-scan"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <QRScan isDarkMode={isDarkMode} />
              </motion.div>
            )}

            {activeTab === 'text-scan' && (
              <motion.div 
                key="text-scan"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <TextScanPro isDarkMode={isDarkMode} />
              </motion.div>
            )}

            {activeTab === 'pdf-convert' && (
              <motion.div 
                key="pdf-convert"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <PdfFastConvert isDarkMode={isDarkMode} />
              </motion.div>
            )}

            {activeTab === 'number-analyzer' && (
              <motion.div 
                key="number-analyzer"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <NumberAnalyzer isDarkMode={isDarkMode} />
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Right Sidebar - Desktop only */}
        <aside className="hidden lg:block space-y-8 sticky top-20 h-[calc(100vh-100px)]">
          <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-8 rounded-[2.5rem] text-white shadow-xl">
            <h3 className="font-moul text-lg mb-2">ចូលរួមជាមួយយើង</h3>
            <button className="w-full py-3.5 bg-white text-indigo-600 rounded-2xl font-bold mt-4 shadow-lg active:scale-95 duration-200">ចុះឈ្មោះឥឡូវនេះ</button>
          </div>

          <div className="p-6 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800">
            <h4 className="font-bold mb-4 flex items-center gap-2 text-sm text-slate-400">
              <Check className="w-4 h-4 text-green-500" /> Sponsored
            </h4>
            <div className="aspect-video bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center text-slate-400">
              <p className="text-xs uppercase tracking-widest font-sans opacity-20">Ads Space</p>
            </div>
          </div>
        </aside>

      </main>

      {/* Bottom Navigation - Mobile only */}
      <nav className="lg:hidden fixed bottom-6 inset-x-4 h-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200 dark:border-slate-800 rounded-[2rem] shadow-2xl flex items-center justify-around z-50 px-2 py-3 overflow-hidden">
        {[
          { id: 'home', label: 'ទំព័រដើម', icon: <Globe className="w-5 h-5" /> },
          { id: 'factory', label: 'Plus', icon: <Sparkles className="w-5 h-5" /> },
          { id: 'video-to-srt', label: 'វីដេអូទៅ SRT', icon: <FileText className="w-5 h-5" /> },
          { id: 'translator', label: 'Text Pro', icon: <Languages className="w-5 h-5" /> },
          { id: 'chat', label: 'Smart AI', icon: <MessageSquare className="w-5 h-5" /> },
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as any)}
            className={`flex flex-col items-center justify-center min-w-[64px] h-14 rounded-2xl transition-all duration-300 relative ${
              activeTab === item.id 
                ? 'text-blue-600 scale-110' 
                : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {activeTab === item.id && (
              <motion.div 
                layoutId="activeTabBg"
                className="absolute inset-0 bg-blue-50 dark:bg-blue-900/20 rounded-2xl z-0"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
            <div className="relative z-10 flex flex-col items-center">
              {item.icon}
              <span className="text-[10px] font-bold mt-1 whitespace-nowrap">{item.label}</span>
            </div>
            {activeTab === item.id && (
              <motion.div 
                layoutId="activeDot"
                className="w-1 h-1 bg-blue-600 rounded-full mt-0.5 absolute -bottom-1"
              />
            )}
          </button>
        ))}
      </nav>
    </div>
  );
}
