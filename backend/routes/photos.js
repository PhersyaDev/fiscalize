import express from 'express';
import sql from 'mssql';
import { getPool } from '../config/database.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Buscar fotos de uma nota fiscal específica
router.get('/invoice/:invoiceId', async (req, res) => {
  try {
    const { invoiceId } = req.params;
    const pool = await getPool();

    const result = await pool.request()
      .input('invoice_id', sql.Int, invoiceId)
      .query('SELECT id, photo_type, file_path, created_at FROM invoice_photos WHERE invoice_id = @invoice_id ORDER BY photo_type');

    res.json({
      success: true,
      photos: result.recordset
    });

  } catch (error) {
    console.error('Erro ao buscar fotos:', error);
    res.status(500).json({ 
      error: 'Erro ao buscar fotos' 
    });
  }
});

// Buscar uma foto específica por ID
router.get('/:photoId', async (req, res) => {
  try {
    const { photoId } = req.params;
    const pool = await getPool();

    const result = await pool.request()
      .input('photo_id', sql.Int, photoId)
      .query('SELECT file_path, photo_type FROM invoice_photos WHERE id = @photo_id');

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Foto não encontrada' });
    }

    const photo = result.recordset[0];
    const filePath = path.join(__dirname, '..', photo.file_path);

    // Verificar se o arquivo existe
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ 
        error: 'Arquivo de imagem não encontrado',
        path: photo.file_path 
      });
    }

    // Enviar o arquivo
    res.sendFile(filePath);

  } catch (error) {
    console.error('Erro ao buscar foto:', error);
    res.status(500).json({ 
      error: 'Erro ao buscar foto' 
    });
  }
});

export default router;
