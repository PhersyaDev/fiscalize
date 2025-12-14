// routes/enterprises.js
import express from 'express';
import sql from 'mssql';
import { getPool } from '../config/database.js';

const router = express.Router();

// GET /api/enterprises - Listar todas as obras
router.get('/', async (req, res) => {
  try {
    const pool = await getPool();

    // Buscar apenas obras com buildingStatus = IN_PROGRESS
     const result = await pool.request()
      .input('status', sql.VarChar(50), 'IN_PROGRESS')
      .query(`
        SELECT 
          id,
          name,
          buildingStatus
        FROM si_enterprises
        WHERE buildingStatus = @status
        ORDER BY name ASC
      `);

    res.json({
      success: true,
      enterprises: result.recordset,
      total: result.recordset.length
    });

  } catch (error) {
    console.error('Erro ao buscar obras:', error);
    res.status(500).json({
      error: 'Erro ao buscar obras',
      details: error.message
    });
  }
});

// GET /api/enterprises/:id - Buscar obra por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await getPool();

    const result = await pool.request()
      .input('id', sql.Int, id)
      .query('SELECT id, name FROM si_enterprises WHERE id = @id');

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Obra não encontrada' });
    }

    res.json({
      success: true,
      enterprise: result.recordset[0]
    });

  } catch (error) {
    console.error('Erro ao buscar obra:', error);
    res.status(500).json({ 
      error: 'Erro ao buscar obra',
      details: error.message 
    });
  }
});

// GET /api/enterprises/search/:term - Buscar obras por nome
router.get('/search/:term', async (req, res) => {
  try {
    const { term } = req.params;
    const pool = await getPool();

    const result = await pool.request()
      .input('term', sql.NVarChar, `%${term}%`)
      .query(`
        SELECT id, name, buildingStatus
        FROM si_enterprises 
        WHERE name LIKE @term 
          AND buildingStatus = 'IN_PROGRESS'
        ORDER BY name ASC
      `);

    res.json({
      success: true,
      enterprises: result.recordset,
      total: result.recordset.length
    });

  } catch (error) {
    console.error('Erro ao buscar obras:', error);
    res.status(500).json({ 
      error: 'Erro ao buscar obras',
      details: error.message 
    });
  }
});

export default router;
