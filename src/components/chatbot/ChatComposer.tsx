"use client";

import type { RefObject } from "react";
import { ArrowUp, Mic, Square } from "lucide-react";

interface Props {
  inputRef: RefObject<HTMLTextAreaElement>;
  input: string;
  setInput: (value: string) => void;
  send: (raw: string) => void;
  listening: boolean;
  waiting: boolean;
  voiceSupported: boolean;
  toggleListening: () => void;
}

export default function ChatComposer({ inputRef, input, setInput, send, listening, waiting, voiceSupported, toggleListening }: Props) {
  return (
    <>
      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="px-4 pb-3 pt-2"
      >
        <div className="rounded-[22px] bg-white dark:bg-[#30302E] border border-[#E2DDD1] dark:border-[#45453F] shadow-[0_2px_10px_-4px_rgba(31,30,29,0.12)] focus-within:border-[#D97757]/60 transition-colors">
          <textarea
            ref={inputRef}
            value={input}
            rows={1}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(input);
              }
            }}
            maxLength={500}
            placeholder={listening ? "Listening…" : "Ask about projects, skills, experience…"}
            aria-label="Your question"
            className="block w-full resize-none bg-transparent px-4 pt-3.5 pb-1 text-base sm:text-[15px] leading-relaxed placeholder:text-[#9A968C] focus:outline-none"
          />
          <div className="flex items-center justify-end gap-1.5 px-2.5 pb-2.5">
            {voiceSupported && (
              <button
                type="button"
                onClick={toggleListening}
                disabled={waiting}
                aria-label={listening ? "Stop voice input" : "Ask with your voice"}
                aria-pressed={listening}
                title={listening ? "Stop voice input" : "Ask with your voice"}
                className={`p-2 rounded-xl transition-colors disabled:opacity-40 ${listening ? "bg-rose-500 text-white animate-pulse" : "text-[#6B6860] dark:text-[#A3A097] hover:text-[#1F1E1D] dark:hover:text-white hover:bg-[#F0EEE6] dark:hover:bg-[#393937]"}`}
              >
                {listening ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            )}
            <button
              type="submit"
              disabled={!input.trim() || waiting}
              aria-label="Send"
              className="p-2 rounded-xl bg-[#D97757] hover:bg-[#C6613F] text-white disabled:bg-[#E8D5CC] dark:disabled:bg-[#4A3F3A] disabled:text-white/80 transition-colors"
            >
              <ArrowUp className="w-4 h-4" strokeWidth={2.5} />
            </button>
          </div>
        </div>
        <p className="mt-2 text-center text-[11px] text-[#9A968C]">Answers come from Nilay&apos;s portfolio content.</p>
      </form>
    </>
  );
}
