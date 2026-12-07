import  { useEffect, useRef, useState } from "react";
import { Bot, Send, X } from "lucide-react";
import axios from "axios";
import gsap from "gsap";
import "../styles/Chatbot.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://greenkart-0vx4.onrender.com";

const QUICK_PROMPTS = [
  "How fast is delivery?",
  "What categories do you have?",
  "How do cart and checkout work?",
];

const INITIAL_MESSAGES = [
  {
    sender: "bot",
    text: "Hi! I'm the GreenKart Assistant. Ask me anything about products, categories, or delivery.",
  },
];

const Chatbot = () => {
  const widgetRef = useRef(null);
  const windowRef = useRef(null);
  const bottomRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || !widgetRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".gk-chat__fab",
        { opacity: 0, y: 14, scale: 0.92 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.42,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
    }, widgetRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!open) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || !windowRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        windowRef.current,
        { opacity: 0, y: 14, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.32,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
    }, widgetRef);

    return () => ctx.revert();
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  const sendMessage = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || loading) return;

    const nextMessages = [...messages, { sender: "user", text: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const { data } = await axios.post(
        `${API_BASE_URL}/api/chat`,
        {
          message: trimmed,
          history: nextMessages.slice(0, -1),
        },
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      if (!data?.reply) {
        throw new Error(data?.error || "Empty reply");
      }

      setMessages((prev) => [...prev, { sender: "bot", text: data.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Couldn't get a response right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div ref={widgetRef} className="gk-chat">
      {open && (
        <div
          ref={windowRef}
          className="gk-chat__window"
          role="dialog"
          aria-label="GreenKart Assistant"
        >
          <div className="gk-chat__header">
            <div className="gk-chat__brand">
              <div className="gk-chat__avatar" aria-hidden="true">
                <Bot size={18} />
              </div>
              <div>
                <h4>GreenKart Assistant</h4>
                <span>Online • Instant Help</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
            >
              <X size={18} />
            </button>
          </div>

          <div className="gk-chat__body">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`gk-chat__msg gk-chat__msg--${msg.sender}`}
              >
                {msg.text}
              </div>
            ))}

            {loading && (
              <div className="gk-chat__msg gk-chat__msg--bot gk-chat__typing">
                Typing...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {messages.length === 1 && (
            <div className="gk-chat__chips">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <form className="gk-chat__form" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Ask about products or orders..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="gk-chat__fab"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Toggle Chatbot"
      >
        {open ? (
          <X size={22} />
        ) : (
          <Bot size={24} className="gk-chat__bot-icon" />
        )}
      </button>
    </div>
  );
};

export default Chatbot;