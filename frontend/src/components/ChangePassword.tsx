import { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import type { Screen } from '../App';
import { apiService } from '../services/api';

interface ChangePasswordProps {
  onNavigate: (screen: Screen) => void;
}

export function ChangePassword({ onNavigate }: ChangePasswordProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('🔐 INICIANDO ALTERAÇÃO DE SENHA');
    
    // Validações básicas
    if (!currentPassword || !newPassword || !confirmPassword) {
      console.log('❌ Campos vazios');
      alert('❌ Preencha todos os campos!');
      return;
    }

    if (newPassword.length < 6) {
      console.log('❌ Senha muito curta');
      alert('❌ A nova senha deve ter no mínimo 6 caracteres!');
      return;
    }

    if (newPassword === currentPassword) {
      console.log('❌ Senhas iguais');
      alert('❌ A nova senha deve ser diferente da atual!');
      return;
    }

    if (newPassword !== confirmPassword) {
      console.log('❌ Confirmação não coincide');
      alert('❌ As senhas não coincidem!');
      return;
    }

    console.log('✅ Validações OK');
    
    setLoading(true);

    try {
      // Buscar user do localStorage
      console.log('📦 Buscando localStorage...');
      const userStr = localStorage.getItem('user');
      
      if (!userStr) {
        console.log('❌ localStorage vazio');
        alert('❌ Sessão expirada. Faça login novamente.');
        onNavigate('login');
        return;
      }

      const user = JSON.parse(userStr);
      console.log('✅ User encontrado:', user);
      console.log('📋 user.id:', user.id, '(tipo:', typeof user.id + ')');

      if (!user.id) {
        console.log('❌ user.id inválido');
        alert('❌ Sessão inválida. Faça login novamente.');
        onNavigate('login');
        return;
      }

      // Chamar API
      console.log('📤 Chamando API...');
      console.log('Parâmetros:', {
        userId: user.id,
        currentPasswordLength: currentPassword.length,
        newPasswordLength: newPassword.length
      });

      const response = await apiService.changePassword(
        user.id,
        currentPassword,
        newPassword
      );

      console.log('📥 Resposta:', response);

      if (response.success) {
        console.log('✅ SUCESSO!');
        alert('✅ Senha alterada com sucesso!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => onNavigate('dashboard'), 500);
      } else {
        console.log('⚠️ Success = false');
        alert('❌ Erro ao alterar senha.');
      }

    } catch (error: any) {
      console.error('❌ ERRO:', error);
      
      if (error.message.includes('401')) {
        alert('❌ Senha atual incorreta!');
      } else if (error.message.includes('404')) {
        alert('❌ Usuário não encontrado!');
      } else {
        alert('❌ Erro: ' + error.message);
      }
    } finally {
      setLoading(false);
      console.log('🏁 Finalizou');
    }
  };

  return (
    <motion.div
      className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <div className="bg-card rounded-2xl shadow-xl border border-border p-10">
          {/* Header */}
          <div className="text-center mb-8">
            {/* Ícone LARANJA (único elemento laranja) */}
            <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-500 rounded-xl mb-4 shadow-lg shadow-amber-500/25">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl mb-2">Alterar Senha</h1>
            <p className="text-muted-foreground text-sm">
              Digite sua senha atual e escolha uma nova senha
            </p>
          </div>

          {/* Formulário */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Senha Atual */}
            <div>
              <label className="block mb-2 text-sm font-medium">Senha Atual</label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-12 border border-border rounded-lg bg-input-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  placeholder="Digite sua senha atual"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  disabled={loading}
                >
                  {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Nova Senha */}
            <div>
              <label className="block mb-2 text-sm font-medium">Nova Senha</label>
              <div className="relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-12 border border-border rounded-lg bg-input-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  placeholder="Digite a nova senha"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  disabled={loading}
                >
                  {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">
                Mínimo de 6 caracteres
              </p>
            </div>

            {/* Confirmar Nova Senha */}
            <div>
              <label className="block mb-2 text-sm font-medium">Confirmar Nova Senha</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-12 border border-border rounded-lg bg-input-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  placeholder="Digite a nova senha novamente"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  disabled={loading}
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Requisitos (AZUL) */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm font-medium text-blue-900 mb-2">
                Requisitos da senha:
              </p>
              <ul className="text-xs text-blue-800 space-y-1.5">
                <li className="flex items-center gap-2">
                  <span className={newPassword.length >= 6 ? 'text-green-600 font-bold' : ''}>
                    {newPassword.length >= 6 ? '✓' : '○'} Mínimo 6 caracteres
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className={newPassword !== currentPassword && newPassword ? 'text-green-600 font-bold' : ''}>
                    {newPassword !== currentPassword && newPassword ? '✓' : '○'} Diferente da senha atual
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className={newPassword === confirmPassword && confirmPassword ? 'text-green-600 font-bold' : ''}>
                    {newPassword === confirmPassword && confirmPassword ? '✓' : '○'} Senhas coincidem
                  </span>
                </li>
              </ul>
            </div>

            {/* Botões (AZUL) */}
            <div className="space-y-3 pt-2">
              <button
                type="submit"
                className="w-full py-3.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 font-medium"
                disabled={loading}
              >
                {loading ? 'Alterando...' : 'Alterar Senha'}
              </button>

              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="w-full py-2.5 border-2 border-border rounded-lg hover:bg-secondary transition-colors flex items-center justify-center gap-2 text-sm"
                disabled={loading}
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar ao Dashboard
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
}
