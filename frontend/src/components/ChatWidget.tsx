import { useNavigate, useLocation } from 'react-router-dom';
import { MessageSquareText } from 'lucide-react';

export default function ChatWidget() {
  const navigate = useNavigate();
  const location = useLocation();

  // Guard clause to make sure it doesn't render when on the chat page or admin pages
  if (!location || location.pathname === '/chat' || location.pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <button
      onClick={() => navigate('/chat')}
      className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 bg-gradient-to-tr from-blue-700 via-blue-600 to-indigo-600 hover:from-blue-600 hover:to-indigo-500 text-white p-2 sm:p-3.5 rounded-full shadow-2xl transition transform active:scale-95 z-50 flex items-center justify-center cursor-pointer border-2 border-white/30 w-10 h-10 min-[340px]:w-12 min-[340px]:h-12 sm:w-14 sm:h-14 animate-bot-float group"
      title="Ask Chat Tutor"
      aria-label="Open Chat Tutor"
    >
      <MessageSquareText className="w-5 h-5 sm:w-6 sm:h-6 group-hover:scale-110 transition-transform" />
    </button>
  );
}
