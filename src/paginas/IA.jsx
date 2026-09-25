import React, { useState, useEffect, useRef } from 'react';
import { Card, PageHeader } from '@/componentes/ui-kit';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';

export default function IA() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Olá! Eu sou a IA do PERSEUS. Como posso ajudar a gerir sua empresa hoje?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Aqui conectamos com a API da IA (via endpoint do servidor ou função serverless)
      // Por enquanto, simularemos a resposta para validar a interface
      // No deploy da Netlify, usaremos a variável de ambiente VITE_CLAUDE_API_KEY
      const response = await simulateAIResponse(input);
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Desculpe, tive um problema ao processar sua solicitação.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const simulateAIResponse = async (text) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const t = text.toLowerCase();
    if (t.includes('lucro') || t.includes('financeiro')) return 'Para analisar seu lucro, eu precisaria de acesso aos lançamentos de FinanceEntry. No momento, estou em modo de interface!';
    if (t.includes('estoque')) return 'Posso monitorar seus produtos e avisar quando o estoque estiver baixo!';
    return 'Estou configurada como a IA do PERSEUS. Posso ajudar com relatórios, análise de dados e automação de processos empresariais.';
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto flex flex-col h-[calc(100vh-120px)]">
      <PageHeader title="IA Empresarial" subtitle="Cérebro do PERSEUS" />

      <Card className="flex-1 overflow-hidden flex flex-col bg-slate-50 border-slate-200">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex gap-3 max-w-[80%] ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${m.role === 'user' ? 'bg-slate-600' : 'bg-indigo-600'}`}>
                  {m.role === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
                </div>
                <div className={`p-3 rounded-2xl text-sm ${m.role === 'user' ? 'bg-slate-800 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'}`}>
                  {m.content}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="flex gap-3 max-w-[80%]">
                <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div className="p-3 bg-white border border-slate-200 rounded-2xl rounded-tl-none shadow-sm">
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                </div>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="p-4 bg-white border-t flex gap-3 items-center">
          <div className="relative flex-1">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Pergunte qualquer coisa sobre sua empresa..."
              className="w-full pl-4 pr-12 py-3 bg-slate-100 border-transparent focus:bg-white focus:border-indigo-500 rounded-xl text-sm transition-all outline-none"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </Card>
    </div>
  );
}