import React from 'react';

const iconProps = {
  className: "w-6 h-6",
  strokeWidth: "1.5",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
};

export const ImageIcon = () => (
  <svg {...iconProps}><path d="M21.25 12.75a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0Z" /><path d="m5.25 15.25 4-4a1.5 1.5 0 0 1 2.122 0l4.499 4.5" /><path d="m14.25 12.25 1.5-1.5a1.5 1.5 0 0 1 2.122 0L21.25 14" /></svg>
);

export const ChatIcon = () => (
  <svg {...iconProps}><path d="M12.25 2.25a10 10 0 0 0-10 10V22l5.21-3.26a1.5 1.5 0 0 1 .94-.24h3.85a10 10 0 0 0 10-10 10 10 0 0 0-10-10Z" /></svg>
);

export const VideoIcon = () => (
  <svg {...iconProps}><path d="M15.25 11.25 8.75 7.75v7l6.5-3.5Z" /><path d="M2.25 6.75a2 2 0 0 1 2-2h15.5a2 2 0 0 1 2 2v10.5a2 2 0 0 1-2-2H4.25a2 2 0 0 1-2-2V6.75Z" /></svg>
);

export const MicIcon = () => (
    <svg {...iconProps}><path d="M12.25 5.75a3 3 0 0 0-3 3v4a3 3 0 0 0 6 0v-4a3 3 0 0 0-3-3Z" /><path d="M18.25 12.75a6 6 0 0 1-12 0" /><path d="M9.25 18.75v1.5a3 3 0 0 0 3 3v0a3 3 0 0 0 3-3v-1.5" /></svg>
);

export const SettingsIcon = () => (
    <svg {...iconProps}><path d="M19.25 12.75a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z" /><path d="M16.25 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z" /><path d="m12.25 1.75 1 2.5" /><path d="m5.91 5.41 1.76 1.77" /><path d="m2.25 12.75 2.5.001" /><path d="m5.91 20.09 1.76-1.77" /><path d="m12.25 23.75-1-2.5" /><path d="m18.59 20.09-1.76-1.77" /><path d="m22.25 12.75-2.5.001" /><path d="m18.59 5.41-1.76 1.77" /></svg>
);

export const UploadIcon = ({ className = "h-12 w-12 text-gray-400 dark:text-gray-500" }) => (
    <svg className={className} stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

export const SparklesIcon = () => (
    <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm6 5a1 1 0 011 1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0v-1H9a1 1 0 110-2h1V8a1 1 0 011-1zM5 12a1 1 0 011 1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM15 8a1 1 0 00-1-1h-1V6a1 1 0 00-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 001-1z" clipRule="evenodd" />
    </svg>
);

export const KeyIcon = () => (
    <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L4.257 19.743A1 1 0 013 19.172V17a1 1 0 01.553-.894L10 13.5v-1.5a1 1 0 011-1h2.5a6 6 0 014.5-4.5zM12 8a4 4 0 118 0 4 4 0 01-8 0z" clipRule="evenodd" />
    </svg>
);

export const StopIcon = () => (
    <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1zm4 0a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
);

export const MoonIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
);

export const SunIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
);

export const AttachmentIcon = () => (
    <svg {...iconProps} strokeWidth="1.5" ><path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.75v3.75a3 3 0 01-3 3h-9a3 3 0 01-3-3v-9a3 3 0 013-3h3.75m.75 1.5H7.5a2.25 2.25 0 00-2.25 2.25v9a2.25 2.25 0 002.25 2.25h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25H15M12 1.5v9m-4.5-4.5l4.5 4.5 4.5-4.5" /></svg>
);

export const CloseIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
);

export const CrownIcon = ({ className = "w-5 h-5 text-yellow-500" }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
        <path d="M11.988 3.002a1 1 0 00-2 0l-1.03 2.063-2.281.33a1 1 0 00-.555 1.705l1.65 1.608-.39 2.272a1 1 0 001.45 1.054L10 10.86l2.035 1.07a1 1 0 001.45-1.054l-.39-2.272 1.65-1.608a1 1 0 00-.555-1.705l-2.281-.33L11.988 3.002z" />
    </svg>
);

export const PlusIcon = () => (
  <svg {...iconProps} className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
);

export const TrashIcon = () => (
  <svg {...iconProps} className="w-4 h-4" stroke="currentColor" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
);