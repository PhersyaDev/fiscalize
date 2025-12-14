import { useState } from 'react';
import { LoadingScreen } from './components/LoadingScreen';
import { LoginScreen } from './components/LoginScreen';
import { Dashboard } from './components/Dashboard';
import { InvoiceForm } from './components/InvoiceForm';
import { TutorialCarousel } from './components/TutorialCarousel';
import { ChangePassword } from './components/ChangePassword';
import { Headset, Mail, Phone, Clock, AlertCircle } from 'lucide-react';

export type Screen = 'loading' | 'login' | 'dashboard' | 'invoice-form' | 'tutorial' | 'change-password' | 'support';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('loading');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const handleLogin = () => {
    setIsAuthenticated(true);
    setCurrentScreen('dashboard');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('user'); // ← Limpar localStorage
    setCurrentScreen('login');
  };

  const navigateTo = (screen: Screen) => {
    setCurrentScreen(screen);
  };

  return (
    <div className="min-h-screen bg-background">
      {currentScreen === 'loading' && (
        <LoadingScreen onLoadingComplete={() => setCurrentScreen('login')} />
      )}
      {currentScreen === 'login' && (
        <LoginScreen onLogin={handleLogin} onNavigate={navigateTo} />
      )}
      {currentScreen === 'dashboard' && isAuthenticated && (
        <Dashboard onNavigate={navigateTo} onLogout={handleLogout} />
      )}
      {currentScreen === 'invoice-form' && isAuthenticated && (
        <InvoiceForm onBack={() => navigateTo('dashboard')} onComplete={() => navigateTo('dashboard')} />
      )}
      {currentScreen === 'tutorial' && isAuthenticated && (
        <TutorialCarousel onBack={() => navigateTo('dashboard')} />
      )}
      {currentScreen === 'change-password' && isAuthenticated && (
        <ChangePassword onNavigate={navigateTo} />
      )}
      {currentScreen === 'support' && isAuthenticated && (
        <SupportScreen onBack={() => navigateTo('dashboard')} />
      )}
    </div>
  );
}

function SupportScreen({ onBack }: { onBack: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="w-full max-w-2xl bg-card rounded-2xl shadow-xl p-6 sm:p-8">
        {/* Header com ícone */}
        <div className="flex items-center gap-4 mb-8">
          <div className="p-4 bg-primary/10 rounded-xl">
            <Headset className="w-10 h-10 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Suporte Técnico</h1>
          </div>
        </div>

        <div className="space-y-6">
          {/* Canais de Contato */}
          <div className="p-5 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200">
            <div className="flex items-center gap-2 mb-4">
              <Mail className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Canais de Contato</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">E-mail</p>
                  <a 
                    href="mailto:ti@somosauni.com.br" 
                    className="text-primary font-medium hover:underline"
                  >
                    ti@somosauni.com.br
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">WhatsApp</p>
                  <a 
                    href="https://wa.me/5531987209751" 
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary font-medium hover:underline"
                  >
                    (31) 98720-9751
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Horário de Atendimento */}
          <div className="p-5 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-green-700" />
              <h3 className="text-lg font-semibold text-foreground">Horário de Atendimento</h3>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <p className="text-foreground font-medium">Segunda a Sexta: 9h às 17h</p>
            </div>
          </div>

          {/* Problemas Comuns */}
          <div className="p-5 bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl border border-amber-200">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="w-5 h-5 text-amber-700" />
              <h3 className="text-lg font-semibold text-foreground">Problemas Comuns</h3>
            </div>
            <ul className="space-y-3">
              <li className="flex gap-3">
                <span className="text-amber-600 font-bold mt-0.5">•</span>
                <div>
                  <p className="font-medium text-foreground">Não consigo fazer login</p>
                  <p className="text-sm text-muted-foreground">Verifique usuário e senha</p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="text-amber-600 font-bold mt-0.5">•</span>
                <div>
                  <p className="font-medium text-foreground">Erro ao validar CNPJ</p>
                  <p className="text-sm text-muted-foreground">Verifique se o CNPJ está correto</p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="text-amber-600 font-bold mt-0.5">•</span>
                <div>
                  <p className="font-medium text-foreground">Câmera não funciona</p>
                  <p className="text-sm text-muted-foreground">Permita acesso à câmera no navegador</p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="text-amber-600 font-bold mt-0.5">•</span>
                <div>
                  <p className="font-medium text-foreground">Erro ao alterar senha</p>
                  <p className="text-sm text-muted-foreground">Entre em contato com o suporte técnico nos canais oficiais</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Botão Voltar */}
        <button
          onClick={onBack}
          className="mt-8 w-full sm:w-auto px-8 py-3 rounded-lg font-medium transition-all shadow-lg"
          style={{
            backgroundColor: '#3b82f6',
            color: '#ffffff',
            border: 'none'
          }}
        >
          <span style={{ color: '#ffffff', fontWeight: '600' }}>Voltar</span>
        </button>
      </div>
    </div>
  );
}
