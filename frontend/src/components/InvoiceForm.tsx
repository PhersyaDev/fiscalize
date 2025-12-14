import { EnterpriseSelect } from './EnterpriseSelect';
import { CameraCapture } from './CameraCapture';
import { CompanyCNPJValidator } from './CompanyCNPJValidator';
import { CNPJValidator } from './CNPJValidator';
import { apiService } from '../services/api';
import { useState, useRef } from 'react';
import { Camera, CheckCircle, ArrowLeft, ArrowRight, Upload, X, Search } from 'lucide-react';

// Logo local
const logo = '/logo.png';

interface InvoiceFormProps {
  onBack: () => void;
  onComplete: () => void;
}

interface FormData {
  workName: string;
  enterpriseId?: number;
  invoiceNumber: string;
  creditorCNPJ: string;
  companyCNPJ: string;
  issueDate: string;
  qualityQuantity: string;
  qualityVisual: string;
  qualityDimensional: string;
  qualityDeadline: string;
  qualityInvoiceData: string;
  qualityObservations: string;
  observation: string;
  selfiePhoto: string | null;
  invoicePhoto: string | null;
  materialPhoto: string | null;
  // NOVOS CAMPOS - Pedido de Compra
  purchaseOrderNumber: string;
  purchaseOrderMentioned: string;
}

