import React from 'react';
import { db, OperationType, handleFirestoreError, AgendaItem } from '../lib/firebase';
import { doc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, Circle, Trash2, Calendar, Clock, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface TaskItemProps {
  item: AgendaItem;
  userId: string;
}

export const TaskItem = ({ item, userId }: TaskItemProps) => {
  const toggleComplete = async () => {
    const path = `users/${userId}/items/${item.id}`;
    try {
      await updateDoc(doc(db, path), {
        completed: !item.completed,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const deleteItem = async () => {
    const path = `users/${userId}/items/${item.id}`;
    if (!confirm('Deseja realmente excluir este item?')) return;
    try {
      await deleteDoc(doc(db, path));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const priorityColors = {
    low: 'bg-[#2DD4BF] text-black',
    medium: 'bg-[#FFF3B0] text-black',
    high: 'bg-[#F472B6] text-white',
  };

  const typeIcons = {
    task: <CheckCircle2 size={18} className="text-black" />,
    event: <Calendar size={18} className="text-black" />,
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`group flex items-center gap-4 task-card bg-white ${item.completed ? 'opacity-40 grayscale-[0.5]' : ''}`}
    >
      <button onClick={toggleComplete} className="hover:scale-110 transition-transform bg-white border-2 border-black rounded-lg p-0.5 shadow-[2px_2px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px]">
        {item.completed ? <CheckCircle2 size={24} className="text-[#8B5CF6]" /> : <Circle size={24} className="text-slate-300" />}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-lg border border-black ${priorityColors[item.priority]}`}>
            {item.priority === 'low' ? 'Baixa' : item.priority === 'medium' ? 'Média' : 'Alta'}
          </span>
          <span className="flex items-center gap-1 text-[10px] font-bold text-black uppercase tracking-widest">
            {typeIcons[item.type]}
            {item.type === 'task' ? 'Tarefa' : 'Evento'}
          </span>
        </div>
        <h4 className={`text-black font-bold text-lg leading-tight truncate ${item.completed ? 'line-through' : ''}`}>
          {item.title}
        </h4>
      </div>

      <button
        onClick={deleteItem}
        className="opacity-0 group-hover:opacity-100 p-2 bg-white border-2 border-black rounded-xl hover:bg-red-500 hover:text-white transition-all text-black shadow-[2px_2px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px]"
      >
        <Trash2 size={18} />
      </button>
    </motion.div>
  );
};
