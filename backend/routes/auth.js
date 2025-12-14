import express from 'express';
import bcrypt from 'bcrypt';
import sql from 'mssql';
import { getPool } from '../config/database.js';

const router = express.Router();

// Rota de login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ 
        error: 'Usuário e senha são obrigatórios' 
      });
    }

    // Buscar usuário no banco
    const pool = await getPool();
    const result = await pool.request()
      .input('username', sql.NVarChar, username)
      .query('SELECT id, username, email, password_hash, is_active FROM users WHERE username = @username');

    if (result.recordset.length === 0) {
      return res.status(401).json({ 
        error: 'Usuário ou senha inválidos' 
      });
    }

    const user = result.recordset[0];

    // Verificar se o usuário está ativo
    if (!user.is_active) {
      return res.status(403).json({ 
        error: 'Usuário desativado' 
      });
    }

    // Verificar senha
    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ 
        error: 'Usuário ou senha inválidos' 
      });
    }

    // Log de auditoria
    await pool.request()
      .input('user_id', sql.Int, user.id)
      .input('action', sql.NVarChar, 'LOGIN')
      .input('entity_type', sql.NVarChar, 'USER')
      .input('ip_address', sql.NVarChar, req.ip)
      .query(`INSERT INTO audit_logs (user_id, action, entity_type, ip_address) 
              VALUES (@user_id, @action, @entity_type, @ip_address)`);

    // Retornar dados do usuário (sem a senha)
    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      },
      message: 'Login realizado com sucesso'
    });

  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ 
      error: 'Erro ao processar login' 
    });
  }
});

// Rota de registro de novo usuário
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ 
        error: 'Todos os campos são obrigatórios' 
      });
    }

    const pool = await getPool();

    // Verificar se o usuário já existe
    const existingUser = await pool.request()
      .input('username', sql.NVarChar, username)
      .input('email', sql.NVarChar, email)
      .query('SELECT id FROM users WHERE username = @username OR email = @email');

    if (existingUser.recordset.length > 0) {
      return res.status(409).json({ 
        error: 'Usuário ou e-mail já cadastrado' 
      });
    }

    // Hash da senha
    const passwordHash = await bcrypt.hash(password, 10);

    // Inserir novo usuário
    const result = await pool.request()
      .input('username', sql.NVarChar, username)
      .input('email', sql.NVarChar, email)
      .input('password_hash', sql.NVarChar, passwordHash)
      .query(`INSERT INTO users (username, email, password_hash) 
              OUTPUT INSERTED.id
              VALUES (@username, @email, @password_hash)`);

    res.status(201).json({
      success: true,
      message: 'Usuário cadastrado com sucesso',
      userId: result.recordset[0].id
    });

  } catch (error) {
    console.error('Erro no registro:', error);
    res.status(500).json({ 
      error: 'Erro ao cadastrar usuário' 
    });
  }
});

// Rota de alteração de senha
router.post('/change-password', async (req, res) => {
  console.log('\n🔐 REQUISIÇÃO: POST /api/auth/change-password');
  console.log('Body recebido:', {
    userId: req.body.userId,
    hasCurrentPassword: !!req.body.currentPassword,
    hasNewPassword: !!req.body.newPassword
  });

  try {
    const { userId, currentPassword, newPassword } = req.body;

    if (!userId || !currentPassword || !newPassword) {
      console.log('❌ Campos obrigatórios faltando');
      return res.status(400).json({ 
        error: 'Todos os campos são obrigatórios' 
      });
    }

    const pool = await getPool();

    // Buscar usuário
    console.log(`🔍 Buscando usuário ID: ${userId}`);
    const userResult = await pool.request()
      .input('userId', sql.Int, userId)
      .query('SELECT password_hash FROM users WHERE id = @userId');

    if (userResult.recordset.length === 0) {
      console.log('❌ Usuário não encontrado');
      return res.status(404).json({ 
        error: 'Usuário não encontrado' 
      });
    }

    console.log('✅ Usuário encontrado');

    // Verificar senha atual
    console.log('🔐 Verificando senha atual...');
    const passwordMatch = await bcrypt.compare(currentPassword, userResult.recordset[0].password_hash);

    if (!passwordMatch) {
      console.log('❌ Senha atual incorreta');
      return res.status(401).json({ 
        error: 'Senha atual incorreta' 
      });
    }

    console.log('✅ Senha atual correta');

    // Hash da nova senha
    console.log('🔨 Gerando hash da nova senha...');
    const newPasswordHash = await bcrypt.hash(newPassword, 10);
    console.log('✅ Hash gerado');

    // Atualizar senha
    console.log('💾 Atualizando senha no banco...');
    await pool.request()
      .input('password_hash', sql.NVarChar, newPasswordHash)
      .input('userId', sql.Int, userId)
      .query('UPDATE users SET password_hash = @password_hash, updated_at = GETDATE() WHERE id = @userId');

    console.log('✅ Senha atualizada no banco');

    // Log de auditoria
    try {
      await pool.request()
        .input('user_id', sql.Int, userId)
        .input('action', sql.NVarChar, 'CHANGE_PASSWORD')
        .input('entity_type', sql.NVarChar, 'USER')
        .input('ip_address', sql.NVarChar, req.ip)
        .query(`INSERT INTO audit_logs (user_id, action, entity_type, ip_address) 
                VALUES (@user_id, @action, @entity_type, @ip_address)`);
      console.log('✅ Auditoria registrada');
    } catch (auditError) {
      console.log('⚠️ Erro ao registrar auditoria (não crítico):', auditError.message);
    }

    console.log('🎉 Senha alterada com sucesso!\n');
    res.json({
      success: true,
      message: 'Senha alterada com sucesso'
    });

  } catch (error) {
    console.error('❌ Erro ao alterar senha:', error);
    res.status(500).json({ 
      error: 'Erro ao alterar senha',
      details: error.message
    });
  }
});

export default router;
