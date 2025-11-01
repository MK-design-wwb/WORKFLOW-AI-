
import React, { useState, useRef, useEffect } from 'react';
// FIX: The 'LiveSession' type is not exported from the library.
import { GoogleGenAI, LiveServerMessage, Modality, Blob as GenAI_Blob } from '@google/genai';
import { decode, encode, decodeAudioData } from '../utils/audioUtils';
// Fix: Corrected import path for Icons.
import { MicIcon, StopIcon } from './icons/Icons';

const VoiceAssistant: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string>('');
  const [status, setStatus] = useState('Idle. Press Start to talk.');

  // FIX: The 'LiveSession' type is not exported. Replaced with 'any'.
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const outputNodeRef = useRef<GainNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const startConversation = async () => {
    setIsRecording(true);
    setError('');
    setStatus('Connecting to Gemini...');

    try {
      if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      // Setup output audio
      if (!outputAudioContextRef.current || outputAudioContextRef.current.state === 'closed') {
        // FIX: Cast window to 'any' to access 'webkitAudioContext' for browser compatibility.
        outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        outputNodeRef.current = outputAudioContextRef.current.createGain();
        outputNodeRef.current.connect(outputAudioContextRef.current.destination);
      }
      nextStartTimeRef.current = 0;
      sourcesRef.current = new Set();
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: async () => {
            setStatus('Connected. You can start talking now.');
            // Setup input audio
            // FIX: Cast window to 'any' to access 'webkitAudioContext' for browser compatibility.
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            mediaStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            mediaStreamSourceRef.current = audioContextRef.current.createMediaStreamSource(mediaStreamRef.current);
            scriptProcessorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);

            scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            mediaStreamSourceRef.current.connect(scriptProcessorRef.current);
            scriptProcessorRef.current.connect(audioContextRef.current.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64EncodedAudioString = message.serverContent?.modelTurn?.parts[0]?.inlineData.data;
            if (base64EncodedAudioString && outputAudioContextRef.current && outputNodeRef.current) {
                const outputAudioContext = outputAudioContextRef.current;
                const outputNode = outputNodeRef.current;

                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContext.currentTime);
                const audioBuffer = await decodeAudioData(decode(base64EncodedAudioString), outputAudioContext, 24000, 1);
                
                const source = outputAudioContext.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outputNode);
                source.addEventListener('ended', () => {
                    sourcesRef.current.delete(source);
                });
                
                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += audioBuffer.duration;
                sourcesRef.current.add(source);
            }

            const interrupted = message.serverContent?.interrupted;
            if (interrupted) {
                for (const source of sourcesRef.current.values()) {
                    source.stop();
                    sourcesRef.current.delete(source);
                }
                nextStartTimeRef.current = 0;
            }
          },
          onerror: (e: ErrorEvent) => {
            setError(`An error occurred: ${e.message}`);
            console.error(e);
            stopConversation();
          },
          onclose: (e: CloseEvent) => {
            setStatus('Connection closed.');
            stopConversation(false); // don't try to close session again
          },
        },
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
            },
            systemInstruction: 'You are a friendly and helpful voice assistant.',
        },
      });
      sessionPromiseRef.current = sessionPromise;

    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'Failed to start conversation.';
      setError(errorMessage);
      console.error(e);
      setIsRecording(false);
      setStatus('Error.');
    }
  };

  const stopConversation = async (closeSession = true) => {
    if (closeSession && sessionPromiseRef.current) {
        try {
            const session = await sessionPromiseRef.current;
            session.close();
        } catch (e) {
            console.error("Error closing session:", e);
        }
    }
    
    // Stop microphone
    if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
        mediaStreamRef.current = null;
    }
    if (scriptProcessorRef.current) {
        scriptProcessorRef.current.disconnect();
        scriptProcessorRef.current = null;
    }
    if (mediaStreamSourceRef.current) {
        mediaStreamSourceRef.current.disconnect();
        mediaStreamSourceRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(console.error);
        audioContextRef.current = null;
    }

    // Stop playback
    if (sourcesRef.current) {
      sourcesRef.current.forEach(source => source.stop());
      sourcesRef.current.clear();
    }
    nextStartTimeRef.current = 0;

    sessionPromiseRef.current = null;
    setIsRecording(false);
    setStatus('Idle. Press Start to talk.');
  };
  
  const createBlob = (data: Float32Array): GenAI_Blob => {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
        int16[i] = data[i] * 32768;
    }
    return {
        data: encode(new Uint8Array(int16.buffer)),
        mimeType: 'audio/pcm;rate=16000',
    };
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopConversation();
      if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
        outputAudioContextRef.current.close().catch(console.error);
      }
    };
  }, []);

  return (
    <div className="text-center">
      <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-violet-500">Voice Assistant</h2>
      <p className="text-gray-600 dark:text-gray-400 mb-6">Have a real-time conversation with Gemini.</p>

      <div className="flex justify-center items-center gap-4">
        {!isRecording ? (
          <button onClick={startConversation} className="bg-green-600 text-white p-4 rounded-full hover:bg-green-700 transition-colors flex items-center gap-2">
            <MicIcon /> Start Conversation
          </button>
        ) : (
          <button onClick={() => stopConversation()} className="bg-red-600 text-white p-4 rounded-full hover:bg-red-700 transition-colors flex items-center gap-2">
            <StopIcon /> Stop Conversation
          </button>
        )}
      </div>

      <div className="mt-4 p-4 bg-gray-100 dark:bg-gray-900/50 rounded-lg min-h-[50px] flex items-center justify-center">
        <p className="text-gray-700 dark:text-gray-300">{status}</p>
      </div>

      {error && <div className="mt-4 text-red-400">{error}</div>}
    </div>
  );
};

export default VoiceAssistant;