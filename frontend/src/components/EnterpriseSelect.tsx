import { useState, useEffect } from 'react';
import { Search, Building2, X, RefreshCw } from 'lucide-react';
import { apiService } from '../services/api';

interface Enterprise {
  id: number;
  name: string;
}

interface EnterpriseSelectProps {
  value: string;
  onChange: (workName: string, enterpriseId?: number) => void;
  error?: string;
}

export function EnterpriseSelect({ value, onChange, error }: EnterpriseSelectProps) {
  const [enterprises, setEnterprises] = useState<Enterprise[]>([]);
  const [filteredEnterprises, setFilteredEnterprises] = useState<Enterprise[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedEnterprise, setSelectedEnterprise] = useState<Enterprise | null>(null);

  // Carregar obras ao montar componente
  useEffect(() => {
    loadEnterprises();
  }, []);

  // Filtrar obras quando o termo de busca mudar
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredEnterprises(enterprises);
    } else {
      const filtered = enterprises.filter(ent =>
        ent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ent.id.toString().includes(searchTerm)
      );
      setFilteredEnterprises(filtered);
    }
  }, [searchTerm, enterprises]);

  const loadEnterprises = async () => {
    setLoading(true);
    try {
      const response = await apiService.getEnterprises();
      if (response.success) {
        setEnterprises(response.enterprises);
        setFilteredEnterprises(response.enterprises);
      }
    } catch (error) {
      console.error('Erro ao carregar obras:', error);
      alert('❌ Erro ao carregar lista de obras. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectEnterprise = (enterprise: Enterprise) => {
    const formattedName = `${enterprise.id} ${enterprise.name}`;
    setSelectedEnterprise(enterprise);
    setSearchTerm('');
    setShowDropdown(false);
    onChange(formattedName, enterprise.id);
  };

  const handleClearSelection = () => {
    setSelectedEnterprise(null);
    setSearchTerm('');
    onChange('');
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setShowDropdown(true);
  };

  const handleBlur = () => {
    // Pequeno delay para permitir clique no dropdown
    setTimeout(() => {
      setShowDropdown(false);
    }, 200);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block font-medium">Nome da Obra</label>
        <button
          type="button"
          onClick={loadEnterprises}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-primary hover:text-primary/80 transition-colors disabled:opacity-50"
          title="Atualizar lista de obras"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Atualizar</span>
        </button>
      </div>

      {/* Campo selecionado */}
      {selectedEnterprise ? (
        <div className="flex items-center gap-2 p-3 bg-green-50 border-2 border-green-500 rounded-md">
          <Building2 className="w-5 h-5 text-green-600" />
          <div className="flex-1">
            <p className="font-medium text-green-900">
              {selectedEnterprise.id} {selectedEnterprise.name}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClearSelection}
            className="p-1 hover:bg-green-100 rounded"
          >
            <X className="w-5 h-5 text-green-600" />
          </button>
        </div>
      ) : (
        <>
          {/* Campo de busca */}
          <div className="relative">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                value={searchTerm}
                onChange={handleSearchChange}
                onFocus={() => setShowDropdown(true)}
                onBlur={handleBlur}
                placeholder="Buscar por código ou nome da obra..."
                className={`w-full pl-10 pr-4 py-3 border-2 rounded-md ${
                  error ? 'border-red-500' : 'border-gray-300'
                } focus:outline-none focus:border-blue-500`}
              />
            </div>

            {/* Backdrop - Fundo escurecido */}
            {showDropdown && (
              <div 
                className="fixed inset-0 bg-black/30 z-40"
                onClick={() => setShowDropdown(false)}
              />
            )}

            {/* Dropdown de resultados */}
            {showDropdown && (
              <div className="absolute z-50 w-full mt-1 bg-white border-4 border-blue-500 rounded-lg shadow-2xl max-h-60 overflow-y-auto ring-4 ring-blue-200">
                {loading ? (
                  <div className="p-4 text-center text-muted-foreground">
                    Carregando obras...
                  </div>
                ) : filteredEnterprises.length === 0 ? (
                  <div className="p-4 text-center text-muted-foreground">
                    Nenhuma obra encontrada
                  </div>
                ) : (
                  <>
                    {filteredEnterprises.map((enterprise) => (
                      <button
                        key={enterprise.id}
                        type="button"
                        onClick={() => handleSelectEnterprise(enterprise)}
                        className="w-full text-left px-6 py-3 hover:bg-blue-50 border-b border-gray-200 transition-colors bg-white"
                      >
                        <div className="flex items-center gap-2">
                          <div>
                            <p className="font-medium text-sm">
                              {enterprise.id} {enterprise.name}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>

          {error && (
            <p className="text-sm text-red-600 flex items-center gap-1">
              {error}
            </p>
          )}

          <p className="text-xs text-muted-foreground">
            Digite para buscar ou selecione da lista
          </p>
        </>
      )}

      {/* Botão para recarregar lista */}
      {!loading && enterprises.length === 0 && !selectedEnterprise && (
        <button
          type="button"
          onClick={loadEnterprises}
          className="text-sm text-blue-600 hover:text-blue-700 underline"
        >
          Recarregar lista de obras
        </button>
      )}
    </div>
  );
}
