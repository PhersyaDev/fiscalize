import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { apiService } from '../services/api';

interface CompanyCNPJValidatorProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
}

export function CompanyCNPJValidator({ value, onChange, label, placeholder }: CompanyCNPJValidatorProps) {
  const [validationState, setValidationState] = useState<'idle' | 'validating' | 'valid' | 'invalid'>('idle');
  const [companyName, setCompanyName] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isValidating, setIsValidating] = useState(false);

  // Formatar CNPJ: 00.000.000/0000-00
  const formatCNPJ = (value: string): string => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 14) {
      return numbers
        .replace(/(\d{2})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1/$2')
        .replace(/(\d{4})(\d)/, '$1-$2');
    }
    return value;
  };

  // Validar CNPJ quando o usuário parar de digitar
  useEffect(() => {
    const cleanCNPJ = value.replace(/\D/g, '');

    // Se vazio, resetar
    if (cleanCNPJ.length === 0) {
      setValidationState('idle');
      setCompanyName('');
      setErrorMessage('');
      return;
    }

    // Se não tiver 14 dígitos, não validar ainda
    if (cleanCNPJ.length < 14) {
      setValidationState('idle');
      return;
    }

    // Delay para não fazer requisição a cada tecla
    const timeoutId = setTimeout(() => {
      validateCNPJ(cleanCNPJ);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [value]);

  const validateCNPJ = async (cnpj: string) => {
    setIsValidating(true);
    setValidationState('validating');

    try {
      const response = await apiService.validateCompanyCNPJ(cnpj);

      if (response.valid && response.company) {
        setValidationState('valid');
        setCompanyName(response.company.name);
        setErrorMessage('');
      } else {
        setValidationState('invalid');
        setCompanyName('');
        setErrorMessage(response.message || 'CNPJ não cadastrado');
      }
    } catch (error) {
      console.error('Erro ao validar CNPJ:', error);
      setValidationState('invalid');
      setErrorMessage('Erro ao validar CNPJ');
    } finally {
      setIsValidating(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCNPJ(e.target.value);
    onChange(formatted);
  };

  return (
    <div className="space-y-2">
      <label className="block font-medium">{label}</label>

      {/* Input de CNPJ */}
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={handleChange}
          placeholder={placeholder || '00.000.000/0000-00'}
          maxLength={18}
          className={`w-full px-4 py-3 pr-12 border-2 rounded-md transition-colors ${
            validationState === 'idle'
              ? 'border-gray-300 focus:border-blue-500'
              : validationState === 'validating'
              ? 'border-blue-300 bg-blue-50'
              : validationState === 'valid'
              ? 'border-green-500 bg-green-50'
              : 'border-red-500 bg-red-50'
          }`}
        />

        {/* Ícone de status */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          {validationState === 'validating' && (
            <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
          )}
          {validationState === 'valid' && (
            <CheckCircle className="w-5 h-5 text-green-600" />
          )}
          {validationState === 'invalid' && (
            <XCircle className="w-5 h-5 text-red-600" />
          )}
        </div>
      </div>

      {/* Mensagem de validação */}
      {validationState === 'validating' && (
        <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
          <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
          <p className="text-sm text-blue-700">Validando CNPJ...</p>
        </div>
      )}

      {validationState === 'valid' && companyName && (
        <div className="flex items-start gap-2 p-3 bg-green-50 border-2 border-green-500 rounded-md">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-green-900">CNPJ Válido</p>
            <p className="text-sm text-green-800">{companyName}</p>
          </div>
        </div>
      )}

      {validationState === 'invalid' && errorMessage && (
        <div className="flex items-start gap-2 p-3 bg-red-50 border-2 border-red-500 rounded-md">
          <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-900">CNPJ Inválido</p>
            <p className="text-sm text-red-800">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Dica */}
      {validationState === 'idle' && value.length === 0 && (
        <p className="text-xs text-muted-foreground">
          💡 Digite o CNPJ da empresa para validar
        </p>
      )}
    </div>
  );
}
