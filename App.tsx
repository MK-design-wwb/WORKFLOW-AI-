
import React, { useState } from 'react';
import ImageAnalyzer from './components/ImageAnalyzer';
// Fix: Corrected import path.
import ChatBot from './components/ChatBot';
import VideoGenerator from './components/VideoGenerator';
import VoiceAssistant from './components/VoiceAssistant';
// Fix: Corrected import path.
import Settings from './components/Settings';
// Fix: Corrected import path.
import { ImageIcon, ChatIcon, VideoIcon, MicIcon, SettingsIcon } from './components/icons/Icons';
import { useAuth } from './contexts/AuthContext';
import LoginScreen from './components/auth/LoginScreen';

type Tab = 'image' | 'chat' | 'video' | 'voice' | 'settings';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('chat');
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'image':
        return <ImageAnalyzer />;
      case 'chat':
        return <ChatBot />;
      case 'video':
        return <VideoGenerator />;
      case 'voice':
        return <VoiceAssistant />;
      case 'settings':
        return <Settings />;
      default:
        return <ChatBot />;
    }
  };

  const TabButton = ({ tab, label, icon }: { tab: Tab, label: string, icon: React.ReactNode }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`flex-1 flex flex-col items-center justify-center p-2 rounded-lg transition-colors duration-200 ${
        activeTab === tab 
          ? 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white' 
          : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
      }`}
    >
      {icon}
      <span className="text-xs mt-1">{label}</span>
    </button>
  );

  return (
    <div className="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen font-sans transition-colors duration-300">
      <div className="container mx-auto p-4 max-w-4xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            WORKFLOW AI
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Your intelligent assistant for seamless productivity.</p>
        </header>

        <main className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-2xl transition-colors duration-300">
          <div className="mb-6">
            <nav className="flex space-x-2 bg-gray-100 dark:bg-gray-900/50 p-2 rounded-xl transition-colors duration-300">
              <TabButton tab="image" label="Image" icon={<ImageIcon />} />
              <TabButton tab="chat" label="Chat" icon={<ChatIcon />} />
              <TabButton tab="video" label="Video" icon={<VideoIcon />} />
              <TabButton tab="voice" label="Voice" icon={<MicIcon />} />
              <TabButton tab="settings" label="Settings" icon={<SettingsIcon />} />
            </nav>
          </div>
          {renderContent()}
        </main>

        <footer className="text-center mt-8 text-gray-600 dark:text-gray-500 text-sm">
          <p>Powered by Google Gemini API</p>
        </footer>
      </div>
    </div>
  );
};

export default App;