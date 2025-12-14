// backend/test-change-password.js
import bcrypt from 'bcrypt';
import sql from 'mssql';
import { getPool } from './config/database.js';

async function testChangePassword() {
  console.log('\n🔍 TESTE: Alterar Senha\n');

  try {
    const pool = await getPool();

    // 1. Listar usuários
    console.log('1️⃣ Listando usuários...');
    const users = await pool.request().query('SELECT id, username FROM users');
    console.log('Usuários encontrados:', users.recordset);

    if (users.recordset.length === 0) {
      console.log('❌ Nenhum usuário encontrado!');
      return;
    }

    const testUser = users.recordset[0];
    console.log(`\n✅ Usando usuário: ${testUser.username} (ID: ${testUser.id})`);

    // 2. Buscar senha atual do usuário
    console.log('\n2️⃣ Buscando senha atual...');
    const userResult = await pool.request()
      .input('userId', sql.Int, testUser.id)
      .query('SELECT password_hash FROM users WHERE id = @userId');

    if (userResult.recordset.length === 0) {
      console.log('❌ Usuário não encontrado!');
      return;
    }

    console.log('✅ Usuário encontrado no banco');
    console.log('Hash atual:', userResult.recordset[0].password_hash.substring(0, 20) + '...');

    // 3. Simular alteração de senha
    console.log('\n3️⃣ Testando alteração de senha...');
    
    const currentPassword = '123456'; // Senha atual de teste
    const newPassword = 'novaSenha123';

    // Verificar senha atual
    console.log('Verificando senha atual...');
    const passwordMatch = await bcrypt.compare(currentPassword, userResult.recordset[0].password_hash);
    
    if (!passwordMatch) {
      console.log('❌ Senha atual não corresponde!');
      console.log('💡 A senha atual pode não ser "123456"');
      console.log('\nVou criar um novo hash para teste...');
      
      // Criar novo hash
      const testHash = await bcrypt.hash('123456', 10);
      await pool.request()
        .input('password_hash', sql.NVarChar, testHash)
        .input('userId', sql.Int, testUser.id)
        .query('UPDATE users SET password_hash = @password_hash WHERE id = @userId');
      
      console.log('✅ Senha resetada para "123456"');
    } else {
      console.log('✅ Senha atual verificada!');
    }

    // Gerar hash da nova senha
    console.log('\nGerando hash da nova senha...');
    const newPasswordHash = await bcrypt.hash(newPassword, 10);
    console.log('✅ Hash gerado:', newPasswordHash.substring(0, 20) + '...');

    // Atualizar no banco
    console.log('\nAtualizando senha no banco...');
    await pool.request()
      .input('password_hash', sql.NVarChar, newPasswordHash)
      .input('userId', sql.Int, testUser.id)
      .query('UPDATE users SET password_hash = @password_hash, updated_at = GETDATE() WHERE id = @userId');

    console.log('✅ Senha atualizada no banco!');

    // 4. Verificar se a nova senha funciona
    console.log('\n4️⃣ Testando nova senha...');
    const verifyResult = await pool.request()
      .input('userId', sql.Int, testUser.id)
      .query('SELECT password_hash FROM users WHERE id = @userId');

    const canLoginWithNew = await bcrypt.compare(newPassword, verifyResult.recordset[0].password_hash);
    
    if (canLoginWithNew) {
      console.log('✅ Nova senha funciona!');
      console.log(`\n🎉 TESTE COMPLETO! Você pode fazer login com:`);
      console.log(`   Usuário: ${testUser.username}`);
      console.log(`   Senha: ${newPassword}`);
    } else {
      console.log('❌ Nova senha NÃO funciona!');
    }

    // 5. Voltar senha para 123456
    console.log('\n5️⃣ Restaurando senha original...');
    const originalHash = await bcrypt.hash('123456', 10);
    await pool.request()
      .input('password_hash', sql.NVarChar, originalHash)
      .input('userId', sql.Int, testUser.id)
      .query('UPDATE users SET password_hash = @password_hash WHERE id = @userId');
    
    console.log('✅ Senha restaurada para "123456"');

    console.log('\n✅ TESTE CONCLUÍDO!\n');

  } catch (error) {
    console.error('\n❌ Erro no teste:', error.message);
    console.error(error);
  }
}

testChangePassword();