export function InvoiceForm({ onBack, onComplete }: InvoiceFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [dateError, setDateError] = useState('');
  const [formData, setFormData] = useState<FormData>({
    workName: '',
    enterpriseId: undefined,
    invoiceNumber: '',
    creditorCNPJ: '',
    companyCNPJ: '',
    issueDate: '',
    qualityQuantity: '',
    qualityVisual: '',
    qualityDimensional: '',
    qualityDeadline: '',
    qualityInvoiceData: '',
    qualityObservations: '',
    observation: '',
    selfiePhoto: null,
    invoicePhoto: null,
    materialPhoto: null,
    // NOVOS CAMPOS
    purchaseOrderNumber: '',
    purchaseOrderMentioned: '',
  });

  const totalSteps = 10; // Atualizado de 9 para 10

  const validateCNPJ = (cnpj: string): boolean => {
    // Validação básica de formato
    const cleanCNPJ = cnpj.replace(/[^\d]/g, '');
    return cleanCNPJ.length === 14;
  };

  const handleDateChange = (dateString: string) => {
    const selectedDate = new Date(dateString);
    const today = new Date();
    
    // Zerar as horas para comparar apenas as datas
    today.setHours(23, 59, 59, 999);
    selectedDate.setHours(0, 0, 0, 0);
    
    // Verificar se é data futura
    if (selectedDate > today) {
      setDateError('⚠️ Consulte corretamente a data de emissão na nota fiscal.');
      setFormData({ ...formData, issueDate: '' }); // Limpa o campo
      return;
    }
    
    // Data válida
    setDateError('');
    setFormData({ ...formData, issueDate: dateString });
  };

  const formatCNPJ = (value: string): string => {
    const numbers = value.replace(/[^\d]/g, '');
    if (numbers.length <= 14) {
      return numbers.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
    }
    return value;
  };

  const handleNext = () => {
    if (currentStep === 1 && !formData.selfiePhoto) {
      alert('Por favor, tire a selfie antes de continuar');
      return;
    }
    if (currentStep === 2 && !formData.workName.trim()) {
      alert('Por favor, informe o nome da obra');
      return;
    }
    if (currentStep === 3 && !validateCNPJ(formData.creditorCNPJ)) {
      alert('Por favor, informe um CNPJ válido do credor');
      return;
    }
    if (currentStep === 4 && !validateCNPJ(formData.companyCNPJ)) {
      alert('Por favor, informe um CNPJ válido da empresa');
      return;
    }
    if (currentStep === 5 && !formData.invoiceNumber) {
      alert('Por favor, informe o número da nota fiscal');
      return;
    }
    if (currentStep === 6 && !formData.issueDate) {
      alert('Por favor, informe a data de emissão');
      return;
    }
    if (currentStep === 7) {
      if (!formData.purchaseOrderNumber.trim()) {
        alert('Por favor, informe o número do pedido de compra');
        return;
      }
      if (!formData.purchaseOrderMentioned) {
        alert('Por favor, indique se a nota fiscal menciona o pedido de compra');
        return;
      }
    }
    if (currentStep === 8) {
      const hasNegativeAnswer = [
        formData.qualityQuantity,
        formData.qualityVisual,
        formData.qualityDimensional,
        formData.qualityDeadline,
        formData.qualityInvoiceData
      ].some(answer => answer === 'Não');
      
      if (!formData.qualityQuantity || !formData.qualityVisual || !formData.qualityDimensional || 
          !formData.qualityDeadline || !formData.qualityInvoiceData) {
        alert('Por favor, responda todas as perguntas da avaliação de qualidade');
        return;
      }
      
      if (hasNegativeAnswer && !formData.qualityObservations.trim()) {
        alert('Por favor, preencha o campo de observações');
        return;
      }
    }
    if (currentStep === 9 && !formData.invoicePhoto) {
      alert('Por favor, tire a foto da Nota Fiscal');
      return;
    }
    if (currentStep === 9 && !formData.materialPhoto) {
      alert('Por favor, tire a foto do Material Recebido');
      return;
    }
    setCurrentStep(prev => Math.min(prev + 1, totalSteps));
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

const handleComplete = async () => {
  // Validações
  if (!formData.selfiePhoto || !formData.invoicePhoto || !formData.materialPhoto) {
    alert('❌ Por favor, tire todas as 3 fotos obrigatórias!');
    return;
  }

  if (!formData.workName || !formData.invoiceNumber || !formData.creditorCNPJ || 
      !formData.companyCNPJ || !formData.issueDate) {
    alert('❌ Por favor, preencha todos os campos obrigatórios!');
    return;
  }

  // NOVA VALIDAÇÃO - Pedido de Compra
  if (!formData.purchaseOrderNumber.trim() || !formData.purchaseOrderMentioned) {
    alert('❌ Por favor, preencha os dados do pedido de compra!');
    return;
  }

  // Validar data (já validada em tempo real)
  if (dateError) {
    alert('❌ Corrija a data de emissão antes de finalizar!');
    return;
  }

  // Validar CNPJs
  if (!validateCNPJ(formData.creditorCNPJ)) {
    alert('❌ CNPJ do Credor inválido! Deve conter 14 dígitos.');
    return;
  }

  if (!validateCNPJ(formData.companyCNPJ)) {
    alert('❌ CNPJ da Empresa inválido! Deve conter 14 dígitos.');
    return;
  }

  setLoading(true);

  try {
    // Buscar usuário logado do localStorage
    const userStr = localStorage.getItem('user');
    
    if (!userStr) {
      alert('❌ Erro: Sessão expirada. Faça login novamente.');
      window.location.reload(); // Força logout
      return;
    }

    const user = JSON.parse(userStr);
    
    console.log('🔍 Usuário logado:', user);
    console.log('🔍 Enviando nota fiscal para userId:', user.id);

    // Preparar dados para envio
    const invoiceData = {
      userId: user.id, // ← USA O ID DO USUÁRIO LOGADO!
      workName: formData.workName,
      enterpriseId: formData.enterpriseId,
      invoiceNumber: formData.invoiceNumber,
      creditorCNPJ: formData.creditorCNPJ,
      companyCNPJ: formData.companyCNPJ,
      issueDate: formData.issueDate,
      qualityQuantity: formData.qualityQuantity,
      qualityVisual: formData.qualityVisual,
      qualityDimensional: formData.qualityDimensional,
      qualityDeadline: formData.qualityDeadline,
      qualityInvoiceData: formData.qualityInvoiceData,
      qualityObservations: formData.qualityObservations || '',
      observation: formData.observation || '',
      selfiePhoto: formData.selfiePhoto,
      invoicePhoto: formData.invoicePhoto,
      materialPhoto: formData.materialPhoto,
      // NOVOS CAMPOS
      purchaseOrderNumber: formData.purchaseOrderNumber,
      purchaseOrderMentioned: formData.purchaseOrderMentioned,
    };

    // Enviar para a API
    const response = await apiService.createInvoice(invoiceData);

    if (response.success) {
      alert(`✅ Nota fiscal #${response.invoiceId} cadastrada com sucesso por ${user.username}!`);
      onComplete();
    }
  } catch (error: any) {
    console.error('❌ Erro ao salvar nota fiscal:', error);
    
    if (error.message.includes('401')) {
      alert('❌ Sessão expirada. Faça login novamente.');
      window.location.reload();
    } else if (error.message.includes('400')) {
      alert('❌ Dados inválidos. Verifique todos os campos.');
    } else {
      alert('❌ Erro ao cadastrar nota fiscal. Tente novamente.');
    }
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      {/* Header */}
      <header className="bg-card shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={logo} alt="Construtora UNi" className="h-12 w-auto" />
            <div className="border-l border-border pl-4">
              <h2 className="text-lg">Incluir Cadastro</h2>
              <p className="text-sm text-muted-foreground">
                Etapa {currentStep} de {totalSteps}
              </p>
            </div>
          </div>
          <button
            onClick={currentStep === 1 ? onBack : handleBack}
            className="flex items-center gap-2 px-4 py-2.5 text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-secondary"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm">{currentStep === 1 ? 'Voltar ao Menu' : 'Voltar'}</span>
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            <span className="text-sm">Progresso</span>
            <span className="text-sm text-muted-foreground">
              {currentStep} de {totalSteps}
            </span>
          </div>
          <div className="w-full bg-secondary rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-primary h-full rounded-full transition-all duration-500"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        {/* Form Steps */}
        <div className="bg-card rounded-2xl shadow-xl border border-border p-8">
          {currentStep === 1 && (
            <SelfieStep 
              photo={formData.selfiePhoto}
              onPhotoCapture={(photo) => setFormData(prev => ({ ...prev, selfiePhoto: photo }))}
            />
          )}

          {currentStep === 2 && (
  <div className="space-y-4">
    {/* CSS INLINE - Funciona sempre! */}
    <style>{`
      div[class*="absolute z-"] {
        border: 2px solid #5f5b5bff !important;
        border-radius: 2px #5f5b5bff !important;
        background: white !important;
      }
      
      div[class*="sticky top-0"] {
        background: #ffffffff !important;
        color: black !important;
        font-size: 18px !important;
        font-weight: bold !important;
        padding: 16px !important;
      }
    `}</style>
    
    <EnterpriseSelect
      value={formData.workName}
      onChange={(workName, enterpriseId) => 
        setFormData({ ...formData, workName, enterpriseId })
      }
    />
  </div>
)}

          {currentStep === 3 && (
            <div className="space-y-4">
              <CNPJValidator
                value={formData.creditorCNPJ}
                onChange={(value) => setFormData({ ...formData, creditorCNPJ: value })}
                label="CNPJ do Credor"
                placeholder="00.000.000/0000-00"
              />
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-4">
              <CompanyCNPJValidator
                value={formData.companyCNPJ}
                onChange={(value) => setFormData({ ...formData, companyCNPJ: value })}
                label="CNPJ da Empresa"
                placeholder="00.000.000/0000-00"
              />
            </div>
          )}

          {currentStep === 5 && (
            <div className="space-y-4">
              <h3>Número da Nota Fiscal</h3>
              <p className="text-muted-foreground">Digite o número da nota fiscal</p>
              <input
                type="text"
                value={formData.invoiceNumber}
                onChange={(e) => {
                  const numericValue = e.target.value.replace(/[^\d]/g, '');
                  setFormData(prev => ({ ...prev, invoiceNumber: numericValue }));
                }}
                className="w-full px-4 py-3 border rounded-md bg-input-background"
                placeholder="Ex: 12345"
              />
            </div>
          )}

          {currentStep === 6 && (
            <div className="space-y-4">
              <h3>Data de Emissão da NF</h3>
              <p className="text-muted-foreground">Informe a data de emissão da nota fiscal</p>
              <div>
                <input
                  type="date"
                  value={formData.issueDate}
                  onChange={(e) => handleDateChange(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  className={`w-full px-4 py-2 border rounded-md bg-input-background ${
                    dateError ? 'border-red-500' : ''
                  }`}
                  required
                />
                {dateError && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                    {dateError}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* ETAPA 7 - Pedido de Compra (MOVIDA) */}
          {currentStep === 7 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl mb-2">Identificação do Pedido de Compra</h3>
                <p className="text-muted-foreground text-sm">Informe os dados do pedido de compra</p>
              </div>

              {/* Campo de número do pedido */}
              <div>
                <label className="block mb-2 text-sm font-medium">
                  Número do pedido de compra <span className="text-destructive">*</span>
                </label>
                <input
                  type="text"
                  value={formData.purchaseOrderNumber}
                  onChange={(e) => {
                    const numericValue = e.target.value.replace(/[^\d]/g, '');
                    setFormData(prev => ({ ...prev, purchaseOrderNumber: numericValue }));
                  }}
                  className="w-full px-4 py-3 border border-border rounded-lg bg-input-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  placeholder="Ex: 12345"
                  required
                />
                <p className="text-sm text-muted-foreground mt-2">
                  Informe o número exatamente como consta no sistema ou na nota fiscal.
                </p>
              </div>

              {/* Alerta/Observação */}
              <div className="bg-blue-50 border-2 border-blue-500 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-sm font-bold">i</span>
                  </div>
                  <div>
                    <p className="text-blue-900 text-sm">
                      Caso você não saiba o número do pedido de compra, valide essa informação com o administrativo da obra antes de continuar. O preenchimento correto deste campo é essencial para o lançamento fiscal.
                    </p>
                  </div>
                </div>
              </div>

              {/* Campo Sim/Não */}
              <div className="border border-border rounded-lg p-4 bg-white">
                <h4 className="mb-4 font-medium">Esta nota fiscal está mencionando o número do pedido de compra?</h4>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, purchaseOrderMentioned: 'Sim' }))}
                    className={`flex-1 py-3 px-4 rounded-md border-2 transition-all font-medium ${
                      formData.purchaseOrderMentioned === 'Sim'
                        ? 'border-green-600 bg-green-50 text-green-700'
                        : 'border-border hover:border-green-600/50'
                    }`}
                  >
                    Sim
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, purchaseOrderMentioned: 'Não' }))}
                    className={`flex-1 py-3 px-4 rounded-md border-2 transition-all font-medium ${
                      formData.purchaseOrderMentioned === 'Não'
                        ? 'border-red-600 bg-red-50 text-red-700'
                        : 'border-border hover:border-red-600/50'
                    }`}
                  >
                    Não
                  </button>
                </div>
              </div>
            </div>
          )}

          {currentStep === 8 && (
            <QualityEvaluationStep
              qualityQuantity={formData.qualityQuantity}
              qualityVisual={formData.qualityVisual}
              qualityDimensional={formData.qualityDimensional}
              qualityDeadline={formData.qualityDeadline}
              qualityInvoiceData={formData.qualityInvoiceData}
              qualityObservations={formData.qualityObservations}
              onAnswerChange={(field, value) => setFormData(prev => ({ ...prev, [field]: value }))}
            />
          )}

          {currentStep === 9 && (
            <PhotosStep
              invoicePhoto={formData.invoicePhoto}
              materialPhoto={formData.materialPhoto}
              observation={formData.observation}
              onInvoicePhotoCapture={(photo) => setFormData(prev => ({ ...prev, invoicePhoto: photo }))}
              onMaterialPhotoCapture={(photo) => setFormData(prev => ({ ...prev, materialPhoto: photo }))}
              onObservationChange={(obs) => setFormData(prev => ({ ...prev, observation: obs }))}
            />
          )}

          {/* ETAPA 10 - Confirmação (antiga etapa 9) */}
          {currentStep === 10 && (
            <ConfirmationStep formData={formData} />
          )}

          {/* Navigation Buttons */}
          <div className="flex gap-4 mt-8">
            {currentStep > 1 && (
              <button
                onClick={handleBack}
                className="flex items-center gap-2 px-6 py-3 border-2 border-border rounded-lg hover:bg-secondary transition-all"
              >
                <ArrowLeft className="w-5 h-5" />
                Anterior
              </button>
            )}
            {currentStep < totalSteps ? (
              <button
                onClick={handleNext}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5"
              >
                Próximo
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={handleComplete}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: loading ? '#15803d' : '#16a34a',
                  color: '#ffffff',
                  border: 'none'
                }}
              >
                <CheckCircle className="w-5 h-5" style={{ color: '#ffffff' }} />
                <span style={{ color: '#ffffff', fontWeight: '600' }}>
                  {loading ? 'Salvando...' : 'Finalizar Cadastro'}
                </span>
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function QualityEvaluationStep({
  qualityQuantity,
  qualityVisual,
  qualityDimensional,
  qualityDeadline,
  qualityInvoiceData,
  qualityObservations,
  onAnswerChange,
}: {
  qualityQuantity: string;
  qualityVisual: string;
  qualityDimensional: string;
  qualityDeadline: string;
  qualityInvoiceData: string;
  qualityObservations: string;
  onAnswerChange: (field: string, value: string) => void;
}) {
    const questions = [
    {
      field: 'qualityQuantity',
      title: 'A quantidade recebida está conforme o pedido?',
      subtitle: 'Confere com o número de itens e unidades da ordem de compra.',
      value: qualityQuantity,
    },
    {
      field: 'qualityVisual',
      title: 'A inspeção visual está conforme?',
      subtitle: 'Verifique se há avarias, sujeira, ferrugem ou embalagem danificada.',
      value: qualityVisual,
    },
    {
      field: 'qualityDimensional',
      title: 'As dimensões estão conforme a especificação?',
      subtitle: 'Cheque se medidas, peso ou volume estão dentro das especificações.',
      value: qualityDimensional,
    },
    {
      field: 'qualityDeadline',
      title: 'O prazo de entrega foi cumprido?',
      subtitle: 'Confirme se o material chegou dentro do prazo acordado.',
      value: qualityDeadline,
    },
    {
      field: 'qualityInvoiceData',
      title: 'Os dados de faturamento estão corretos?',
      subtitle: 'Verifique se os dados da nota fiscal batem com o pedido e o fornecedor.',
      value: qualityInvoiceData,
    },
  ];

  const hasNegativeAnswer = questions.some(q => q.value === 'Não');
  const allAnswered = questions.every(q => q.value !== '');
  const evaluationStatus = allAnswered ? (hasNegativeAnswer ? 'Não conforme' : 'Conforme') : '';

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2">Etapa de Avaliação da Qualidade</h3>
        <p className="text-muted-foreground mb-6">Responda às perguntas abaixo para avaliar a qualidade do recebimento</p>
      </div>

      <div className="space-y-6">
        {questions.map((question) => (
          <div key={question.field} className="border border-border rounded-lg p-4">
            <h4 className="mb-1">{question.title}</h4>
            <p className="text-sm text-muted-foreground mb-4">{question.subtitle}</p>
            
            <div className="flex gap-4">
              <button
                onClick={() => onAnswerChange(question.field, 'Sim')}
                className={`flex-1 py-2 px-4 rounded-md border-2 transition-all ${
                  question.value === 'Sim'
                    ? 'border-green-600 bg-green-50 text-green-700'
                    : 'border-border hover:border-green-600/50'
                }`}
              >
                Sim
              </button>
              <button
                onClick={() => onAnswerChange(question.field, 'Não')}
                className={`flex-1 py-2 px-4 rounded-md border-2 transition-all ${
                  question.value === 'Não'
                    ? 'border-red-600 bg-red-50 text-red-700'
                    : 'border-border hover:border-red-600/50'
                }`}
              >
                Não
              </button>
            </div>
          </div>
        ))}
      </div>

      {hasNegativeAnswer && (
        <div className="space-y-4">
          <div className="bg-orange-50 border-2 border-orange-500 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-orange-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                !
              </div>
              <div>
                <p className="text-orange-900">
                  Entre em contato com o responsável da equipe de Suprimentos pela compra para tomar as medidas cabíveis.
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="block mb-2">
              Observações <span className="text-destructive">*</span>
            </label>
            <textarea
              value={qualityObservations}
              onChange={(e) => onAnswerChange('qualityObservations', e.target.value)}
              className="w-full px-4 py-3 border rounded-md bg-input-background resize-none"
              rows={5}
              placeholder="Descreva detalhadamente as não conformidades identificadas..."
              required
            />
          </div>
        </div>
      )}

      {evaluationStatus && (
        <div className={`p-4 rounded-lg border-2 ${
          evaluationStatus === 'Conforme' 
            ? 'bg-green-50 border-green-500' 
            : 'bg-red-50 border-red-500'
        }`}>
          <p className="text-sm text-muted-foreground mb-1">Status da Avaliação</p>
          <p className={`text-lg ${
            evaluationStatus === 'Conforme' ? 'text-green-700' : 'text-red-700'
          }`}>
            {evaluationStatus}
          </p>
        </div>
      )}
    </div>
  );
}

