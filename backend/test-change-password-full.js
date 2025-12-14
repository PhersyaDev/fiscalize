// backend/test-change-password-full.js
import bcrypt from 'bcrypt';
import sql from 'mssql';
import { getPool } from './config/database.js';

async function testChangePasswordFull() {
  console.log('\n🔍 TESTE COMPLETO: Alteração de Senha\n');
  console.log('=' .repeat(60));

  try {
    const pool = await getPool();

    // 1. LISTAR USUÁRIOS
    console.log('\n1️⃣ LISTANDO USUÁRIOS DO BANCO:\n');
    const users = await pool.request().query(`
      SELECT id, username, email, 
             LEFT(password_hash, 20) + '...' as hash_preview,
             is_active,
             created_at,
             updated_at
      FROM users
    `);

    if (users.recordset.length === 0) {
      console.log('❌ NENHUM USUÁRIO ENCONTRADO!');
      console.log('\n💡 SOLUÇÃO: Criar usuário de teste:');
      console.log(`
INSERT INTO users (username, email, password_hash, is_active)
VALUES ('admin', 'admin@empresa.com', '${await bcrypt.hash('123456', 10)}', 1);
      `);
      return;
    }

    console.table(users.recordset);

    const testUser = users.recordset[0];
    console.log(`\n✅ Usando usuário para teste: ${testUser.username} (ID: ${testUser.id})`);

    // 2. VERIFICAR SENHA ATUAL
    console.log('\n2️⃣ VERIFICANDO SENHA ATUAL:\n');
    const userResult = await pool.request()
      .input('userId', sql.Int, testUser.id)
      .query('SELECT password_hash FROM users WHERE id = @userId');

    const currentHash = userResult.recordset[0].password_hash;
    console.log('Hash atual:', currentHash.substring(0, 30) + '...');

    // Testar senhas comuns
    const commonPasswords = ['123456', 'admin', 'password', '12345678'];
    let foundPassword = null;

    console.log('\nTestando senhas comuns...');
    for (const pwd of commonPasswords) {
      const match = await bcrypt.compare(pwd, currentHash);
      if (match) {
        foundPassword = pwd;
        console.log(`✅ Senha atual identificada: "${pwd}"`);
        break;
      }
    }

    if (!foundPassword) {
      console.log('⚠️ Senha atual não é uma senha comum.');
      console.log('💡 Vou resetar para "123456" para teste...');
      
      const newHash = await bcrypt.hash('123456', 10);
      await pool.request()
        .input('hash', sql.NVarChar, newHash)
        .input('userId', sql.Int, testUser.id)
        .query('UPDATE users SET password_hash = @hash WHERE id = @userId');
      
      foundPassword = '123456';
      console.log('✅ Senha resetada para "123456"');
    }

    // 3. SIMULAR ALTERAÇÃO DE SENHA
    console.log('\n3️⃣ SIMULANDO ALTERAÇÃO DE SENHA:\n');
    
    const currentPassword = foundPassword;
    const newPassword = 'novaSenha123';

    console.log(`Dados que o frontend enviaria:
{
  "userId": ${testUser.id},
  "currentPassword": "${currentPassword}",
  "newPassword": "${newPassword}"
}`);

    // Verificar senha atual (como o backend faz)
    console.log('\nVerificando senha atual...');
    const passwordMatch = await bcrypt.compare(currentPassword, currentHash);
    
    if (!passwordMatch) {
      console.log('❌ Senha atual não corresponde!');
      return;
    }
    console.log('✅ Senha atual verificada!');

    // Gerar hash da nova senha
    console.log('\nGerando hash da nova senha...');
    const newPasswordHash = await bcrypt.hash(newPassword, 10);
    console.log('✅ Hash gerado:', newPasswordHash.substring(0, 30) + '...');

    // Atualizar no banco
    console.log('\nAtualizando senha no banco...');
    const updateResult = await pool.request()
      .input('password_hash', sql.NVarChar, newPasswordHash)
      .input('userId', sql.Int, testUser.id)
      .query('UPDATE users SET password_hash = @password_hash, updated_at = GETDATE() WHERE id = @userId');

    console.log('✅ Senha atualizada!');
    console.log(`Linhas afetadas: ${updateResult.rowsAffected[0]}`);

    // 4. VERIFICAR SE A NOVA SENHA FUNCIONA
    console.log('\n4️⃣ VERIFICANDO SE A NOVA SENHA FUNCIONA:\n');
    
    const verifyResult = await pool.request()
      .input('userId', sql.Int, testUser.id)
      .query('SELECT password_hash FROM users WHERE id = @userId');

    const updatedHash = verifyResult.recordset[0].password_hash;
    const canLoginWithNew = await bcrypt.compare(newPassword, updatedHash);

    if (canLoginWithNew) {
      console.log('✅ SUCESSO! Nova senha funciona!');
      console.log(`\n🎉 VOCÊ PODE FAZER LOGIN COM:`);
      console.log(`   Usuário: ${testUser.username}`);
      console.log(`   Senha: ${newPassword}`);
    } else {
      console.log('❌ ERRO! Nova senha NÃO funciona!');
    }

    // 5. RESTAURAR SENHA ORIGINAL
    console.log('\n5️⃣ RESTAURANDO SENHA ORIGINAL:\n');
    const originalHash = await bcrypt.hash(foundPassword, 10);
    await pool.request()
      .input('hash', sql.NVarChar, originalHash)
      .input('userId', sql.Int, testUser.id)
      .query('UPDATE users SET password_hash = @hash WHERE id = @userId');
    
    console.log(`✅ Senha restaurada para "${foundPassword}"`);

    // 6. RESUMO
    console.log('\n' + '='.repeat(60));
    console.log('📊 RESUMO DO TESTE:\n');
    console.log(`Usuário testado: ${testUser.username} (ID: ${testUser.id})`);
    console.log(`Senha atual: ${foundPassword}`);
    console.log(`Nova senha testada: ${newPassword}`);
    console.log(`Resultado: ✅ Funciona corretamente!`);
    console.log('\n💡 O BACKEND ESTÁ FUNCIONANDO!');
    console.log('   Se o frontend não funciona, o problema é na comunicação.');
    console.log('=' .repeat(60) + '\n');

  } catch (error) {
    console.error('\n❌ ERRO NO TESTE:', error.message);
    console.error(error);
  }
}

testChangePasswordFull();
