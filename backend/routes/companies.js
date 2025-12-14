// routes/companies.js
import express from 'express';
import sql from 'mssql';
import { getPool } from '../config/database.js';

const router = express.Router();

// GET /api/companies - Listar todas as empresas
router.get('/', async (req, res) => {
  try {
    const pool = await getPool();

    const result = await pool.request().query(`
      SELECT 
        cnpj,
        name
      FROM si_companies
      ORDER BY name ASC
    `);

    res.json({
      success: true,
      companies: result.recordset,
      total: result.recordset.length
    });

  } catch (error) {
    console.error('Erro ao buscar empresas:', error);
    res.status(500).json({ 
      error: 'Erro ao buscar empresas',
      details: error.message 
    });
  }
});

// GET /api/companies/validate/:cnpj - Validar CNPJ da empresa
router.get('/validate/:cnpj', async (req, res) => {
  try {
    const { cnpj } = req.params;
    
    // Limpar CNPJ (remover pontos, traços, barras)
    const cleanCNPJ = cnpj.replace(/[^\d]/g, '');

    if (cleanCNPJ.length !== 14) {
      return res.json({
        success: false,
        valid: false,
        message: 'CNPJ deve conter 14 dígitos'
      });
    }

    const pool = await getPool();

    // Buscar empresa pelo CNPJ
    const result = await pool.request()
      .input('cnpj', sql.NVarChar, cleanCNPJ)
      .query(`
        SELECT 
          cnpj,
          name
        FROM si_companies
        WHERE cnpj = @cnpj
      `);

    if (result.recordset.length === 0) {
      return res.json({
        success: true,
        valid: false,
        message: 'CNPJ não encontrado na base de empresas'
      });
    }

    const company = result.recordset[0];

    res.json({
      success: true,
      valid: true,
      company: {
        cnpj: company.cnpj,
        name: company.name
      },
      message: `Empresa: ${company.name}`
    });

  } catch (error) {
    console.error('Erro ao validar CNPJ:', error);
    res.status(500).json({ 
      error: 'Erro ao validar CNPJ',
      details: error.message 
    });
  }
});

// GET /api/companies/search/:term - Buscar empresas por nome ou CNPJ
router.get('/search/:term', async (req, res) => {
  try {
    const { term } = req.params;
    const pool = await getPool();

    const result = await pool.request()
      .input('term', sql.NVarChar, `%${term}%`)
      .query(`
        SELECT cnpj, name 
        FROM si_companies 
        WHERE name LIKE @term OR cnpj LIKE @term
        ORDER BY name ASC
      `);

    res.json({
      success: true,
      companies: result.recordset,
      total: result.recordset.length
    });

  } catch (error) {
    console.error('Erro ao buscar empresas:', error);
    res.status(500).json({ 
      error: 'Erro ao buscar empresas',
      details: error.message 
    });
  }
});

export default router;
