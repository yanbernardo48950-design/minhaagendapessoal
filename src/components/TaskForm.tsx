import React, { useState } from 'react';
import { db, OperationType, handleFirestoreError, AgendaItem } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Plus, X, Calendar as CalendarIcon, Clock, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface TaskFormProps {
  userId: string;
  onClose?: () => void;
  selectedDate: Date;
}

export const TaskForm = ({ userId, onClose, selectedDate }: TaskFormProps) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'task' | 'event'>('task');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;

    setIsSubmitting(true);
    const path = `users/${userId}/items`;
    
    try {
      const newItem: Omit<AgendaItem, 'id'> = {
        title,
        type,
        priority,
        userId,
        completed: false,
        date: selectedDate,
        createdAt: serverTimestamp() as any,
        updatedAt: serverTimestamp() as any,
      };

      await addDoc(collection(db, path), newItem);
      setTitle('');
      if (onClose) onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white vibrant-card p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-bold text-black flex items-center gap-2">
          <span>✨</span> Novo Item
        </h3>
        {onClose && (
          <button type="button" onClick={onClose} className="p-2 hover:bg-slate-100 border-2 border-black rounded-xl transition-all">
            <X size={20} />
          </button>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-black uppercase tracking-widest mb-1.5 ml-1">O que temos para hoje?</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Reunião épica"
            className="w-full px-5 py-3 bg-white border-3 border-black rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#8B5CF6]/20 transition-all font-medium text-lg placeholder:text-slate-300"
            maxLength={100}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-black uppercase tracking-widest mb-1.5 ml-1">Categoria</label>
            <div className="flex bg-slate-100 p-1 rounded-2xl border-2 border-black">
              <button
                type="button"
                onClick={() => setType('task')}
                className={`flex-1 py-2 text-sm font-bold rounded-xl transition-all ${type === 'task' ? 'bg-[#8B5CF6] text-white' : 'text-slate-500'}`}
              >
                Tarefa
              </button>
              <button
                type="button"
                onClick={() => setType('event')}
                className={`flex-1 py-2 text-sm font-bold rounded-xl transition-all ${type === 'event' ? 'bg-[#2DD4BF] text-black' : 'text-slate-500'}`}
              >
                Evento
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-black uppercase tracking-widest mb-1.5 ml-1">Urgência</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as any)}
              className="w-full px-4 py-2.5 bg-white border-2 border-black rounded-2xl focus:outline-none focus:ring-4 focus:ring-black/5 transition-all text-sm font-bold appearance-none"
            >
              <option value="low">Baixa 🟢</option>
              <option value="medium">Média 🟡</option>
              <option value="high">Alta 🔴</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3 text-black font-bold bg-[#FFF3B0] border-2 border-black p-3 rounded-2xl text-sm">
          <CalendarIcon size={18} />
          <span>{format(selectedDate, "dd 'de' MMMM", { locale: ptBR })}</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !title.trim()}
        className="w-full bg-[#F472B6] text-white py-4 rounded-2xl font-black text-lg border-3 border-black shadow-[4px_4px_0px_#000] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_#000] active:translate-y-[2px] active:shadow-none disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none transition-all flex items-center justify-center gap-2"
      >
        <Plus size={24} />
        {isSubmitting ? 'SALVANDO...' : 'ADICIONAR AGORA'}
      </button>
    </form>
  );
};
