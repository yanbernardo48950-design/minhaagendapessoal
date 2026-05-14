import React, { useState } from 'react';
import { loginWithGoogle, logout, auth } from '../lib/firebase';
import { LogIn, LogOut, User as UserIcon, AlertCircle } from 'lucide-react';

export const AuthBanner = ({ user }: { user: any }) => {
  const [error, setError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async () => {
    setError(null);
    setIsLoggingIn(true);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user') {
        setError('O login foi cancelado. Por favor, tente novamente sem fechar a janela.');
      } else if (err.code === 'auth/blocked-at-popup-request') {
        setError('O pop-up de login foi bloqueado pelo seu navegador.');
      } else {
        setError('Ocorreu um erro ao tentar entrar. Tente novamente mais tarde.');
        console.error(err);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="w-24 h-24 bg-[#F472B6] border-4 border-black rounded-[2rem] flex items-center justify-center mb-6 text-black rotate-3 shadow-[6px_6px_0px_#000]">
          <UserIcon size={48} />
        </div>
        <h1 className="text-5xl font-bold text-black mb-4 leading-none">Sua Agenda<br/>Pessoal</h1>
        <p className="text-black/70 mb-8 max-w-md font-medium text-lg">
          Organize seus dias com cor e energia. Tarefas e eventos em um só lugar.
        </p>
        
        {error && (
          <div className="mb-6 p-4 bg-red-100 border-2 border-red-500 rounded-2xl text-red-700 text-sm font-bold flex items-center gap-3 animate-bounce">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        <button
          onClick={handleLogin}
          disabled={isLoggingIn}
          className="vibrant-pill bg-[#8B5CF6] text-white px-8 py-4 text-lg hover:translate-y-[-2px] hover:shadow-[4px_4px_0px_#000] active:translate-y-[2px] active:shadow-none flex items-center gap-3 disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none"
        >
          {isLoggingIn ? (
            <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <LogIn size={24} />
          )}
          {isLoggingIn ? 'Entrando...' : 'Entrar com Google'}
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 bg-white p-1.5 pr-5 vibrant-pill shadow-[3px_3px_0px_#000]">
      {user.photoURL ? (
        <img src={user.photoURL} alt={user.displayName} className="w-10 h-10 rounded-full border-2 border-black" referrerPolicy="no-referrer" />
      ) : (
        <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center border-2 border-black">
          <UserIcon size={20} className="text-slate-600" />
        </div>
      )}
      <div className="flex flex-col">
        <span className="text-sm font-bold text-black leading-tight">{user.displayName}</span>
        <button onClick={logout} className="text-[10px] text-red-500 hover:underline font-black uppercase tracking-widest text-left">
          Sair
        </button>
      </div>
    </div>
  );
};
