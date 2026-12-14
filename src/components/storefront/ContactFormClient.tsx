"use client";

import React, { useState } from "react";

export function ContactFormClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setFeedback("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Unable to send message.");
        return;
      }
      setStatus("success");
      setFeedback(data.message || "Message received.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setStatus("error");
      setFeedback("Network error. Please try again.");
    }
  };

  const inputCls =
    "mt-1 w-full rounded-[10px] border border-[#C9C9C9] bg-[#FFFFFF] px-3.5 py-2.5 text-base text-[#0F0F0F] focus:border-[#0F0F0F] focus:outline-none sm:text-[14px]";

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-[12px] font-medium text-[#0F0F0F]/70">
            Name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="block text-[12px] font-medium text-[#0F0F0F]/70">
            Email
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="block text-[12px] font-medium text-[#0F0F0F]/70">
          Subject
        </label>
        <input
          id="contact-subject"
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className={inputCls}
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-[12px] font-medium text-[#0F0F0F]/70">
          Message
        </label>
        <textarea
          id="contact-message"
          rows={5}
          required
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={inputCls}
        />
      </div>

      <button
        type="submit"
        disabled={status === "submitting"}
        className="rounded-[16px] bg-[#6784FE] px-6 py-3 text-[14.5px] font-medium text-[#FFFFFF] hover:bg-[#5570E0] disabled:opacity-60"
      >
        {status === "submitting" ? "Sending..." : "Send message"}
      </button>

      {feedback && (
        <p
          role="status"
          className={`text-sm ${status === "error" ? "text-[#D93421]" : "text-[#6784FE]"}`}
        >
          {feedback}
        </p>
      )}
    </form>
  );
}
