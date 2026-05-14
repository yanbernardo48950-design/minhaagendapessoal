/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { auth, db, AgendaItem, OperationType, handleFirestoreError } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { AuthBanner } from './components/Auth';
import { TaskForm } from './components/TaskForm';
import { TaskItem } from './components/TaskItem';
import { format, addDays, subDays, startOfDay, endOfDay, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, ListTodo, Plus, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loadingAuthorizing, setLoadingAuthorizing] = useState(true);
  const [items, setItems] = useState<AgendaItem[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showForm, setShowForm] = useState(false);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currUser) => {
      setUser(currUser);
      setLoadingAuthorizing(false);
    });
    return unsubscribe;
  }, []);

  // Items Listener
  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }

    // We query items for the user, then filter by date in the UI or query specifically
    // Ideally query specifically for the date range
    const start = startOfDay(selectedDate);
    const end = endOfDay(selectedDate);

    const path = `users/${user.uid}/items`;
    const q = query(
      collection(db, path),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AgendaItem));
      // Clientside filtering for robustness and simpler indexing (Firebase requires composite index for where + orderBy)
      setItems(docs.filter(item => {
        const itemDate = (item.date as any)?.toDate ? (item.date as any).toDate() : new Date(item.date as any);
        return isSameDay(itemDate, selectedDate);
      }));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });

    return unsubscribe;
  }, [user, selectedDate]);

  const nextDay = () => setSelectedDate(addDays(selectedDate, 1));
  const prevDay = () => setSelectedDate(subDays(selectedDate, 1));
  const goToToday = () => setSelectedDate(new Date());

  if (loadingAuthorizing) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-[#2DD4BF]/90 backdrop-blur-md border-b-4 border-black px-4 py-4 sm:px-8 shadow-[0_4px_0_#000]">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white border-3 border-black rounded-2xl flex items-center justify-center text-black shadow-[4px_4px_0px_#000] -rotate-3 transition-transform hover:rotate-0">
              <CalendarIcon size={32} />
            </div>
            <div className="flex flex-col">
              <h1 className="text-2xl font-black text-black tracking-tighter leading-none">AGENDA</h1>
              <span className="text-[10px] font-black text-black/60 uppercase tracking-[0.2em]">Pessoal 2024</span>
            </div>
          </div>
          <AuthBanner user={user} />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-10 sm:px-8">
        {!user ? (
          <AuthBanner user={null} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left: Day Selector and Summary */}
            <div className="lg:col-span-4 space-y-8">
              <div className="bg-[#8B5CF6] vibrant-card p-8 text-white">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-xs font-black uppercase tracking-[0.2em] opacity-80">Calendário</h2>
                  <button onClick={goToToday} className="vibrant-pill bg-white text-black px-4 py-1.5 text-xs hover:bg-[#F472B6] hover:text-white transition-colors">
                    Hoje
                  </button>
                </div>
                
                <div className="flex flex-col items-center text-center">
                  <div className="flex items-center justify-between w-full mb-6">
                    <button onClick={prevDay} className="w-12 h-12 bg-white/20 border-2 border-white/30 rounded-2xl flex items-center justify-center hover:bg-white/40 transition-all text-white">
                      <ChevronLeft size={28} />
                    </button>
                    <div className="flex flex-col">
                      <span className="text-sm font-black uppercase tracking-widest text-[#FFF3B0] mb-1">{format(selectedDate, 'EEEE', { locale: ptBR })}</span>
                      <span className="text-6xl font-black tracking-tighter leading-none mb-1">{format(selectedDate, 'dd')}</span>
                      <span className="text-lg font-bold opacity-80">{format(selectedDate, 'MMMM, yyyy', { locale: ptBR })}</span>
                    </div>
                    <button onClick={nextDay} className="w-12 h-12 bg-white/20 border-2 border-white/30 rounded-2xl flex items-center justify-center hover:bg-white/40 transition-all text-white">
                      <ChevronRight size={28} />
                    </button>
                  </div>
                </div>

                <div className="pt-8 border-t-2 border-white/20 flex gap-6">
                  <div className="flex-1 text-center">
                    <span className="block text-3xl font-black leading-none">{items.length}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Total</span>
                  </div>
                  <div className="w-[2px] bg-white/20" />
                  <div className="flex-1 text-center">
                    <span className="block text-3xl font-black text-[#2DD4BF] leading-none">{items.filter(i => i.completed).length}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Feitos</span>
                  </div>
                </div>
              </div>

              <div className="hidden lg:block">
                <TaskForm userId={user.uid} selectedDate={selectedDate} />
              </div>
            </div>

            {/* Right: Task List */}
            <div className="lg:col-span-8 space-y-8">
              <div className="bg-white border-4 border-black rounded-[2.5rem] p-8 shadow-[8px_8px_0px_#000]">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="bg-[#FFF3B0] border-2 border-black w-12 h-12 rounded-2xl flex items-center justify-center text-black shadow-[3px_3px_0px_#000]">
                      <ListTodo size={24} />
                    </div>
                    <h3 className="text-2xl font-black text-black tracking-tight">PROGRAMAÇÃO</h3>
                  </div>
                  <button
                    onClick={() => setShowForm(!showForm)}
                    className="lg:hidden vibrant-pill bg-[#F472B6] text-white px-6 py-2.5 flex items-center gap-2 hover:translate-y-[-2px] active:translate-y-[2px]"
                  >
                    <Plus size={20} />
                    NOVO
                  </button>
                </div>

                <AnimatePresence mode="popLayout">
                  {showForm && (
                    <motion.div
                      initial={{ height: 0, opacity: 0, marginBottom: 0 }}
                      animate={{ height: 'auto', opacity: 1, marginBottom: 32 }}
                      exit={{ height: 0, opacity: 0, marginBottom: 0 }}
                      className="overflow-hidden lg:hidden"
                    >
                      <TaskForm userId={user.uid} selectedDate={selectedDate} onClose={() => setShowForm(false)} />
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-6">
                  {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 bg-[#FDFCF0] rounded-[2rem] border-4 border-dashed border-black/10 text-center px-4">
                      <div className="w-20 h-20 bg-white border-3 border-black rounded-3xl flex items-center justify-center text-black/10 mb-6 -rotate-6">
                        <ListTodo size={40} />
                      </div>
                      <h4 className="text-2xl font-black text-black mb-2">DIA TRANQUILO?</h4>
                      <p className="text-black/50 font-bold max-w-xs leading-tight uppercase text-xs tracking-widest">
                        Nada agendado por aqui. Que tal planejar algo incrível?
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-6">
                      {items.map(item => (
                        <TaskItem key={item.id} item={item} userId={user.uid} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Persistent Add FAB for mobile */}
      {user && !showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="fixed bottom-8 right-8 lg:hidden w-16 h-16 bg-[#F472B6] text-white rounded-2xl border-4 border-black shadow-[6px_6px_0px_#000] flex items-center justify-center hover:translate-y-[-2px] active:translate-y-[2px] transition-all z-20"
        >
          <Plus size={36} />
        </button>
      )}
    </div>
  );
}
