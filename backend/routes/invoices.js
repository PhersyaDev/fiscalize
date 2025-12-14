import express from 'express';
import sql from 'mssql';
import { getPool, transaction } from '../config/database.js';
import { saveBase64Image } from '../utils/fileHandler.js';

const router = express.Router();

// Criar nova nota fiscal
router.post('/', async (req, res) => {
  try {
    const {
      userId,
      workName,
      invoiceNumber,
      creditorCNPJ,
      companyCNPJ,
      issueDate,
      qualityQuantity,
      qualityVisual,
      qualityDimensional,
      qualityDeadline,
      qualityInvoiceData,
      qualityObservations,
      observation,
      selfiePhoto,
      invoicePhoto,
      materialPhoto,
      purchaseOrderNumber,      // NOVO - mapeado para purchase_order
      purchaseOrderMentioned    // NOVO - mapeado para has_purchase_order
    } = req.body;

    // Validação dos campos obrigatórios
    if (!userId || !workName || !invoiceNumber || !creditorCNPJ || 
        !companyCNPJ || !issueDate || !selfiePhoto || !invoicePhoto || !materialPhoto) {
      return res.status(400).json({ 
        error: 'Campos obrigatórios não preenchidos' 
      });
    }

    // NOVA VALIDAÇÃO - Pedido de Compra
    if (!purchaseOrderNumber || !purchaseOrderMentioned) {
      return res.status(400).json({ 
        error: 'Dados do pedido de compra são obrigatórios' 
      });
    }

    // Usar transação para garantir consistência
    const result = await transaction(async (txn) => {
      // 1. Inserir nota fiscal
      const invoiceResult = await txn.request()
        .input('user_id', sql.Int, userId)
        .input('work_name', sql.NVarChar, workName)
        .input('invoice_number', sql.NVarChar, invoiceNumber)
        .input('creditor_cnpj', sql.NVarChar, creditorCNPJ)
        .input('company_cnpj', sql.NVarChar, companyCNPJ)
        .input('issue_date', sql.Date, issueDate)
        .input('purchase_order', sql.NVarChar, purchaseOrderNumber)        // NOVO - usa coluna purchase_order
        .input('has_purchase_order', sql.NVarChar, purchaseOrderMentioned) // NOVO - usa coluna has_purchase_order
        .query(`INSERT INTO invoices 
                (user_id, work_name, invoice_number, creditor_cnpj, company_cnpj, issue_date,
                 purchase_order, has_purchase_order) 
                OUTPUT INSERTED.id
                VALUES (@user_id, @work_name, @invoice_number, @creditor_cnpj, @company_cnpj, @issue_date,
                        @purchase_order, @has_purchase_order)`);

      const invoiceId = invoiceResult.recordset[0].id;

      // 2. Inserir avaliação de qualidade
      await txn.request()
        .input('invoice_id', sql.Int, invoiceId)
        .input('quality_quantity', sql.NVarChar, qualityQuantity)
        .input('quality_visual', sql.NVarChar, qualityVisual)
        .input('quality_dimensional', sql.NVarChar, qualityDimensional)
        .input('quality_deadline', sql.NVarChar, qualityDeadline)
        .input('quality_invoice_data', sql.NVarChar, qualityInvoiceData)
        .input('quality_observations', sql.NVarChar, qualityObservations || null)
        .input('general_observation', sql.NVarChar, observation || null)
        .query(`INSERT INTO quality_assessments 
                (invoice_id, quality_quantity, quality_visual, quality_dimensional, 
                 quality_deadline, quality_invoice_data, quality_observations, general_observation) 
                VALUES (@invoice_id, @quality_quantity, @quality_visual, @quality_dimensional, 
                        @quality_deadline, @quality_invoice_data, @quality_observations, @general_observation)`);

      // 3. Salvar fotos
      const photos = [
        { type: 'selfie', data: selfiePhoto },
        { type: 'invoice', data: invoicePhoto },
        { type: 'material', data: materialPhoto }
      ];

      for (const photo of photos) {
        if (photo.data) {
          // Salvar imagem base64 no sistema de arquivos
          const filePath = await saveBase64Image(photo.data, invoiceId, photo.type);
          
          // Salvar referência no banco
          await txn.request()
            .input('invoice_id', sql.Int, invoiceId)
            .input('photo_type', sql.NVarChar, photo.type)
            .input('file_path', sql.NVarChar, filePath)
            .input('mime_type', sql.NVarChar, 'image/jpeg')
            .query(`INSERT INTO invoice_photos 
                    (invoice_id, photo_type, file_path, mime_type) 
                    VALUES (@invoice_id, @photo_type, @file_path, @mime_type)`);
        }
      }

      // 4. Log de auditoria
      await txn.request()
        .input('user_id', sql.Int, userId)
        .input('action', sql.NVarChar, 'CREATE')
        .input('entity_type', sql.NVarChar, 'INVOICE')
        .input('entity_id', sql.Int, invoiceId)
        .input('details', sql.NVarChar, JSON.stringify({ 
          invoiceNumber, 
          workName,
          purchaseOrderNumber // NOVO - adicionar ao log
        }))
        .input('ip_address', sql.NVarChar, req.ip)
        .query(`INSERT INTO audit_logs 
                (user_id, action, entity_type, entity_id, details, ip_address) 
                VALUES (@user_id, @action, @entity_type, @entity_id, @details, @ip_address)`);

      return { invoiceId };
    });

    res.status(201).json({
      success: true,
      message: 'Nota fiscal cadastrada com sucesso',
      invoiceId: result.invoiceId
    });

  } catch (error) {
    console.error('Erro ao cadastrar nota fiscal:', error);
    res.status(500).json({ 
      error: 'Erro ao cadastrar nota fiscal',
      details: error.message 
    });
  }
});

