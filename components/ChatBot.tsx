import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, GenerateContentResponse, Modality } from '@google/genai';
// FIX: Added missing ChatIcon import.
import { SparklesIcon, AttachmentIcon, CloseIcon, CrownIcon, PlusIcon, TrashIcon, ChatIcon } from './icons/Icons';
import { Message } from '../types';
import { useAuth } from '../contexts/AuthContext';

const ChatBot: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatHistory, setChatHistory] = useState<Message[][]>([]);
  const [currentChatIndex, setCurrentChatIndex] = useState<number | null>(null);
  
  const [input, setInput] = useState<string>('');
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const { isPremium } = useAuth();
  
  const messagesEndRef = useRef<null | HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load history from local storage on initial render
  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('chatHistory');
      if (storedHistory) {
        setChatHistory(JSON.parse(storedHistory));
      }
    } catch (e) {
      console.error("Failed to parse chat history from localStorage", e);
    }
  }, []);

  // Save history to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
  }, [chatHistory]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setFilePreview(URL.createObjectURL(selectedFile));
    }
  };

  const removeFile = () => {
    setFile(null);
    setFilePreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
      reader.readAsDataURL(file);
    });
    return {
      inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
    };
  };

  const handleSendMessage = async () => {
    if (!input.trim() && !file) return;

    const userMessage: Message = { 
      role: 'user', 
      text: input,
      ...(file && { file: { preview: filePreview, data: file }})
    };
    
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    
    setInput('');
    removeFile();
    setIsLoading(true);
    setError('');

    let newHistory = [...chatHistory];
    let chatIndex = currentChatIndex;

    if (chatIndex === null) {
      // This is a new chat
      newHistory = [updatedMessages, ...newHistory];
      chatIndex = 0;
    } else {
      // This is an existing chat
      newHistory[chatIndex] = updatedMessages;
    }
    
    setChatHistory(newHistory);
    setCurrentChatIndex(chatIndex);

    try {
       if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      let modelMessage: Message | null = null;
      
      // Image Generation Command
      if (input.trim().startsWith('/generate ')) {
        const generationPrompt = input.trim().substring(10);
        const model = isPremium ? 'imagen-4.0-generate-001' : 'gemini-2.5-flash-image';
        
        let imageUrl = '';
        if (isPremium) {
           const response = await ai.models.generateImages({
              model,
              prompt: generationPrompt,
              config: { numberOfImages: 1, outputMimeType: 'image/jpeg' },
          });
          const base64ImageBytes = response.generatedImages[0].image.imageBytes;
          imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
        } else {
           const response = await ai.models.generateContent({
            model,
            contents: { parts: [{ text: generationPrompt }] },
            config: { responseModalities: [Modality.IMAGE] },
          });
          const part = response.candidates[0].content.parts[0];
          if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          }
        }

        if (imageUrl) {
          modelMessage = { role: 'model', text: `Here is the generated image for: "${generationPrompt}"`, imageUrl };
        } else {
          throw new Error('Image generation failed to produce an image.');
        }

      // Multi-modal Chat (Text + Image)
      } else if (file) {
        const imagePart = await fileToGenerativePart(file);
        const textPart = { text: input };
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: { parts: [imagePart, textPart] },
        });
        modelMessage = { role: 'model', text: response.text };
        
      // Standard Text Chat
      } else {
         const chat = ai.chats.create({ model: 'gemini-2.5-flash' });
         const response: GenerateContentResponse = await chat.sendMessage({ message: input });
         modelMessage = { role: 'model', text: response.text };
      }

      if (modelMessage) {
        const finalMessages = [...updatedMessages, modelMessage];
        setMessages(finalMessages);
        const finalHistory = [...newHistory];
        finalHistory[chatIndex] = finalMessages;
        setChatHistory(finalHistory);
      }

    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(errorMessage);
      const modelError: Message = {role: 'model', text: `Sorry, I encountered an error: ${errorMessage}`};
      const finalMessages = [...updatedMessages, modelError];
      setMessages(finalMessages);
      const finalHistory = [...newHistory];
      finalHistory[chatIndex] = finalMessages;
      setChatHistory(finalHistory);
    } finally {
      setIsLoading(false);
    }
  };
  
  const startNewChat = () => {
    setCurrentChatIndex(null);
    setMessages([]);
    setError('');
  };

  const loadChat = (index: number) => {
    setCurrentChatIndex(index);
    setMessages(chatHistory[index]);
    setError('');
  };

  const deleteChat = (index: number) => {
    const updatedHistory = chatHistory.filter((_, i) => i !== index);
    setChatHistory(updatedHistory);
    if (currentChatIndex === index || currentChatIndex === null || updatedHistory.length === 0) {
      startNewChat();
    } else if (currentChatIndex > index) {
      setCurrentChatIndex(currentChatIndex - 1);
    }
  };

  const isGeneratingImage = input.trim().startsWith('/generate ');

  return (
    <div>
      <div className="text-center mb-4">
        <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-teal-500">Chat Bot</h2>
        <p className="text-gray-600 dark:text-gray-400">Talk, upload images, or use <code className="bg-gray-200 dark:bg-gray-700 p-1 rounded-md text-sm">/generate</code> to create.</p>
      </div>
      
      <div className="flex h-[600px] gap-4">
        {/* History Panel */}
        <div className="w-1/3 flex flex-col bg-gray-100 dark:bg-gray-900/50 rounded-lg p-2">
            <button
                onClick={startNewChat}
                className="flex items-center justify-center gap-2 w-full px-4 py-2 mb-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
            >
                <PlusIcon /> New Chat
            </button>
            <div className="flex-1 overflow-y-auto">
                <ul className="space-y-1">
                    {chatHistory.map((chat, index) => (
                        <li key={index}>
                           <button onClick={() => loadChat(index)} className={`w-full text-left p-2 rounded-md transition-colors duration-200 flex justify-between items-center group ${currentChatIndex === index ? 'bg-indigo-100 dark:bg-indigo-900/50' : 'hover:bg-gray-200 dark:hover:bg-gray-800'}`}>
                               <p className="text-sm truncate text-gray-700 dark:text-gray-300">{chat[0]?.text || 'New Chat'}</p>
                               <span onClick={(e) => { e.stopPropagation(); deleteChat(index); }} className="p-1 rounded-full text-gray-400 dark:text-gray-500 opacity-0 group-hover:opacity-100 hover:bg-gray-300 dark:hover:bg-gray-700">
                                   <TrashIcon />
                               </span>
                           </button>
                        </li>
                    ))}
                </ul>
            </div>
        </div>

        {/* Chat Window */}
        <div className="w-2/3 flex flex-col">
          <div className="flex-1 overflow-y-auto p-4 bg-gray-100 dark:bg-gray-900/50 rounded-lg space-y-4">
            {messages.length === 0 && !isLoading && (
              <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 dark:text-gray-400">
                <ChatIcon />
                <p className="mt-2">Start a new conversation!</p>
              </div>
            )}
            {messages.map((msg, index) => (
              <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-xl ${msg.role === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white'}`}>
                  {msg.file && <img src={msg.file.preview} alt="user upload" className="rounded-lg mb-2 max-h-48" />}
                  {msg.imageUrl && <img src={msg.imageUrl} alt="generated" className="rounded-lg mb-2" />}
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}
            {isLoading && (
                <div className="flex justify-start">
                    <div className="max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-xl bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white">
                        <div className="flex items-center justify-center">
                            <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse mx-1"></div>
                            <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse mx-1 delay-150"></div>
                            <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse mx-1 delay-300"></div>
                        </div>
                    </div>
                </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          
          {filePreview && (
            <div className="mt-2 p-2 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img src={filePreview} alt="preview" className="h-10 w-10 object-cover rounded"/>
                <span className="text-sm text-gray-700 dark:text-gray-300 truncate max-w-xs">{file?.name}</span>
              </div>
              <button onClick={removeFile} className="p-1 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600">
                <CloseIcon />
              </button>
            </div>
          )}

          <div className="mt-4 flex gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600"
                aria-label="Attach file"
              >
                <AttachmentIcon />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*"
              />
              <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleSendMessage()}
                  placeholder="Type your message or /generate..."
                  className="flex-1 block w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
              <button
                  onClick={handleSendMessage}
                  disabled={isLoading || (!input.trim() && !file)}
                  className="inline-flex justify-center items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-900 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                  Send
                  {isGeneratingImage && isPremium ? <CrownIcon /> : <SparklesIcon />}
              </button>
          </div>
          {error && !isLoading && <div className="mt-2 text-center text-red-400">{error}</div>}
        </div>
      </div>
    </div>
  );
};

export default ChatBot;