import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, MessageSquareText, Send, X } from "lucide-react";

import { LogoWithLabel } from "@/Components";
import Icon from "../assets/photos/homeIcon.svg?react";
import { BackButton, ChatBubble } from "@/features/chatbot";
import {
  answer,
  helpMessage,
  listingMeta,
  listingPrice,
  SUGGESTIONS,
} from "@/features/chatbot/lib/assistant";

let nextId = 1;
const makeMessage = (type, text, listings = []) => ({
  id: nextId++,
  type,
  text,
  listings,
});

const ListingResult = ({ listing }) => (
  <Link
    to={`/product-details/${listing.id}`}
    className="mb-2 flex items-center gap-3 rounded-xl bg-white p-2 last:mb-0 ring-1 ring-slate-200 transition hover:ring-[#4F46E5]/40 hover:shadow-sm"
  >
    <img
      src={listing.images?.[0] || "/Background1.png"}
      alt=""
      className="h-11 w-11 flex-shrink-0 rounded-lg object-cover"
    />
    <span className="min-w-0 flex-1">
      <span className="block truncate text-[13px] font-semibold text-slate-900">
        {listing.title}
      </span>
      <span className="block text-[11px] text-slate-500">{listingMeta(listing)}</span>
    </span>
    <span className="ml-auto whitespace-nowrap text-[12px] font-semibold text-[#4F46E5]">
      {listingPrice(listing)}
    </span>
  </Link>
);

const Chatbot = () => {
  const goBackPage = BackButton();
  const endRef = useRef(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(() => [makeMessage("bot", `${helpMessage()}`)]);

  const empty = messages.length === 1;

  useEffect(() => {
    if (messages.length < 2) return;
    endRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [messages]);

  const send = (text) => {
    const value = String(text ?? "").trim();
    if (!value) return;
    setMessages((current) => [...current, makeMessage("user", value)]);
    setInput("");
    const reply = answer(value);
    setMessages((current) => [...current, makeMessage("bot", reply.text, reply.listings)]);
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#0b0f2a]">
      {/* Background: one deep gradient, two soft glows and a faint dot grid.
          It gives the page depth instead of the flat black it used to sit on. */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(125%_125%_at_12%_0%,#3b3a94_0%,#241f5c_42%,#0b0f2a_100%)]" />
        <div className="absolute -left-24 top-4 h-72 w-72 rounded-full bg-[#6366f1]/30 blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[#a855f7]/20 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.5) 1px, transparent 0)",
            backgroundSize: "22px 22px",
          }}
        />
      </div>

      <div className="relative mx-auto flex h-full w-full max-w-5xl flex-col px-3 py-4 sm:px-6 sm:py-6">
        <div className="mb-3 flex shrink-0 items-center justify-end px-1">
          <button
            type="button"
            onClick={goBackPage}
            className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-[12px] font-medium text-white/80 backdrop-blur-sm transition hover:bg-white/20"
          >
            <X className="h-3.5 w-3.5" />
            Close
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-white/15 bg-white shadow-[0_30px_80px_-20px_rgba(2,6,23,0.7)] sm:rounded-3xl">
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-gradient-to-r from-white to-[#f6f5ff] px-4 py-3 sm:px-5 sm:py-4">
            <LogoWithLabel
              Icon={Icon}
              classIcon="w-8 sm:w-9"
              label="Hub Estate Assistant"
              classLabel="!text-[#312e81] !text-base sm:!text-lg !font-semibold"
            />
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Answers from the 50 listings on this site
            </span>
          </div>

          {/* Conversation: the only part that scrolls. Content is centred with
              my-auto rather than justify-center so a short window clips nothing
              behind the header - it simply starts at the top and scrolls. */}
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-[#f8fafc] px-3 py-4 sm:px-5">
            {empty ? (
              <div className="mx-auto my-auto flex w-full max-w-xl flex-col items-center text-center">
                <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[#eef0ff] text-[#4F46E5]">
                  <MessageSquareText className="h-6 w-6" />
                </span>
                <h1 className="text-[17px] font-semibold text-slate-900">
                  Ask about any of the 50 listings
                </h1>
                <p className="mt-1.5 max-w-sm whitespace-pre-line text-[12.5px] leading-relaxed text-slate-500">
                  {messages[0].text}
                </p>
                <div className="mt-5 grid w-full gap-2 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => send(suggestion)}
                      className="group flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left text-[12.5px] font-medium text-slate-700 transition hover:border-[#4F46E5]/40 hover:bg-[#f8f7ff] hover:text-[#312e81]"
                    >
                      {suggestion}
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:text-[#4F46E5]" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                {messages.map((message) => (
                  <ChatBubble
                    key={message.id}
                    type={message.type}
                    className={`!mb-2.5 !min-h-0 max-w-[88%] !text-[13px] !p-3 !rounded-2xl ${
                      message.type === "user"
                        ? "!w-fit ml-auto !bg-[#4F46E5] !text-white !rounded-br-md"
                        : "!w-auto !bg-white !text-slate-800 !rounded-bl-md ring-1 ring-slate-200"
                    }`}
                  >
                    <span className="whitespace-pre-line">{message.text}</span>
                    {message.listings.length > 0 && (
                      <div className="mt-2.5 text-left">
                        {message.listings.map((listing) => (
                          <ListingResult key={listing.id} listing={listing} />
                        ))}
                      </div>
                    )}
                  </ChatBubble>
                ))}
                <div ref={endRef} />
              </div>
            )}
          </div>

          {/* Composer: pinned under the conversation, never pushed off screen. */}
          <div className="shrink-0 border-t border-slate-200 bg-white px-3 py-3 sm:px-5 sm:py-4">
            {!empty && (
              <div className="mb-2.5 flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => send(suggestion)}
                    className="rounded-full border border-slate-200 px-2.5 py-1 text-[11.5px] font-medium text-[#4F46E5] transition hover:border-[#4F46E5]/40 hover:bg-[#f8f7ff]"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
            <form
              className="flex items-center gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                send(input);
              }}
            >
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                aria-label="Message"
                placeholder="Ask about a budget, a city, rent or buy..."
                className="h-11 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-[13px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#4F46E5]/50 focus:bg-white focus:ring-2 focus:ring-[#4F46E5]/15"
              />
              <button
                type="submit"
                className="flex h-11 items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 text-[13px] font-semibold text-white transition hover:bg-[#4338ca] active:scale-[0.98]"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
