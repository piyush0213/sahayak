"use client";

import { useState, useRef, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Send, Mic, MicOff, Loader2, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import type { ChatMessage } from "@/lib/types";

export default function ChatPanel() {
  const { profile, eligibleSchemes, trackedApplications, chatHistory, addChatMessage } = useAppStore();
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  // Web Speech API setup
  const toggleVoice = () => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      toast.error("Voice input not supported in this browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-IN";

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => prev + transcript);
      toast.success("🎤 Voice captured!");
    };

    recognition.onerror = () => {
      setIsListening(false);
      toast.error("Voice input error. Please try again.");
    };

    recognition.onend = () => setIsListening(false);

    recognition.start();
    recognitionRef.current = recognition;
    setIsListening(true);
    toast.info("🎤 Listening... Speak now.");
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };
    addChatMessage(userMsg);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg.content,
          profile,
          eligibleSchemes,
          trackedApplications,
        }),
      });
      const result = await res.json();
      if (result.success) {
        const assistantMsg: ChatMessage = {
          id: `msg-${Date.now()}`,
          role: "assistant",
          content: result.data.message,
          agentBadge: result.data.agentBadge || "🤝 SAHAYAK",
          timestamp: new Date().toISOString(),
        };
        addChatMessage(assistantMsg);
      }
    } catch {
      addChatMessage({
        id: `msg-${Date.now()}`,
        role: "assistant",
        content: "Sorry, I'm having trouble connecting. Please try again in a moment!",
        agentBadge: "🤝 SAHAYAK",
        timestamp: new Date().toISOString(),
      });
    }
    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <Card className="bento-card shadow-sm border border-slate-200 overflow-hidden bg-white">
      <CardContent className="p-0">
        {/* Chat Header */}
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center text-white text-lg shadow-sm border border-slate-700">स</div>
            <div>
              <h3 className="font-bold text-slate-900 leading-none mb-1">SAHAYAK SWARM</h3>
              <p className="text-[11px] text-slate-500 font-medium">Official Government AI Assistant</p>
            </div>
            <Badge className="agent-badge agent-badge-orchestrator ml-auto shadow-sm">🤝 Orchestrator</Badge>
          </div>
        </div>

        {/* Messages */}
        <div className="h-[450px] overflow-y-auto p-5 space-y-5 bg-white">
          {chatHistory.length === 0 && (
            <div className="text-center py-16 px-4">
              <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="h-8 w-8 text-blue-600/50" />
              </div>
              <p className="text-slate-900 font-semibold mb-1">How can we assist you?</p>
              <p className="text-sm text-slate-500 max-w-xs mx-auto mb-6">Ask about scheme eligibility, documentation requirements, or track your official applications.</p>
              <div className="flex flex-col sm:flex-row gap-2 justify-center">
                {["Check my eligibility", "What documents do I need?", "Track my application"].map((q) => (
                  <Button key={q} variant="outline" size="sm" className="text-xs border-slate-200 text-slate-600 hover:text-blue-700 hover:bg-blue-50 hover:border-blue-200 transition-colors" onClick={() => { setInput(q); }}>
                    {q}
                  </Button>
                ))}
              </div>
            </div>
          )}
          {chatHistory.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm border ${msg.role === "user" ? "bg-blue-700 text-white border-blue-800 rounded-br-sm" : "bg-slate-50 text-slate-800 border-slate-200 rounded-bl-sm"}`}>
                {msg.agentBadge && (
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-70 block mb-1.5 flex items-center gap-1">{msg.agentBadge}</span>
                )}
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-2.5 shadow-sm">
                <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                <span className="text-sm text-slate-500 font-medium tracking-wide">Processing query...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-slate-100 bg-white">
          <div className="flex gap-2 items-end relative">
            <Button variant="outline" size="icon" onClick={toggleVoice} className={`h-12 w-12 rounded-full shrink-0 transition-colors ${isListening ? "bg-red-50 border-red-200 text-red-600 animate-pulse" : "border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}>
              {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </Button>
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question..."
              className="min-h-[48px] max-h-[120px] resize-none bg-slate-50 border-slate-200 focus-visible:ring-blue-600 py-3 px-4 rounded-2xl text-sm"
              rows={1}
            />
            <Button onClick={sendMessage} disabled={isLoading || !input.trim()} className="h-12 w-12 rounded-full shrink-0 bg-blue-700 hover:bg-blue-800 text-white shadow-sm transition-transform active:scale-95 disabled:opacity-50">
              <Send className="h-4 w-4 ml-0.5" />
            </Button>
          </div>
          <p className="text-[10px] text-slate-400 mt-3 text-center font-medium uppercase tracking-wider">
            🎤 Voice interface enabled (English) • Secure connection
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
