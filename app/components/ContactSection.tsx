"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowUpRight, CameraIcon } from "./ContactIcons";

const EMAIL = "suhailnisha970@gmail.com";

const socials = [
  { label: "GitHub", handle: "@suhail970", href: "https://github.com/suhail970" },
  { label: "LinkedIn", handle: "/in/suhail970", href: "https://www.linkedin.com/in/suhail970/" },
  { label: "LeetCode", handle: "@Abdul_Gafoor_Suhail970", href: "https://leetcode.com/u/Abdul_Gafoor_Suhail970/" },
];

type ChatMessage = {
  id: number;
  text: string;
  out: boolean;
};

export default function ContactSection() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typing, setTyping] = useState(false);
  const messagesRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(0);
  const replyTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const element = messagesRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [messages, typing]);

  useEffect(() => {
    return () => {
      if (replyTimer.current) window.clearTimeout(replyTimer.current);
    };
  }, []);

  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;

    idRef.current += 1;
    setMessages((current) => [...current, { id: idRef.current, text, out: true }]);
    setMessage("");
    setTyping(true);

    if (replyTimer.current) window.clearTimeout(replyTimer.current);
    replyTimer.current = window.setTimeout(() => {
      idRef.current += 1;
      setMessages((current) => [
        ...current,
        { id: idRef.current, text: "Got it. I'll get back to you within 48 hours.", out: false },
      ]);
      setTyping(false);
    }, 1100);
  };

  return (
    <section className="cf-contact" id="contact">
      <div className="cf-container">
        <div className="cf-contact__top">
          <CameraIcon className="cf-contact__icon" size={30} />
          <h2 className="cf-contact__title">
            WHAT&apos;S UP
            <span className="cf-serif">on the internet?</span>
          </h2>
          <p className="cf-contact__sub">
            I read every message. Tell me what you&apos;re building, what&apos;s blocked, and what
            the next frame should feel like.
          </p>
        </div>

        <div className="cf-contact__stage">
          <div className="cf-contact__left">
            <a className="cf-contact__email" href={`mailto:${EMAIL}`}>
              {EMAIL}
              <ArrowUpRight size={22} />
            </a>

            <div className="cf-contact__socials">
              {socials.map((social) => (
                <a
                  key={social.label}
                  className="cf-contact__social-row"
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {social.label}
                  <span className="cf-handle">{social.handle}</span>
                  <ArrowUpRight size={16} />
                </a>
              ))}
            </div>

            <div className="cf-contact__note">
              Based in Coimbatore, India · IST / UTC+5:30 · Usually replies within 48h
            </div>
          </div>

          <div className="cf-phone-wrap">
            <div className="cf-phone">
              <div className="cf-phone__notch" />
              <div className="cf-phone__screen">
                <div className="cf-phone__status">
                  <span>21:07</span>
                  <span>5G ▮▮▮</span>
                </div>
                <div className="cf-phone__chat-head">
                  <span className="cf-phone__avatar" aria-hidden="true">
                    S
                  </span>
                  <div>
                    <div className="cf-phone__chat-name">Suhail</div>
                    <div className="cf-phone__chat-status">Online — probably building</div>
                  </div>
                </div>
                <div className="cf-phone__messages" ref={messagesRef} aria-live="polite">
                  <span className="cf-bubble cf-bubble--system">Today · 21:04</span>
                  <span className="cf-bubble">Hey, you found the portfolio.</span>
                  <span className="cf-bubble cf-bubble--out">I have a project in mind.</span>
                  <span className="cf-bubble">Perfect. Tell me everything.</span>
                  {messages.map((item) => (
                    <span key={item.id} className={`cf-bubble${item.out ? " cf-bubble--out" : ""}`}>
                      {item.text}
                    </span>
                  ))}
                  {typing && (
                    <span className="cf-bubble cf-bubble--typing" aria-label="Suhail is typing">
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                  {messages.length === 0 && !message && (
                    <div className="cf-phone__cue" aria-hidden="true">
                      <span>type here</span>
                      <svg viewBox="0 0 64 44" fill="none">
                        <path d="M4 8c14-3 27 2 35 10 4 4 6 9 6 15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                        <path d="M37 27l8 7 7-9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  )}
                </div>
                <form className="cf-phone__input" onSubmit={sendMessage}>
                  <input
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Type your message"
                    aria-label="Type your message"
                    autoComplete="off"
                    maxLength={500}
                  />
                  <button
                    className="cf-phone__send"
                    type="submit"
                    aria-label="Send message"
                    disabled={!message.trim()}
                  >
                    <ArrowUpRight size={11} />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