function WorkSelectionStep({
  workName,
  onWorkChange,
}: {
  workName: string;
  onWorkChange: (work: string) => void;
}) {
  const [searchTerm, setSearchTerm] = useState('');
  
  const works = [
    'Obra Edifício Central',
    'Obra Complexo Norte',
    'Obra Shopping Sul',
    'Obra Residencial Jardins',
    'Obra Industrial Leste',
    'Obra Hospital Oeste',
    'Obra Escola Municipal',
    'Obra Ponte Nova',
    'Obra Torre Empresarial',
    'Obra Condomínio Parque Verde',
    'Obra Estádio Municipal',
    'Obra Aeroporto Internacional',
    'Obra Shopping Center Plaza',
    'Obra Hospital Regional',
    'Obra Universidade Campus Sul',
    'Obra Rodovia BR-101',
    'Obra Metrô Linha Verde',
    'Obra Conjunto Habitacional',
    'Obra Centro Comercial',
    'Obra Fábrica Automóveis',
    'Obra Terminal Rodoviário',
    'Obra Usina Solar',
    'Obra Parque Tecnológico',
    'Obra Marina Resort',
    'Obra Clube Esportivo',
  ];

  const filteredWorks = works.filter(work =>
    work.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div>
        <h3 className="mb-2">Selecione a Obra</h3>
        <p className="text-muted-foreground mb-4">Escolha a obra onde o material será utilizado</p>
        
        {/* Campo de Busca */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border rounded-md bg-input-background"
            placeholder="Buscar obra..."
          />
        </div>
        
        {/* Lista de Obras com Scroll */}
        <div className="max-h-96 overflow-y-auto space-y-3 pr-2">
          {filteredWorks.length > 0 ? (
            filteredWorks.map((work) => (
              <button
                key={work}
                onClick={() => onWorkChange(work)}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                  workName === work
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50 hover:bg-accent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      workName === work
                        ? 'border-primary bg-primary'
                        : 'border-muted-foreground'
                    }`}
                  >
                    {workName === work && (
                      <div className="w-2.5 h-2.5 bg-primary-foreground rounded-full" />
                    )}
                  </div>
                  <span className={workName === work ? 'font-medium' : ''}>
                    {work}
                  </span>
                </div>
              </button>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>Nenhuma obra encontrada com "{searchTerm}"</p>
            </div>
          )}
        </div>
        
        {searchTerm && filteredWorks.length > 0 && (
          <p className="text-sm text-muted-foreground mt-3">
            {filteredWorks.length} obra{filteredWorks.length !== 1 ? 's' : ''} encontrada{filteredWorks.length !== 1 ? 's' : ''}
          </p>
        )}
      </div>
    </div>
  );
}

function SelfieStep({ photo, onPhotoCapture }: { photo: string | null; onPhotoCapture: (photo: string) => void }) {
  return (
    <CameraCapture
      photo={photo}
      onPhotoCapture={onPhotoCapture}
      title="Inclusão de Selfie para Comprovação"
      description="Tire uma selfie para validar sua identidade"
      cameraMode="user" // Câmera frontal
    />
  );
}

function PhotosStep({
  invoicePhoto,
  materialPhoto,
  observation,
  onInvoicePhotoCapture,
  onMaterialPhotoCapture,
  onObservationChange,
}: {
  invoicePhoto: string | null;
  materialPhoto: string | null;
  observation: string;
  onInvoicePhotoCapture: (photo: string) => void;
  onMaterialPhotoCapture: (photo: string) => void;
  onObservationChange: (obs: string) => void;
}) {
  return (
    <div className="space-y-8">
      {/* Foto da Nota Fiscal */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <span className="text-destructive text-lg">*</span>
          <span className="text-sm text-muted-foreground">Obrigatório</span>
        </div>
        <CameraCapture
          photo={invoicePhoto}
          onPhotoCapture={onInvoicePhotoCapture}
          title="Foto da Nota Fiscal"
          description="Tire uma foto clara da nota fiscal"
          cameraMode="environment"
        />
      </div>

      {/* Divisor */}
      <div className="border-t border-border"></div>

      {/* Foto do Material */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <span className="text-destructive text-lg">*</span>
          <span className="text-sm text-muted-foreground">Obrigatório</span>
        </div>
        <CameraCapture
          photo={materialPhoto}
          onPhotoCapture={onMaterialPhotoCapture}
          title="Foto do Material Recebido"
          description="Tire uma foto do material recebido"
          cameraMode="environment"
        />
      </div>

      {/* Divisor */}
      <div className="border-t border-border"></div>

      {/* Observação */}
      <div>
        <label className="block mb-2 text-lg font-semibold">Observação</label>
        <p className="text-sm text-muted-foreground mb-3">Opcional - Adicione informações adicionais se necessário</p>
        <textarea
          value={observation}
          onChange={(e) => onObservationChange(e.target.value)}
          className="w-full px-4 py-3 border border-border rounded-lg bg-input-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none"
          rows={4}
          placeholder="Ex: Material chegou com embalagem danificada, mas produto está em bom estado..."
        />
      </div>
    </div>
  );
}

function ConfirmationStep({ formData }: { formData: FormData }) {
  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-600" />
        <h3>Confirmação dos Dados</h3>
        <p className="text-muted-foreground">Revise as informações antes de finalizar</p>
      </div>

      <div className="space-y-4">
        <div className="p-4 bg-muted rounded-md">
          <p className="text-sm text-muted-foreground">Nome da Obra</p>
          <p>{formData.workName}</p>
        </div>
        <div className="p-4 bg-muted rounded-md">
          <p className="text-sm text-muted-foreground">Número da NF</p>
          <p>{formData.invoiceNumber}</p>
        </div>
        <div className="p-4 bg-muted rounded-md">
          <p className="text-sm text-muted-foreground">CNPJ do Credor</p>
          <p>{formData.creditorCNPJ}</p>
        </div>
        <div className="p-4 bg-muted rounded-md">
          <p className="text-sm text-muted-foreground">CNPJ da Empresa</p>
          <p>{formData.companyCNPJ}</p>
        </div>
        <div className="p-4 bg-muted rounded-md">
          <p className="text-sm text-muted-foreground">Data de Emissão</p>
          <p>{new Date(formData.issueDate).toLocaleDateString('pt-BR')}</p>
        </div>
        {/* NOVO - Pedido de Compra */}
        <div className="p-4 bg-blue-50 border-2 border-blue-500 rounded-md">
          <p className="text-sm text-muted-foreground mb-2">Pedido de Compra</p>
          <div className="space-y-1">
            <p><strong>Número:</strong> {formData.purchaseOrderNumber}</p>
            <p><strong>Mencionado na NF:</strong> {formData.purchaseOrderMentioned}</p>
          </div>
        </div>
        <div className="p-4 bg-muted rounded-md">
          <p className="text-sm text-muted-foreground mb-3">Avaliação de Qualidade</p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Quantidade conforme pedido:</span>
              <span className={formData.qualityQuantity === 'Sim' ? 'text-green-600' : 'text-red-600'}>{formData.qualityQuantity}</span>
            </div>
            <div className="flex justify-between">
              <span>Inspeção visual:</span>
              <span className={formData.qualityVisual === 'Sim' ? 'text-green-600' : 'text-red-600'}>{formData.qualityVisual}</span>
            </div>
            <div className="flex justify-between">
              <span>Inspeção dimensional:</span>
              <span className={formData.qualityDimensional === 'Sim' ? 'text-green-600' : 'text-red-600'}>{formData.qualityDimensional}</span>
            </div>
            <div className="flex justify-between">
              <span>Prazo de entrega:</span>
              <span className={formData.qualityDeadline === 'Sim' ? 'text-green-600' : 'text-red-600'}>{formData.qualityDeadline}</span>
            </div>
            <div className="flex justify-between">
              <span>Dados do faturamento:</span>
              <span className={formData.qualityInvoiceData === 'Sim' ? 'text-green-600' : 'text-red-600'}>{formData.qualityInvoiceData}</span>
            </div>
          </div>
        </div>
        {formData.qualityObservations && (
          <div className="p-4 bg-orange-50 border border-orange-200 rounded-md">
            <p className="text-sm text-muted-foreground">Observações da Avaliação</p>
            <p className="text-orange-700">{formData.qualityObservations}</p>
          </div>
        )}
        {formData.observation && (
          <div className="p-4 bg-muted rounded-md">
            <p className="text-sm text-muted-foreground">Observação</p>
            <p>{formData.observation}</p>
          </div>
        )}
        <div className="grid grid-cols-3 gap-4">
          {formData.selfiePhoto && (
            <div>
              <p className="text-sm text-muted-foreground mb-2">Selfie</p>
              <img src={formData.selfiePhoto} alt="Selfie" className="w-full rounded-md" />
            </div>
          )}
          {formData.invoicePhoto && (
            <div>
              <p className="text-sm text-muted-foreground mb-2">Nota Fiscal</p>
              <img src={formData.invoicePhoto} alt="NF" className="w-full rounded-md" />
            </div>
          )}
          {formData.materialPhoto && (
            <div>
              <p className="text-sm text-muted-foreground mb-2">Material</p>
              <img src={formData.materialPhoto} alt="Material" className="w-full rounded-md" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
