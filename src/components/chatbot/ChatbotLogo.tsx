export const CHATBOT_LABEL = "Nilay's assistant";

/**
 * The assistant's logo: a chat bubble with a spark, drawn as SVG so it stays
 * sharp at any size and needs no image request. Teal in light, amber in dark.
 */
export default function ChatbotLogo({ size, className = "" }: { size: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role="img"
      aria-label={CHATBOT_LABEL}
      className={`inline-block shrink-0 select-none ${className}`}
    >
      <path
        className="fill-[#0F766E] dark:fill-[#F59E0B]"
        d="M32 5C16.5 5 4 15.6 4 29c0 6 2.5 11.5 6.800 15.6L8.500 57.200c-.3 1.600 1.3 2.800 2.800 2L23.600 52c2.700.7 5.500 1 8.400 1 15.500 0 28-10.700 28-24S47.500 5 32 5Z"
      />
      <path
        className="fill-white dark:fill-[#0B0F14]"
        d="M29 15c1.700 8.500 5.500 12.300 14 14-8.500 1.700-12.300 5.500-14 14-1.700-8.500-5.500-12.300-14-14 8.500-1.700 12.300-5.500 14-14ZM45 14c.7 3.300 2.200 4.800 5.500 5.500-3.300.7-4.8 2.200-5.500 5.500-.7-3.300-2.200-4.800-5.500-5.500 3.300-.7 4.800-2.200 5.500-5.500Z"
      />
    </svg>
  );
}
