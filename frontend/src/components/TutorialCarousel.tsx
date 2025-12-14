import { useState } from 'react';
import { ChevronLeft, ChevronRight, X, Camera, FileText, Building2, Calendar, CheckCircle2, Image, CheckSquare, AlertCircle } from 'lucide-react';
import type { Screen } from '../App';

// Logo local
const logo = '/logo.png';

interface TutorialCarouselProps {
  onBack: () => void;
}

interface TutorialSlide {
  id: number;
  title: string;
  description: string;
  tips: string[];
  image: string;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
}

const tutorialSlides: TutorialSlide[] = [
  {
    id: 0,
    title: 'Bem-vindo ao Tutorial',
    description: 'Aprenda a incluir notas fiscais no sistema de forma rápida e eficiente. Este tutorial irá guiá-lo por todas as 9 etapas do processo.',
    tips: [
      'O processo é dividido em etapas simples',
      'Você pode voltar a qualquer momento',
      'Todas as informações são validadas automaticamente'
    ],
    image: 'https://images.unsplash.com/photo-1673515335513-8c6f8e686634?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3ZWxjb21lJTIwdHV0b3JpYWwlMjBndWlkZXxlbnwxfHx8fDE3NjUyMTc0MzJ8MA&ixlib=rb-4.1.0&q=80&w=1080',
    icon: FileText,
    iconColor: 'text-blue-600',
    iconBg: 'bg-blue-100'
  },
  {
    id: 1,
    title: 'Etapa 1: Selfie de Comprovação',
    description: 'A primeira etapa é tirar uma selfie para validação de identidade. Este procedimento garante a autenticidade do cadastro.',
    tips: [
      'Posicione seu rosto dentro da área indicada',
      'Certifique-se de ter boa iluminação',
      'Remova óculos escuros ou acessórios que cobrem o rosto'
    ],
    image: 'https://images.unsplash.com/photo-1662695089339-a2c24231a3ac?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzZWxmaWUlMjBwb3J0cmFpdCUyMHZlcmlmaWNhdGlvbnxlbnwxfHx8fDE3NjUyMTc0Mjh8MA&ixlib=rb-4.1.0&q=80&w=1080',
    icon: Camera,
    iconColor: 'text-purple-600',
    iconBg: 'bg-purple-100'
  },
  {
    id: 2,
    title: 'Etapa 2: Seleção da Obra',
    description: 'Selecione o nome da obra onde o material será utilizado. Use a busca para encontrar rapidamente a obra desejada.',
    tips: [
      'Digite parte do nome da obra para filtrar',
      'Verifique o código da obra antes de confirmar',
      'Caso não encontre, contate o administrador'
    ],
    image: 'https://images.unsplash.com/photo-1630259970029-7b1e1160243e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb25zdHJ1Y3Rpb24lMjBidWlsZGluZyUyMHNpdGV8ZW58MXx8fHwxNzY1MjAzNzUzfDA&ixlib=rb-4.1.0&q=80&w=1080',
    icon: Building2,
    iconColor: 'text-orange-600',
    iconBg: 'bg-orange-100'
  },
  {
    id: 3,
    title: 'Etapa 3: Número da Nota Fiscal',
    description: 'Informe o número da nota fiscal exatamente como aparece no documento. Este número é único e identifica a transação.',
    tips: [
      'Digite apenas números',
      'Confira o número antes de avançar',
      'Verifique se não há espaços ou caracteres especiais'
    ],
    image: 'https://images.unsplash.com/photo-1518893560155-b89cac6db0c7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkb2N1bWVudCUyMGludm9pY2UlMjBwYXBlcnxlbnwxfHx8fDE3NjUyMTc0Mjl8MA&ixlib=rb-4.1.0&q=80&w=1080',
    icon: FileText,
    iconColor: 'text-blue-600',
    iconBg: 'bg-blue-100'
  },
  {
    id: 4,
    title: 'Etapa 4: CNPJ do Credor',
    description: 'Digite o CNPJ da empresa fornecedora (credor). O sistema valida automaticamente o formato e a validade do CNPJ.',
    tips: [
      'Digite no formato: 00.000.000/0000-00',
      'O sistema valida automaticamente',
      'Confira se o CNPJ está correto na nota fiscal'
    ],
    image: 'https://images.unsplash.com/photo-1581115761254-a154423791e3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMGNvbXBhbnklMjByZWdpc3RyYXRpb258ZW58MXx8fHwxNzY1MjE3NDMwfDA&ixlib=rb-4.1.0&q=80&w=1080',
    icon: Building2,
    iconColor: 'text-indigo-600',
    iconBg: 'bg-indigo-100'
  },
  {
    id: 5,
    title: 'Etapa 5: CNPJ da Empresa',
    description: 'Informe o CNPJ da sua empresa (destinatário). Este campo também é validado automaticamente pelo sistema.',
    tips: [
      'Use o CNPJ da empresa contratante',
      'Verifique se corresponde ao da nota fiscal',
      'Em caso de dúvida, consulte o setor financeiro'
    ],
    image: 'https://images.unsplash.com/photo-1581115761254-a154423791e3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMGNvbXBhbnklMjByZWdpc3RyYXRpb258ZW58MXx8fHwxNzY1MjE3NDMwfDA&ixlib=rb-4.1.0&q=80&w=1080',
    icon: Building2,
    iconColor: 'text-teal-600',
    iconBg: 'bg-teal-100'
  },
  {
    id: 6,
    title: 'Etapa 6: Data de Emissão',
    description: 'Selecione a data de emissão da nota fiscal. Esta data deve corresponder exatamente à que consta no documento.',
    tips: [
      'Use o calendário para selecionar a data',
      'Verifique o formato DD/MM/AAAA',
      'Não pode ser uma data futura'
    ],
    image: 'https://images.unsplash.com/photo-1642489069222-3b8f36c0e89e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYWxlbmRhciUyMGRhdGUlMjBzY2hlZHVsZXxlbnwxfHx8fDE3NjUyMTc0MzB8MA&ixlib=rb-4.1.0&q=80&w=1080',
    icon: Calendar,
    iconColor: 'text-pink-600',
    iconBg: 'bg-pink-100'
  },
  {
    id: 7,
    title: 'Etapa 7: Avaliação da Qualidade',
    description: 'Responda às 5 perguntas sobre a qualidade do material e serviço. Esta avaliação é fundamental para o controle de qualidade.',
    tips: [
      'Responda "Sim" ou "Não" para cada pergunta',
      'Preencha o campo de observações obrigatório',
      'Respostas negativas geram alerta para Suprimentos',
      'Verifique o status: Conforme ou Não Conforme'
    ],
    image: 'https://images.unsplash.com/photo-1625384827802-1118262acfa6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxxdWFsaXR5JTIwY2hlY2tsaXN0JTIwaW5zcGVjdGlvbnxlbnwxfHx8fDE3NjUyMTc0MzB8MA&ixlib=rb-4.1.0&q=80&w=1080',
    icon: CheckSquare,
    iconColor: 'text-emerald-600',
    iconBg: 'bg-emerald-100'
  },
  {
    id: 8,
    title: 'Etapa 8: Fotos da NF e Material',
    description: 'Tire ou faça upload das fotos obrigatórias: nota fiscal completa e material recebido. As fotos são essenciais para comprovação.',
    tips: [
      'Fotografe a nota fiscal por completo',
      'Tire foto clara do material recebido',
      'Você pode usar a câmera ou fazer upload',
      'Certifique-se de que as fotos estão nítidas'
    ],
    image: 'https://images.unsplash.com/photo-1711289469553-d14537c6b636?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYW1lcmElMjBwaG90b2dyYXBoeSUyMGNhcHR1cmV8ZW58MXx8fHwxNzY1MDkyMzc5fDA&ixlib=rb-4.1.0&q=80&w=1080',
    icon: Image,
    iconColor: 'text-violet-600',
    iconBg: 'bg-violet-100'
  },
  {
    id: 9,
    title: 'Etapa 9: Confirmação Final',
    description: 'Revise todas as informações inseridas e confirme o envio. Após a confirmação, a nota fiscal será registrada no sistema.',
    tips: [
      'Revise todos os dados preenchidos',
      'Verifique se todas as fotos foram anexadas',
      'Após confirmar, o cadastro será finalizado',
      'Você receberá uma confirmação de sucesso'
    ],
    image: 'https://images.unsplash.com/photo-1758600587781-e98ef705ab0e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0aHVtYnMlMjB1cCUyMHN1Y2Nlc3N8ZW58MXx8fHwxNzY1MjE3NDM1fDA&ixlib=rb-4.1.0&q=80&w=1080',
    icon: CheckCircle2,
    iconColor: 'text-green-600',
    iconBg: 'bg-green-100'
  }
];

