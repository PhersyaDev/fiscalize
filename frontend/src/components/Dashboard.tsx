import { FileText, BookOpen, Lock, HelpCircle, LogOut, Menu, ChevronRight } from 'lucide-react';
import type { Screen } from '../App';

// Logo local
const logo = '/logo.png';

interface DashboardProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

export function Dashboard({ onNavigate, onLogout }: DashboardProps) {
  const menuItems = [
    {
      id: 'invoice-form' as Screen,
      title: 'Incluir Cadastro',
      description: 'Adicionar nova nota fiscal',
      icon: FileText,
      color: 'bg-primary',
      colorLight: 'bg-blue-50',
      colorBorder: 'border-primary/20',
    },
    {
      id: 'tutorial' as Screen,
      title: 'Tutorial',
      description: 'Como utilizar o sistema',
      icon: BookOpen,
      color: 'bg-emerald-500',
      colorLight: 'bg-emerald-50',
      colorBorder: 'border-emerald-500/20',
    },
    {
      id: 'change-password' as Screen,
      title: 'Alterar Senha',
      description: 'Trocar senha de acesso',
      icon: Lock,
      color: 'bg-amber-500',
      colorLight: 'bg-amber-50',
      colorBorder: 'border-amber-500/20',
    },
    {
      id: 'support' as Screen,
      title: 'Suporte Técnico',
      description: 'Contato e ajuda',
      icon: HelpCircle,
      color: 'bg-purple-500',
      colorLight: 'bg-purple-50',
      colorBorder: 'border-purple-500/20',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <header className="bg-card shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={logo} alt="Construtora UNi" className="h-12 w-auto" />
            <div className="border-l border-border pl-4">
              <h2 className="text-lg">Sistema de Notas Fiscais</h2>
              <p className="text-sm text-muted-foreground">Tela Inicial</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2.5 text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-secondary"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm">Sair</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-3xl mb-3">Bem-vindo ao Sistema</h1>
          <p className="text-muted-foreground">Selecione uma opção abaixo para continuar</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`group bg-card rounded-2xl shadow-lg border ${item.colorBorder} hover:shadow-xl transition-all duration-300 p-6 text-left hover:-translate-y-1`}
              >
                <div className={`inline-flex items-center justify-center w-14 h-14 ${item.color} rounded-xl mb-5 group-hover:scale-110 transition-transform shadow-lg`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="mb-2 text-lg">{item.title}</h3>
                <p className="text-sm text-muted-foreground mb-4">{item.description}</p>
                <div className="flex items-center text-primary text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Acessar</span>
                  <ChevronRight className="w-4 h-4 ml-1" />
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-card rounded-2xl shadow-lg border border-border p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1 h-8 bg-primary rounded-full"></div>
            <h3 className="text-xl">Processo de Inclusão</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-start gap-4">
              <div className="flex items-center justify-center w-10 h-10 bg-primary text-primary-foreground rounded-xl flex-shrink-0 shadow-lg shadow-primary/25">
                <span className="text-lg">1</span>
              </div>
              <div>
                <h4 className="mb-1">Selfie de Comprovação</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">Tire uma selfie para validação</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="flex items-center justify-center w-10 h-10 bg-primary text-primary-foreground rounded-xl flex-shrink-0 shadow-lg shadow-primary/25">
                <span className="text-lg">2</span>
              </div>
              <div>
                <h4 className="mb-1">Dados da Nota Fiscal</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">Preencha os dados e tire fotos</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="flex items-center justify-center w-10 h-10 bg-primary text-primary-foreground rounded-xl flex-shrink-0 shadow-lg shadow-primary/25">
                <span className="text-lg">3</span>
              </div>
              <div>
                <h4 className="mb-1">Confirmação e Envio</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">Revise e finalize o cadastro</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}