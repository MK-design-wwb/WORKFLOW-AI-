
import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Operation } from '@google/genai';
// Fix: Corrected import path for Icons.
import { VideoIcon, KeyIcon } from './icons/Icons';

// FIX: Made 'generatedVideos' and 'video' optional to match the SDK's response type.
type VideoOperation = Operation<{ generatedVideos?: { video?: { uri?: string } }[] }>;

const VideoGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState('');
  const [apiKeySelected, setApiKeySelected] = useState(false);

  const checkApiKey = async () => {
    if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      setApiKeySelected(hasKey);
      return hasKey;
    }
    // Fallback for environments where aistudio is not available, assume key is in env
    if (process.env.API_KEY) {
      setApiKeySelected(true);
      return true;
    }
    return false;
  };

  useEffect(() => {
    checkApiKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
      await window.aistudio.openSelectKey();
      // Assume success to avoid race conditions
      setApiKeySelected(true);
    } else {
      setError("API Key selection is not available in this environment.");
    }
  };

  const generateVideo = async () => {
    if (!prompt) {
      setError('Please enter a prompt.');
      return;
    }
    
    const hasKey = apiKeySelected || await checkApiKey();
    if (!hasKey) {
        await handleSelectKey();
        // After user interaction, we assume the key is selected for the next attempt.
        if (window.aistudio) setApiKeySelected(true);
        return;
    }

    setIsLoading(true);
    setVideoUrl('');
    setError('');
    setLoadingMessage('Initializing video generation...');

    try {
      if (!process.env.API_KEY) {
        throw new Error("API_KEY is not available. Please select one.");
      }
      // Create new instance to get latest key
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      setLoadingMessage('Sending request to the model... This may take a few minutes.');
      
      let operation: VideoOperation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '16:9'
        }
      });

      setLoadingMessage('Processing video... Please wait.');

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
        setLoadingMessage('Still working... Great things take time!');
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      if (operation.error) {
        // Fix: Cast 'operation.error' to 'any' to safely access the 'message' property.
        throw new Error((operation.error as any).message);
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        // Must append API key to download
        const finalUrl = `${downloadLink}&key=${process.env.API_KEY}`;
        const response = await fetch(finalUrl);
        if (!response.ok) {
            throw new Error(`Failed to fetch video: ${response.statusText}`);
        }
        const blob = await response.blob();
        setVideoUrl(URL.createObjectURL(blob));
      } else {
        throw new Error('Video generation completed, but no video URI was returned.');
      }

    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      if (errorMessage.includes("Requested entity was not found")) {
          setError("API Key is invalid or missing permission. Please select a valid key.");
          setApiKeySelected(false);
      } else {
          setError(errorMessage);
      }
      console.error(e);
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };
  
  if (!apiKeySelected) {
    return (
        <div className="text-center">
            <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Video Generation</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">Generate videos with Veo.</p>
            <div className="bg-yellow-100 dark:bg-yellow-900/50 border border-yellow-400 dark:border-yellow-700 text-yellow-800 dark:text-yellow-300 px-4 py-3 rounded-lg relative" role="alert">
                <strong className="font-bold">API Key Required! </strong>
                <span className="block sm:inline">Video generation requires you to select an API key with billing enabled.</span>
                <p className="text-sm mt-2">Read more about billing at <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline hover:text-yellow-600 dark:hover:text-yellow-100">ai.google.dev/gemini-api/docs/billing</a>.</p>
            </div>
            <button
                onClick={handleSelectKey}
                className="mt-6 inline-flex items-center gap-2 bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 transition-colors"
            >
                <KeyIcon /> Select API Key
            </button>
            {error && <div className="mt-4 text-red-400">{error}</div>}
        </div>
    );
  }

  return (
    <div>
      <div className="text-center mb-4">
        <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Video Generator</h2>
        <p className="text-gray-600 dark:text-gray-400">Bring your ideas to life with AI-powered video.</p>
      </div>
      
      <div className="flex flex-col gap-4">
        <div>
          <label htmlFor="video-prompt" className="block text-sm font-medium text-gray-300">Video Prompt</label>
          <textarea
            id="video-prompt"
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A cinematic shot of a futuristic city at sunset"
            className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
          />
        </div>
        
        <button
          onClick={generateVideo}
          disabled={isLoading || !prompt}
          className="w-full inline-flex justify-center items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-800 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Generating...' : 'Generate Video'}
          <VideoIcon />
        </button>

        {error && <div className="mt-2 text-center text-red-400">{error}</div>}

        {isLoading && (
          <div className="mt-4 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-400 mx-auto"></div>
            <p className="mt-2 text-gray-600 dark:text-gray-300">{loadingMessage}</p>
          </div>
        )}

        {videoUrl && (
          <div className="mt-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Generated Video:</h3>
            <video controls src={videoUrl} className="w-full rounded-lg" />
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoGenerator;