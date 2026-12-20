import React, { useState } from 'react';

import { Flame, AlertCircle, ChevronRight, Eye, EyeOff } from 'lucide-react';


interface AuthProps {
  authMode: 'login' | 'register';
  setAuthMode: React.Dispatch<React.SetStateAction<'login' | 'register'>>;
  nicknameInput: string;
  setNicknameInput: (val: string) => void;
  passwordInput: string;
  setPasswordInput: (val: string) => void;
  authLoading: boolean;
  authError: string;
  setAuthError: (val: string) => void;
  handleAuthSubmit: (e: React.FormEvent) => void;
}

export const Auth: React.FC<AuthProps> = ({
  authMode,
  setAuthMode,
  nicknameInput,
  setNicknameInput,
  passwordInput,
  setPasswordInput,
  authLoading,
  authError,
  setAuthError,
  handleAuthSubmit,
}) => {
  const [showPassword, setShowPassword] = useState(false)
  return (
    <div className="w-full bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
      {/* Top Soundcloud orange decoration */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600" />

      <div className="text-center mb-6">
        <div className="w-12 h-12 bg-orange-600/10 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-2 border border-orange-500/20">
          <Flame className="w-6 h-6 animate-pulse" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight font-display text-white">Добро пожаловать в Musicians Matchmaker</h2>
        <p className="text-xs text-neutral-400 mt-1">
          {authMode === 'login' ? 'Войдите, чтобы находить крутые знакомства' : 'Создайте новый аккаунт музыканта прямо сейчас'}
        </p>
      </div>

      {authError && (
        <div className="bg-red-950/50 border border-red-800/60 p-3 rounded-xl mb-4 text-xs text-rose-300 flex items-start space-x-2">
          <AlertCircle className="w-4 h-4 mt-0.5 text-rose-400 shrink-0" />
          <span>{authError}</span>
        </div>
      )}

      <form onSubmit={handleAuthSubmit} className="space-y-4">
        <div>
          <label className="block text-[11px] mb-1 font-semibold uppercase text-neutral-400 tracking-wider">Никнейм пользователя (Nickname)</label>
          <input
            type="text"
            value={nicknameInput}
            onChange={(e) => setNicknameInput(e.target.value)}
            placeholder="Введите никнейм..."
            className="w-full bg-neutral-950 border border-neutral-800 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-xl px-3.5 py-2.5 text-sm transition text-white outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-[11px] mb-1 font-semibold uppercase text-neutral-400 tracking-wider">
            Пароль (Password)
          </label>

          <div className="relative">
            <input
                type={showPassword ? 'text' : 'password'}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Введите пароль..."
                className="w-full bg-neutral-950 border border-neutral-800 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-xl px-3.5 py-2.5 pr-11 text-sm transition text-white outline-none"
                required
            />

            <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-orange-500 transition"
            >
              {showPassword ? (
                  <EyeOff className="w-5 h-5" />
              ) : (
                  <Eye className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={authLoading}
          className="w-full bg-orange-600 hover:bg-orange-500 active:scale-[0.99] disabled:bg-neutral-800 disabled:text-neutral-500 disabled:scale-100 text-white font-bold py-3 px-4 rounded-xl text-sm transition-all shadow-lg shadow-orange-600/10 font-display flex items-center justify-center space-x-2"
        >
          {authLoading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Подождите...</span>
            </>
          ) : (
            <>
              <span>{authMode === 'login' ? 'Войти в аккаунт' : 'Зарегистрироваться'}</span>
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-5 pt-4 border-t border-neutral-800 text-center">
        <button
          onClick={() => {
            setAuthMode(authMode === 'login' ? 'register' : 'login');
            setAuthError('');
          }}
          className="text-xs text-orange-500 hover:text-orange-400 transition hover:underline font-semibold"
        >
          {authMode === 'login' ? 'Ещё нет аккаунта? Зарегистрируйтесь' : 'Уже зарегистрированы? Войдите в приложение'}
        </button>
      </div>

      {/* Simulated preset quick helpers info */}
      {/*<div className="mt-4 p-2.5 rounded-xl bg-orange-500/5 border border-orange-500/10 text-[10px] text-neutral-450 text-center">*/}
      {/*  При нерабочем внешнем бэкенде или CORS, включите <strong className="text-amber-400">«DEMO-ОФФЛАЙН»</strong> в правом верхнем меню для мгновенной симуляции!*/}
      {/*</div>*/}
    </div>
  );
};
