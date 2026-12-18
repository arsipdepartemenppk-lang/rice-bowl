import { WA_NUMBER } from '../data/store';

export function FloatingWhatsApp() {
  return (
    <a
      href={`https://wa.me/${WA_NUMBER}?text=Halo%20Rise%20bowl%20Syifaudin%2C%20saya%20mau%20tanya%20jadwal%20PO%20rice%20bowl.`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-30 w-12 h-12 sm:w-auto sm:h-12 sm:px-4 rounded-full bg-leaf hover:bg-[#4E7727] text-white shadow-warm flex items-center justify-center gap-2 transition-transform hover:scale-[1.03] active:scale-[0.98]"
      aria-label="Chat WhatsApp Rise bowl Syifaudin"
    >
      <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12.04 2a9.9 9.9 0 00-8.44 15.07L2.5 21.5l4.56-1.08A9.9 9.9 0 1012.04 2zm0 18.08a8.12 8.12 0 01-4.14-1.13l-.3-.18-2.71.64.66-2.64-.2-.31a8.15 8.15 0 116.69 3.62zm4.47-6.11c-.24-.12-1.45-.72-1.67-.8s-.39-.12-.55.12-.63.8-.78.96-.29.18-.53.06a6.65 6.65 0 01-1.95-1.2 7.3 7.3 0 01-1.35-1.68c-.14-.24-.01-.37.1-.49s.24-.29.36-.43a1.6 1.6 0 00.24-.4.45.45 0 00-.02-.43c-.06-.12-.55-1.32-.75-1.81-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 00-.65.31 2.74 2.74 0 00-.85 2.04 4.77 4.77 0 001 2.53 10.9 10.9 0 004.18 3.7c.58.25 1.04.4 1.39.51a3.35 3.35 0 001.53.1 2.5 2.5 0 001.64-1.16 2 2 0 00.14-1.16c-.06-.1-.22-.16-.47-.28z" />
      </svg>
      <span className="hidden sm:inline text-sm font-bold">Chat WA</span>
    </a>
  );
}