export function TutorialCarousel({ onBack }: TutorialCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = () => {
    if (currentSlide < tutorialSlides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const slide = tutorialSlides[currentSlide];
  const Icon = slide.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      {/* Header */}
      <header className="bg-card shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={logo} alt="Construtora UNi" className="h-12 w-auto" />
            <div className="border-l border-border pl-4">
              <h2 className="text-lg">Sistema de Notas Fiscais</h2>
              <p className="text-sm text-muted-foreground">Tutorial</p>
            </div>
          </div>
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2.5 text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-secondary"
          >
            <X className="w-5 h-5" />
            <span className="text-sm">Fechar</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm">
              Slide {currentSlide + 1} de {tutorialSlides.length}
            </p>
            <p className="text-sm text-muted-foreground">
              {Math.round(((currentSlide + 1) / tutorialSlides.length) * 100)}% completo
            </p>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-500 rounded-full"
              style={{ width: `${((currentSlide + 1) / tutorialSlides.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Carousel */}
        <div className="relative">
          {/* Slide Content */}
          <div className="bg-card rounded-2xl shadow-xl border border-border overflow-hidden">
            {/* Image */}
            <div className="relative h-80 overflow-hidden">
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
              <div className="absolute bottom-6 left-6">
                <div className={`inline-flex items-center justify-center w-16 h-16 ${slide.iconBg} rounded-2xl shadow-lg`}>
                  <Icon className={`w-8 h-8 ${slide.iconColor}`} />
                </div>
              </div>

              {/* Navigation Arrows - Positioned on Image */}
              {currentSlide > 0 && (
                <button
                  onClick={prevSlide}
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center border-2 border-primary hover:scale-110"
                  aria-label="Slide anterior"
                >
                  <ChevronLeft className="w-6 h-6 text-primary" />
                </button>
              )}
              
              {currentSlide < tutorialSlides.length - 1 && (
                <button
                  onClick={nextSlide}
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center border-2 border-primary hover:scale-110"
                  aria-label="Próximo slide"
                >
                  <ChevronRight className="w-6 h-6 text-primary" />
                </button>
              )}
            </div>

            {/* Content */}
            <div className="p-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="inline-flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-lg shadow-lg shadow-primary/25">
                  <span className="text-sm">{slide.id === 0 ? '📖' : slide.id}</span>
                </span>
                <h2 className="text-2xl">{slide.title}</h2>
              </div>

              <p className="text-muted-foreground mb-6 leading-relaxed">
                {slide.description}
              </p>

              {/* Tips */}
              <div className="bg-blue-50 border-l-4 border-primary rounded-lg p-5">
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle className="w-5 h-5 text-primary" />
                  <h4 className="text-primary">Dicas Importantes</h4>
                </div>
                <ul className="space-y-2">
                  {slide.tips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-slate-700">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Navigation Hint */}
              {slide.id === 0 && (
                <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <span>Use as setas para navegar</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              )}

              {slide.id === tutorialSlides.length - 1 && (
                <div className="mt-6 flex justify-center">
                  <button
                    onClick={onBack}
                    className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5"
                  >
                    Começar a Incluir Cadastro
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Dots Navigation */}
          <div className="flex justify-center gap-2 mt-6">
            {tutorialSlides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentSlide ? 'bg-primary scale-125' : 'bg-gray-300 hover:bg-gray-400'
                }`}
                aria-label={`Ir para slide ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Quick Tips */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-card rounded-xl shadow-md border border-border p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Camera className="w-5 h-5 text-blue-600" />
              </div>
              <h4>Fotos Nítidas</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              Certifique-se de que todas as fotos estejam bem iluminadas e focadas
            </p>
          </div>

          <div className="bg-card rounded-xl shadow-md border border-border p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                <CheckSquare className="w-5 h-5 text-emerald-600" />
              </div>
              <h4>Validação Automática</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              O sistema valida automaticamente CNPJs e outros dados importantes
            </p>
          </div>

          <div className="bg-card rounded-xl shadow-md border border-border p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-purple-600" />
              </div>
              <h4>Suporte Disponível</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              Em caso de dúvidas, acesse o menu de Suporte Técnico
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}