// Buscar todas as notas fiscais
router.get('/', async (req, res) => {
  try {
    const { userId, limit = 50, offset = 0 } = req.query;

    const pool = await getPool();
    let query = 'SELECT * FROM vw_invoices_complete';
    const request = pool.request();

    if (userId) {
      const userResult = await pool.request()
        .input('userId', sql.Int, userId)
        .query('SELECT username FROM users WHERE id = @userId');
      
      if (userResult.recordset.length > 0) {
        query += ' WHERE username = @username';
        request.input('username', sql.NVarChar, userResult.recordset[0].username);
      }
    }

    query += ' ORDER BY created_at DESC OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY';
    request.input('offset', sql.Int, parseInt(offset));
    request.input('limit', sql.Int, parseInt(limit));

    const result = await request.query(query);

    res.json({
      success: true,
      data: result.recordset,
      count: result.recordset.length
    });

  } catch (error) {
    console.error('Erro ao buscar notas fiscais:', error);
    res.status(500).json({ 
      error: 'Erro ao buscar notas fiscais' 
    });
  }
});

// Buscar nota fiscal específica por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await getPool();

    // Buscar dados da nota fiscal
    const invoiceResult = await pool.request()
      .input('id', sql.Int, id)
      .query('SELECT * FROM vw_invoices_complete WHERE id = @id');

    if (invoiceResult.recordset.length === 0) {
      return res.status(404).json({ 
        error: 'Nota fiscal não encontrada' 
      });
    }

    // Buscar fotos
    const photosResult = await pool.request()
      .input('invoice_id', sql.Int, id)
      .query('SELECT photo_type, file_path FROM invoice_photos WHERE invoice_id = @invoice_id');

    res.json({
      success: true,
      data: {
        ...invoiceResult.recordset[0],
        photos: photosResult.recordset
      }
    });

  } catch (error) {
    console.error('Erro ao buscar nota fiscal:', error);
    res.status(500).json({ 
      error: 'Erro ao buscar nota fiscal' 
    });
  }
});

// Buscar estatísticas
router.get('/stats/dashboard', async (req, res) => {
  try {
    const { userId } = req.query;
    const pool = await getPool();

    const baseCondition = userId ? 'WHERE user_id = @userId' : '';
    const request = pool.request();
    
    if (userId) {
      request.input('userId', sql.Int, userId);
    }

    // Total de notas
    const totalResult = await request.query(`SELECT COUNT(*) as total FROM invoices ${baseCondition}`);

    // Notas deste mês
    const request2 = pool.request();
    if (userId) request2.input('userId', sql.Int, userId);
    const thisMonthResult = await request2.query(`
      SELECT COUNT(*) as total FROM invoices 
      WHERE YEAR(created_at) = YEAR(GETDATE()) 
      AND MONTH(created_at) = MONTH(GETDATE()) 
      ${userId ? 'AND user_id = @userId' : ''}
    `);

    // Notas com problemas
    const request3 = pool.request();
    if (userId) request3.input('userId', sql.Int, userId);
    const withIssuesResult = await request3.query(`
      SELECT COUNT(DISTINCT i.id) as total 
      FROM invoices i
      JOIN quality_assessments qa ON i.id = qa.invoice_id
      WHERE (qa.quality_quantity = 'Não' OR qa.quality_visual = 'Não' 
             OR qa.quality_dimensional = 'Não' OR qa.quality_deadline = 'Não' 
             OR qa.quality_invoice_data = 'Não')
      ${userId ? 'AND i.user_id = @userId' : ''}
    `);

    // Notas recentes
    const request4 = pool.request();
    if (userId) request4.input('userId', sql.Int, userId);
    const recentResult = await request4.query(`
      SELECT TOP 5 work_name, invoice_number, created_at 
      FROM invoices 
      ${baseCondition}
      ORDER BY created_at DESC
    `);

    res.json({
      success: true,
      stats: {
        total: totalResult.recordset[0].total,
        thisMonth: thisMonthResult.recordset[0].total,
        withIssues: withIssuesResult.recordset[0].total,
        recentInvoices: recentResult.recordset
      }
    });

  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    res.status(500).json({ 
      error: 'Erro ao buscar estatísticas' 
    });
  }
});

// Deletar nota fiscal
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    const pool = await getPool();

    // Verificar se a nota fiscal existe
    const checkResult = await pool.request()
      .input('id', sql.Int, id)
      .query('SELECT id FROM invoices WHERE id = @id');

    if (checkResult.recordset.length === 0) {
      return res.status(404).json({ 
        error: 'Nota fiscal não encontrada' 
      });
    }

    // Deletar (cascade irá deletar fotos e avaliações)
    await pool.request()
      .input('id', sql.Int, id)
      .query('DELETE FROM invoices WHERE id = @id');

    // Log de auditoria
    if (userId) {
      await pool.request()
        .input('user_id', sql.Int, userId)
        .input('action', sql.NVarChar, 'DELETE')
        .input('entity_type', sql.NVarChar, 'INVOICE')
        .input('entity_id', sql.Int, id)
        .input('ip_address', sql.NVarChar, req.ip)
        .query(`INSERT INTO audit_logs 
                (user_id, action, entity_type, entity_id, ip_address) 
                VALUES (@user_id, @action, @entity_type, @entity_id, @ip_address)`);
    }

    res.json({
      success: true,
      message: 'Nota fiscal deletada com sucesso'
    });

  } catch (error) {
    console.error('Erro ao deletar nota fiscal:', error);
    res.status(500).json({ 
      error: 'Erro ao deletar nota fiscal' 
    });
  }
});

export default router;
