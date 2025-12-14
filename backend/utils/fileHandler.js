import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Diretório para salvar as fotos
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

// Criar diretório de uploads se não existir
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  console.log('✅ Diretório de uploads criado:', UPLOAD_DIR);
}

/**
 * Salva uma imagem base64 no sistema de arquivos
 * @param {string} base64Data - String base64 da imagem
 * @param {number} invoiceId - ID da nota fiscal
 * @param {string} photoType - Tipo da foto (selfie, invoice, material)
 * @returns {string} - Caminho do arquivo salvo
 */
export async function saveBase64Image(base64Data, invoiceId, photoType) {
  try {
    // Remover o prefixo data:image/...;base64, se existir
    const base64String = base64Data.replace(/^data:image\/\w+;base64,/, '');
    
    // Converter base64 para buffer
    const imageBuffer = Buffer.from(base64String, 'base64');
    
    // Criar nome do arquivo
    const timestamp = Date.now();
    const fileName = `invoice_${invoiceId}_${photoType}_${timestamp}.jpg`;
    const filePath = path.join(UPLOAD_DIR, fileName);
    
    // Salvar arquivo
    fs.writeFileSync(filePath, imageBuffer);
    
    // Retornar caminho relativo
    return `/uploads/${fileName}`;
    
  } catch (error) {
    console.error('Erro ao salvar imagem:', error);
    throw new Error('Falha ao salvar imagem');
  }
}

/**
 * Deleta uma imagem do sistema de arquivos
 * @param {string} filePath - Caminho do arquivo
 */
export function deleteImage(filePath) {
  try {
    const fullPath = path.join(__dirname, '..', filePath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      console.log('✅ Imagem deletada:', filePath);
    }
  } catch (error) {
    console.error('Erro ao deletar imagem:', error);
  }
}

/**
 * Valida se uma string é base64 válida
 * @param {string} str - String para validar
 * @returns {boolean}
 */
export function isValidBase64(str) {
  if (!str || typeof str !== 'string') {
    return false;
  }
  
  // Remover prefixo se existir
  const base64String = str.replace(/^data:image\/\w+;base64,/, '');
  
  // Verificar se é base64 válido
  const base64Regex = /^[A-Za-z0-9+/=]+$/;
  return base64Regex.test(base64String);
}

/**
 * Obtém informações sobre uma imagem base64
 * @param {string} base64Data - String base64 da imagem
 * @returns {object} - Informações da imagem
 */
export function getImageInfo(base64Data) {
  try {
    const matches = base64Data.match(/^data:image\/(\w+);base64,/);
    const mimeType = matches ? `image/${matches[1]}` : 'image/jpeg';
    
    const base64String = base64Data.replace(/^data:image\/\w+;base64,/, '');
    const sizeInBytes = Math.floor((base64String.length * 3) / 4);
    const sizeInKB = (sizeInBytes / 1024).toFixed(2);
    
    return {
      mimeType,
      sizeInBytes,
      sizeInKB: `${sizeInKB} KB`
    };
  } catch (error) {
    console.error('Erro ao obter informações da imagem:', error);
    return null;
  }
}

export default {
  saveBase64Image,
  deleteImage,
  isValidBase64,
  getImageInfo
};
