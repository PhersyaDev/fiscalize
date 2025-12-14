import sql from 'mssql';
import readline from 'readline';

// Configuração do banco de dados
const config = {
  user: 'admin',
  password: 'admin123',
  server: '192.168.1.210\\SQLEXPRESS',
  database: 'dUni',
  options: {
    encrypt: false,
    trustServerCertificate: true,
    enableArithAbort: true,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

// Interface para input do usuário
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function deleteUser() {
  let pool;
  
  try {
    console.log('\n🔄 Conectando ao banco de dados...');
    pool = await sql.connect(config);

    // Listar usuários
    console.log('\n=================================');
    console.log('   USUÁRIOS CADASTRADOS');
    console.log('=================================\n');

    const users = await pool.request()
      .query('SELECT username, email, is_active FROM users ORDER BY username');

    if (users.recordset.length === 0) {
      console.log('⚠️  Nenhum usuário encontrado!\n');
      rl.close();
      return;
    }

    users.recordset.forEach((user, index) => {
      const status = user.is_active ? '✅' : '❌';
      console.log(`${index + 1}. ${status} ${user.username} - ${user.email || 'sem email'}`);
    });
    console.log('=================================\n');

    // Perguntar qual deletar
    const userIndex = await question('Digite o NÚMERO do usuário a deletar (ou 0 para cancelar): ');
    const indexNum = parseInt(userIndex) - 1;

    if (userIndex === '0') {
      console.log('\n❌ Operação cancelada.\n');
      rl.close();
      return;
    }

    if (indexNum < 0 || indexNum >= users.recordset.length) {
      console.log(`\n❌ Número inválido!\n`);
      rl.close();
      return;
    }

    const userToDelete = users.recordset[indexNum];

    // Confirmar deleção
    const confirm = await question(`\n⚠️  Tem certeza que deseja deletar "${userToDelete.username}"? (sim/não): `);

    if (confirm.toLowerCase() !== 'sim') {
      console.log('\n❌ Operação cancelada.\n');
      rl.close();
      return;
    }

    // Deletar usuário
    await pool.request()
      .input('username', sql.NVarChar, userToDelete.username)
      .query('DELETE FROM users WHERE username = @username');

    console.log('\n=================================');
    console.log('✅ USUÁRIO DELETADO COM SUCESSO!');
    console.log('=================================');
    console.log(`Username: ${userToDelete.username}`);
    console.log(`Email: ${userToDelete.email || 'sem email'}`);
    console.log('=================================\n');

    // Listar usuários restantes
    console.log('📋 Usuários restantes:');
    console.log('=================================');
    const remaining = await pool.request()
      .query('SELECT username, email, is_active FROM users ORDER BY username');

    if (remaining.recordset.length === 0) {
      console.log('(nenhum usuário)');
    } else {
      remaining.recordset.forEach((user, index) => {
        const status = user.is_active ? '✅' : '❌';
        console.log(`${index + 1}. ${status} ${user.username} - ${user.email || 'sem email'}`);
      });
    }
    console.log('=================================\n');

  } catch (error) {
    console.error('\n❌ Erro ao deletar usuário:', error.message);
  } finally {
    rl.close();
    if (pool) {
      await pool.close();
    }
  }
}

// Executar
deleteUser().then(() => {
  console.log('Script finalizado.');
  process.exit(0);
}).catch(err => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
