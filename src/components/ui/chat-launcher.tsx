import { lazy, Suspense, useState } from 'react';
import { brandText } from './brand-wordmark';
import { cn } from '@/lib/utils';

const ClinicalChatbot = lazy(() => import('./clinical-chatbot'));

export default function ChatLauncher() {
  const [opened, setOpened] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  return <>
      {/* --- Floating Launcher Button (matches user's screenshot layout) --- */}
      <button
        onClick={() => { setOpened(true); setIsOpen(!isOpen); }}
        aria-expanded={isOpen}
        className={cn(
          "whatsapp group cursor-pointer transition-all duration-300 select-none shadow-md hover:shadow-lg",
          isOpen ? "bg-[#073763] text-white border-[#073763]" : "bg-white text-[#073763] hover:border-[#073763]"
        )}
        aria-label="Toggle SPARK-DV Clinical Chatbot"
        title="Chat with SPARK-DV"
        style={{
          borderRadius: "8px",
        }}
      >
        <span
          className={cn(
            "wa-dot transition-transform duration-300",
            isOpen ? "bg-emerald-400 scale-110" : "bg-[#1fa778]"
          )}
        />
        <span className="font-semibold tracking-tight text-xs sm:text-sm">
          {brandText(isOpen ? "Close Assistant" : "Chat with SPARK-DV")}
        </span>
      </button>

    {opened && <Suspense fallback={null}><ClinicalChatbot isOpen={isOpen} setIsOpen={setIsOpen} /></Suspense>}
  </>;
}
