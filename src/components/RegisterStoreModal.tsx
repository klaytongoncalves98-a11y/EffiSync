import React, { useState } from 'react';
import { 
  Store, 
  Building2, 
  User, 
  Lock, 
  Eye, 
  EyeOff, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  DollarSign, 
  ShieldCheck,
  MapPin,
  Vault,
  ArrowRight
} from 'lucide-react';
import { registerNewStoreAndManager, NewStoreRegistrationData } from '../services/databaseService';
import { authenticateUser } from '../services/authService';
import { AuthSession, StoreInfo, User as UserType } from '../types';

interface RegisterStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStoreRegistered: (session?: AuthSession) => void;
}

export const RegisterStoreModal: React.FC<RegisterStoreModalProps> = ({
  isOpen,
  onClose,
  onStoreRegistered,
}) => {
  // Form State - Loja
  const [storeName, setStoreName] = useState('');
  const [empresa, setEmpresa] = useState('Rede Nissei Varejo');
  const [cidade, setCidade] = useState('Curitiba');
  const [uf, setUf] = useState('PR');
  const [cofreModelo, setCofreModelo] = useState('Cofre Inteligente Glory C10');
  const [saldoInicialStr, setSaldoInicialStr] = useState('10000');

  // Form State - Gestor Inicial
  const [managerName, setManagerName] = useState('');
  const [managerUsername, setManagerUsername] = useState('');
  const [managerEmail, setManagerEmail] = useState('');
  const [managerMatricula, setManagerMatricula] = useState('');
  const [managerPassword, setManagerPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Status
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<{
    store: StoreInfo;
    manager: UserType;
    passwordPlain: string;
  } | null>(null);

  if (!isOpen) return null;

  // Auto-preenchimento de username sugerido baseado no nome da loja ou gestor
  const handleStoreNameChange = (val: string) => {
    setStoreName(val);
    if (!managerUsername) {
      const slug = val
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '.')
        .replace(/(^\.|\.$)/g, '');
      if (slug) {
        setManagerEmail(`gerente.${slug}@nisseisa.com.br`);
      }
    }
  };

  const handleManagerNameChange = (val: string) => {
    setManagerName(val);
    if (!managerUsername && val.trim()) {
      const parts = val.trim().toLowerCase().split(' ');
      if (parts.length >= 2) {
        setManagerUsername(`gerente.${parts[0]}`);
      } else if (parts.length === 1 && parts[0].length >= 3) {
        setManagerUsername(`gerente.${parts[0]}`);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!storeName.trim()) {
      setErrorMessage('Por favor, informe o nome ou filial da loja.');
      return;
    }

    if (!managerName.trim()) {
      setErrorMessage('Por favor, informe o nome do gestor responsável.');
      return;
    }

    if (!managerUsername.trim()) {
      setErrorMessage('Por favor, informe o usuário de login do gestor.');
      return;
    }

    if (managerPassword !== confirmPassword) {
      setErrorMessage('A senha e a confirmação de senha não coincidem.');
      return;
    }

    if (managerPassword.length < 4) {
      setErrorMessage('A senha deve conter no mínimo 4 caracteres.');
      return;
    }

    const saldoNum = parseFloat(saldoInicialStr.replace(',', '.')) || 0;

    setIsSubmitting(true);
    try {
      const payload: NewStoreRegistrationData = {
        storeName: storeName.trim(),
        empresa: empresa.trim() || 'Rede Nissei Varejo',
        cidade: cidade.trim() || 'Curitiba',
        uf: uf.trim().toUpperCase() || 'PR',
        cofreModelo: cofreModelo.trim() || 'Cofre Inteligente Glory C10',
        saldoInicial: saldoNum,
        managerName: managerName.trim(),
        managerUsername: managerUsername.trim().toLowerCase(),
        managerEmail: managerEmail.trim() || `${managerUsername.trim().toLowerCase()}@nisseisa.com.br`,
        managerPasswordPlain: managerPassword,
        managerMatricula: managerMatricula.trim() || `NIS-${Math.floor(1000 + Math.random() * 9000)}`,
        managerRole: 'gerente',
      };

      const result = await registerNewStoreAndManager(payload);
      setIsSubmitting(false);

      if (result.success && result.store && result.manager) {
        setSuccessResult({
          store: result.store,
          manager: result.manager,
          passwordPlain: managerPassword,
        });
      } else {
        setErrorMessage(result.error || 'Erro ao registrar nova filial no banco de dados.');
      }
    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMessage(err.message || 'Erro de conexão com o banco de dados Firestore.');
    }
  };

  const handleAutoLogin = async () => {
    if (!successResult) return;
    setIsSubmitting(true);
    try {
      const auth = await authenticateUser(
        successResult.manager.username,
        successResult.passwordPlain,
        true
      );
      setIsSubmitting(false);
      if (auth.success && auth.session) {
        onStoreRegistered(auth.session);
      } else {
        onStoreRegistered();
        onClose();
      }
    } catch (err) {
      setIsSubmitting(false);
      onStoreRegistered();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl space-y-5 my-8">
        
        {/* Cabeçalho */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Cadastrar Nova Filial & Cofre</h3>
              <p className="text-xs text-slate-400">Banco Firestore • Criação da Loja e Usuário Gestor</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mensagem de Erro */}
        {errorMessage && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <strong className="block font-semibold">Não foi possível cadastrar</strong>
              <span>{errorMessage}</span>
            </div>
          </div>
        )}

        {/* Caso de Sucesso */}
        {successResult ? (
          <div className="space-y-4 py-2">
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <h4 className="text-sm font-bold text-white">Nova Filial Cadastrada com Sucesso!</h4>
              </div>
              <p className="text-xs text-slate-300">
                A filial <strong>{successResult.store.nome}</strong> foi provisionada no Firestore com seus cofres, parâmetros de conciliação e o usuário do gerente responsável.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Dados da Loja
                </span>
                <p className="text-white font-bold">{successResult.store.nome}</p>
                <p className="text-slate-400">ID: <span className="font-mono text-emerald-400">{successResult.store.id}</span></p>
                <p className="text-slate-400">Cofre: <span className="text-slate-200">{successResult.store.cofreModelo}</span></p>
                <p className="text-slate-400">Cidade: <span className="text-slate-200">{successResult.store.cidade}/{successResult.store.uf}</span></p>
                <p className="text-slate-400">Saldo Inicial: <strong className="text-emerald-400">R$ {successResult.store.saldoInicialPadrao.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></p>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Credenciais do Gestor
                </span>
                <p className="text-white font-bold">{successResult.manager.name}</p>
                <p className="text-slate-400">Usuário: <span className="font-mono text-blue-400">{successResult.manager.username}</span></p>
                <p className="text-slate-400">Cargo: <span className="text-slate-200">{successResult.manager.cargo}</span></p>
                <p className="text-slate-400">Matrícula: <span className="font-mono text-slate-300">{successResult.manager.matricula}</span></p>
                <p className="text-slate-400">Perfil: <span className="px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300 font-semibold text-[10px]">Gerente de Loja</span></p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-2.5 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  onStoreRegistered();
                  onClose();
                }}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors"
              >
                Concluir & Voltar ao Login
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleAutoLogin}
                className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-900/30 transition-all"
              >
                <span>Acessar Nova Filial Agora</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* Formulário de Cadastro */
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            
            {/* Bloco 1: Informações da Filial e Cofre */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs uppercase tracking-wide">
                <Building2 className="w-4 h-4" />
                <span>1. Identificação da Loja & Cofre</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                
                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-slate-300 font-semibold">
                    Nome da Filial / Loja <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Filial 450 - Santa Felicidade"
                    value={storeName}
                    onChange={(e) => handleStoreNameChange(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-300 font-semibold">Empresa / Razão Social</label>
                  <input
                    type="text"
                    value={empresa}
                    onChange={(e) => setEmpresa(e.target.value)}
                    placeholder="Rede Nissei Varejo"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-300 font-semibold">Modelo do Cofre Inteligente</label>
                  <input
                    type="text"
                    value={cofreModelo}
                    onChange={(e) => setCofreModelo(e.target.value)}
                    placeholder="Ex: Cofre Inteligente Glory C10 / Brink's"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2 space-y-1">
                    <label className="block text-slate-300 font-semibold">Cidade</label>
                    <input
                      type="text"
                      value={cidade}
                      onChange={(e) => setCidade(e.target.value)}
                      placeholder="Curitiba"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-slate-300 font-semibold">UF</label>
                    <input
                      type="text"
                      maxLength={2}
                      value={uf}
                      onChange={(e) => setUf(e.target.value.toUpperCase())}
                      placeholder="PR"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-center font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-300 font-semibold">
                    Saldo Inicial do Cofre (R$)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 font-bold">
                      R$
                    </div>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={saldoInicialStr}
                      onChange={(e) => setSaldoInicialStr(e.target.value)}
                      placeholder="10000.00"
                      className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold"
                    />
                  </div>
                </div>

              </div>
            </div>

            {/* Bloco 2: Gestor Responsável */}
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <div className="flex items-center space-x-2 text-blue-400 font-bold text-xs uppercase tracking-wide">
                <User className="w-4 h-4" />
                <span>2. Gestor / Usuário Inicial da Filial</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                
                <div className="space-y-1">
                  <label className="block text-slate-300 font-semibold">
                    Nome Completo do Gestor <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Carlos Eduardo Silva"
                    value={managerName}
                    onChange={(e) => handleManagerNameChange(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-300 font-semibold">
                    Usuário de Login (Username) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: gerente.santafelicidade"
                    value={managerUsername}
                    onChange={(e) => setManagerUsername(e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ''))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-300 font-semibold">E-mail Corporativo</label>
                  <input
                    type="email"
                    placeholder="gerente@nisseisa.com.br"
                    value={managerEmail}
                    onChange={(e) => setManagerEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-300 font-semibold">Matrícula</label>
                  <input
                    type="text"
                    placeholder="Ex: NIS-6721"
                    value={managerMatricula}
                    onChange={(e) => setManagerMatricula(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-300 font-semibold">
                    Senha de Acesso <span className="text-rose-400">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Mínimo 4 caracteres"
                      value={managerPassword}
                      onChange={(e) => setManagerPassword(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-300 font-semibold">
                    Confirmar Senha <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Repita a senha"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

              </div>
            </div>

            {/* Ações do Formulário */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Dados gravados no Firestore
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shadow-lg shadow-emerald-900/30"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Cadastrando...</span>
                    </>
                  ) : (
                    <>
                      <Store className="w-4 h-4" />
                      <span>Salvar Nova Loja</span>
                    </>
                  )}
                </button>
              </div>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};
