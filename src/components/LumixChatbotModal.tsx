/**
 * [FRONT-END MÓVIL - Expo/React Native & WEB]
 * Ruta: src/components/LumixChatbotModal.tsx
 *
 * MÓDULO E: Chatbot Socioemocional con la Mascota Virtual "Lumix"
 * - Contención de primer orden antes de requerir intervención profesional
 * - Conexión al endpoint server-side con Google Gemini Flash (temp 0.2)
 * - Sistema de contención estricto: sin diagnósticos clínicos, promueve técnicas de calma
 * - Detección proactiva de situaciones críticas con sugerencia del Botón de Alerta
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Send,
  Sparkles,
  Bot,
  User,
  ShieldAlert,
  Wind,
  Heart,
  RefreshCw,
} from 'lucide-react';
import { mockService } from '../services/mockService';

interface ChatMessage {
  id: string;
  sender: 'user' | 'lumix';
  text: string;
  timestamp: string;
  suggestAlert?: boolean;
}

interface LumixChatbotModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAlert: () => void;
}

export const LumixChatbotModal: React.FC<LumixChatbotModalProps> = ({
  isOpen,
  onClose,
  onOpenAlert,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-01',
      sender: 'lumix',
      text: '¡Hola! Soy Lumix 🦛💙. Estoy aquí para escucharte y acompañarte con calma. Puedes contarme cómo te sientes hoy, si estás nervioso por alguna prueba o si solo necesitas un momento para respirar juntos.',
      timestamp: 'Ahora',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(scrollToBottom, 100);
    }
  }, [isOpen, messages, isTyping]);

  if (!isOpen) return null;

  const quickPrompts = [
    'Me siento abrumado con las pruebas 📚',
    'Enséñame a respirar con el 4-7-8 🌬️',
    'Tuve un mal día con un compañero 🌧️',
    'No tengo ganas de nada hoy 😴',
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: 'usr-' + Date.now(),
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    const petState = mockService.getLumixState();

    try {
      const response = await fetch('/api/lumix/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text.trim(),
          history: messages.slice(-6).map((m) => ({
            sender: m.sender,
            text: m.text,
          })),
          petState: {
            energy: petState.energy,
            happiness: petState.happiness,
            level: petState.level,
          },
        }),
      });

      const data = await response.json();

      const lumixMsg: ChatMessage = {
        id: 'lumix-' + Date.now(),
        sender: 'lumix',
        text: data.reply || 'Estoy aquí contigo. Respira hondo y tómate tu tiempo.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestAlert: data.suggestAlert || false,
      };

      setMessages((prev) => [...prev, lumixMsg]);
    } catch (err) {
      // Fallback
      setMessages((prev) => [
        ...prev,
        {
          id: 'lumix-err-' + Date.now(),
          sender: 'lumix',
          text: 'Te escucho con todo mi corazón 🦛. Recuerda que no tienes que cargar con todo tú solo. Respira profundo, toma un vasito de agua, y si sientes que necesitas apoyo presiona el botón de alerta.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/65 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-indigo-100 overflow-hidden flex flex-col h-[90vh] max-h-[680px]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-indigo-600 via-indigo-700 to-sky-600 text-white shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-xl shadow-inner">
                🦛
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-indigo-700 rounded-full" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-sm font-heading">Lumix el Hipopótamo</h3>
                <span className="text-[10px] bg-white/20 px-1.5 py-0.2 rounded font-semibold">
                  IA Fénix
                </span>
              </div>
              <p className="text-[10px] text-indigo-100 flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                Contención socioemocional activa
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Coexistence Disclaimer Banner */}
        <div className="bg-indigo-50/90 border-b border-indigo-100 px-3 py-1.5 text-[10px] text-indigo-900 flex items-center justify-between">
          <span>🛡️ Espacio seguro: no emite diagnósticos médicos.</span>
          <button
            onClick={onOpenAlert}
            className="text-[10px] font-bold text-rose-600 hover:text-rose-700 underline flex items-center gap-0.5"
          >
            <ShieldAlert className="w-3 h-3" /> Pedir ayuda
          </button>
        </div>

        {/* Chat Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                  msg.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none'
                }`}
              >
                {msg.text}
              </div>

              <span className="text-[9px] text-slate-400 mt-1 px-1">
                {msg.timestamp}
              </span>

              {/* Sugerencia de Alerta si el chatbot detectó riesgo */}
              {msg.suggestAlert && (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="mt-2 p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-left max-w-[90%]"
                >
                  <p className="text-[11px] font-bold text-rose-900 flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-600" /> Lumix quiere cuidarte
                  </p>
                  <p className="text-[10px] text-rose-800 mt-0.5">
                    Noté que puedes estar pasando por un momento muy difícil. ¿Te gustaría que la Dupla Psicosocial te contacte?
                  </p>
                  <button
                    onClick={onOpenAlert}
                    className="mt-2 w-full py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] transition-colors"
                  >
                    Activar Botón de Alerta Escolar
                  </button>
                </motion.div>
              )}
            </motion.div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-slate-400 text-xs p-2">
              <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs">
                🦛
              </div>
              <span className="flex items-center gap-1">
                Lumix está pensando con cariño
                <span className="animate-pulse">...</span>
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick prompt pills */}
        <div className="px-3 pt-2 pb-1 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto no-scrollbar">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSendMessage(prompt)}
              className="shrink-0 text-[10px] font-medium bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 px-2.5 py-1 rounded-full border border-slate-200 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-white border-t border-slate-100">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Escribe cómo te sientes..."
              className="flex-1 px-3 py-2 text-xs bg-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 placeholder-slate-400"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isTyping}
              className="w-9 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white flex items-center justify-center transition-all shadow-md shadow-indigo-200 active:scale-95 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
