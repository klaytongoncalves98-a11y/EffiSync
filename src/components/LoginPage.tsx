import React, { useState, useEffect } from 'react';
import { 
  Vault, 
  ShieldCheck, 
  Lock, 
  User as UserIcon, 
  Eye, 
  EyeOff, 
  LogIn, 
  Building2, 
  AlertCircle,
  KeyRound,
  Fingerprint,
  Database,
  Store,
  PlusCircle,
  Sparkles
} from 'lucide-react';
import { authenticateUser } from '../services/authService';
import { getStoresList, bootstrapDatabase } from '../services/databaseService';
import { AuthSession, StoreInfo } from '../types';
import { RegisterStoreModal } from './RegisterStoreModal';

interface LoginPageProps {
  onLoginSuccess: (session: AuthSession) => void;
  empresaNome?: string;
  unidadeLoja?: string;
  cofreIdentificador?: string;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onLoginSuccess,
}) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [stores, setStores] = useState<StoreInfo[]>([]);
  const [isRegisterStoreOpen, setIsRegisterStoreOpen] = useState(false);

  useEffect(() => {
    // Inicializa banco de dados Firestore e obtém lojas
    bootstrapDatabase();
    refreshStores();
  }, []);

  const refreshStores = () => {
    getStoresList().then((list) => {
      setStores(list);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const result = await authenticateUser(identifier, password, rememberMe);
      setIsLoading(false);

      if (result.success && result.session) {
        onLoginSuccess(result.session);
      } else {
        setErrorMessage(result.error || 'Credenciais inválidas. Tente novamente.');
      }
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err.message || 'Erro de comunicação com o banco de dados.');
    }
  };

  const handleStoreRegistered = (newSession?: AuthSession) => {
    refreshStores();
    if (newSession) {
      onLoginSuccess(newSession);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 py-10 relative overflow-hidden selection:bg-emerald-500 selection:text-white">
      
      {/* Luzes decorativas sutis de fundo */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-emerald-500/10 via-teal-500/5 to-transparent blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 right-10 w-80 h-80 bg-blue-500/5 blur-3xl pointer-events-none" />

      <div className="w-full max-w-md space-y-5 relative z-10">
        
        {/* Cabeçalho da Marca / Identidade */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 shadow-xl shadow-emerald-500/25 border border-emerald-400/30 text-white mb-1">
            <Vault className="w-7 h-7" />
          </div>
          
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight sm:text-3xl">
              Auditoria de Cofres
            </h1>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center justify-center gap-1.5 font-medium">
              <Building2 className="w-3.5 h-3.5 text-emerald-400" />
              Rede Nissei Varejo • Sistema Multi-Lojas Integrado
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/90 border border-slate-800 text-[11px] text-slate-300 shadow-inner">
            <Database className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>Banco de Dados Firestore Conectado</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          </div>
        </div>

        {/* Card Principal de Login */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 sm:p-7 shadow-2xl backdrop-blur-xl space-y-5">
          
          <div className="border-b border-slate-800/80 pb-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-emerald-400" />
              Autenticação de Usuário & Filial
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Acesso seguro e restrito às movimentações do cofre inteligente
            </p>
          </div>

          {/* Mensagem de Erro */}
          {errorMessage && (
            <div 
              role="alert"
              className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <strong className="block font-semibold">Falha na Autenticação</strong>
                <span>{errorMessage}</span>
              </div>
            </div>
          )}

          {/* Formulário */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            
            {/* Campo Usuário */}
            <div className="space-y-1">
              <label 
                htmlFor="input-identifier" 
                className="block text-xs font-semibold text-slate-300"
              >
                Usuário / E-mail / Matrícula
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <UserIcon className="w-4 h-4" />
                </div>
                <input
                  id="input-identifier"
                  type="text"
                  required
                  autoFocus
                  autoComplete="username"
                  placeholder="Informe seu usuário corporativo"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-950/80 border border-slate-700/80 rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all font-medium"
                />
              </div>
            </div>

            {/* Campo Senha */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label 
                  htmlFor="input-password" 
                  className="block text-xs font-semibold text-slate-300"
                >
                  Senha de Acesso
                </label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="input-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2 bg-slate-950/80 border border-slate-700/80 rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                  title={showPassword ? 'Ocultar senha' : 'Exibir senha'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Opção Lembrar */}
            <div className="flex items-center justify-between text-xs pt-0.5">
              <label className="flex items-center space-x-2 text-slate-400 hover:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-700 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-slate-900 w-3.5 h-3.5"
                />
                <span>Lembrar terminal</span>
              </label>

              <span className="text-[11px] text-emerald-400/90 flex items-center gap-1 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Auditoria Ativa
              </span>
            </div>

            {/* Botão Entrar */}
            <button
              id="btn-submit-login"
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-900/30 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-1"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Conectando ao Banco de Dados...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Acessar Cofre da Loja</span>
                </>
              )}
            </button>
          </form>

          {/* Divisor */}
          <div className="relative my-3">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-2 bg-slate-900 text-slate-500 font-medium uppercase tracking-wider text-[10px]">
                Expansão de Rede & Filiais
              </span>
            </div>
          </div>

          {/* Botão para Cadastrar Nova Loja */}
          <button
            type="button"
            onClick={() => setIsRegisterStoreOpen(true)}
            className="w-full p-3 rounded-xl bg-slate-950/90 hover:bg-slate-800/80 border border-slate-700/80 hover:border-emerald-500/50 transition-all flex items-center justify-between text-left group cursor-pointer shadow-sm"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                <PlusCircle className="w-4 h-4" />
              </div>
              <div>
                <strong className="text-xs font-semibold text-white group-hover:text-emerald-300 block">
                  Cadastrar Nova Loja / Filial
                </strong>
                <span className="text-[11px] text-slate-400">
                  Adicionar nova unidade, cofre inteligente e gestor
                </span>
              </div>
            </div>
            <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/30">
              Novo Cadastro
            </span>
          </button>

        </div>

        {/* Rodapé de Informação Multi-lojas */}
        <div className="text-center space-y-1 text-xs text-slate-500">
          <p className="flex items-center justify-center gap-1 text-[11px]">
            <Fingerprint className="w-3.5 h-3.5 text-emerald-500/80" />
            <span>Isolamento Total: Lojas e cofres acessam apenas seus próprios registros</span>
          </p>
          <p className="text-[10px] text-slate-500">
            {stores.length} filiais registradas e sincronizadas na nuvem Firestore
          </p>
        </div>

      </div>

      {/* Modal de Cadastro de Nova Loja */}
      <RegisterStoreModal
        isOpen={isRegisterStoreOpen}
        onClose={() => setIsRegisterStoreOpen(false)}
        onStoreRegistered={handleStoreRegistered}
      />
    </div>
  );
};
