import { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, User } from 'lucide-react';
import type { Screen } from '../App';
import { apiService } from '../services/api';

interface LoginScreenProps {
  onLogin: () => void;
  onNavigate: (screen: Screen) => void;
}

export function LoginScreen({ onLogin, onNavigate }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  // const [showForgotPassword, setShowForgotPassword] = useState(false); // DESATIVADO TEMPORARIAMENTE
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!username || !password) {
      alert('Por favor, preencha todos os campos');
      return;
    }

    setLoading(true);

    try {
      // Validar com a API
      const response = await apiService.login({ username, password });
      
      if (response.success) {
        // Salvar dados do usuário no localStorage
        localStorage.setItem('user', JSON.stringify(response.user));
        
        // Fazer login
        alert(`✅ Bem-vindo, ${response.user.username}!`);
        onLogin();
      }
    } catch (error: any) {
      console.error('Erro no login:', error);
      
      // Mostrar mensagem de erro específica
      if (error.message.includes('401')) {
        alert('❌ Usuário ou senha incorretos!');
      } else if (error.message.includes('403')) {
        alert('❌ Usuário desativado. Entre em contato com o administrador.');
      } else {
        alert('❌ Erro ao fazer login. Verifique sua conexão e tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  // DESATIVADO TEMPORARIAMENTE - Será reativado no futuro
  /*
  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Um e-mail foi enviado com instruções para recuperar a senha!');
    setShowForgotPassword(false);
  };

  if (showForgotPassword) {
    return (
      <motion.div 
        className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
      >
        <motion.div 
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
        >
          <div className="bg-card rounded-2xl shadow-xl border border-border p-10">
            <div className="text-center mb-8">
              <div className="flex justify-center mb-6">
                <div className="text-2xl font-bold text-primary mb-4">UNi</div>
              </div>
              <h1 className="text-2xl mb-2">Esqueci Minha Senha</h1>
              <p className="text-muted-foreground text-sm">Digite seu e-mail para recuperar o acesso</p>
            </div>
            <form onSubmit={handleForgotPassword} className="space-y-5">
              <div>
                <label className="block mb-2 text-sm">E-mail</label>
                <input
                  type="email"
                  className="w-full px-4 py-3 border border-border rounded-lg bg-input-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  placeholder="seu@email.com"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5"
              >
                Enviar Link de Recuperação
              </button>
              <button
                type="button"
                onClick={() => setShowForgotPassword(false)}
                className="w-full py-2.5 text-muted-foreground hover:text-foreground transition-colors text-sm"
              >
                Voltar ao Login
              </button>
            </form>
          </div>
        </motion.div>
      </motion.div>
    );
  }
  */

  // Tela de login principal
  return (
    <motion.div 
      className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeInOut' }}
    >
      <motion.div 
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
      >
        <div className="bg-card rounded-2xl shadow-xl border border-border p-10">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-6">
              <div className="text-3xl font-bold text-primary mb-4">UNi</div>
            </div>
            <h1 className="text-2xl mb-2">Sistema de Notas Fiscais</h1>
            <p className="text-muted-foreground text-sm">Faça login para continuar</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block mb-2 text-sm">Usuário</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg bg-input-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Digite seu usuário"
                required
                disabled={loading}
              />
            </div>
            <div>
              <label className="block mb-2 text-sm">Senha</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg bg-input-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Digite sua senha"
                required
                disabled={loading}
              />
            </div>
            {/* DESATIVADO TEMPORARIAMENTE - Será reativado no futuro
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowForgotPassword(true)}
                className="text-sm text-primary hover:text-primary/80 transition-colors"
                disabled={loading}
              >
                Esqueci minha senha
              </button>
            </div>
            */}
            <button
              type="submit"
              className="w-full py-3.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 text-center disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
}
