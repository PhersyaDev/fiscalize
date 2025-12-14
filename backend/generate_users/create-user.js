import sql from 'mssql';
import bcrypt from 'bcrypt';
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

async function createUser() {
  let pool;
  
  try {
    console.log('\n=================================');
    console.log('   CRIAR NOVO USUÁRIO');
    console.log('=================================\n');

    // Coletar dados do usuário
    const username = await question('Nome de usuário: ');
    const password = await question('Senha: ');
    const email = await question('Email (opcional, pressione Enter para pular): ');

    // Validar username
    if (!username || username.trim().length < 3) {
      console.log('\n❌ Nome de usuário deve ter pelo menos 3 caracteres!');
      rl.close();
      return;
    }

    // Validar senha
    if (!password || password.length < 4) {
      console.log('\n❌ Senha deve ter pelo menos 4 caracteres!');
      rl.close();
      return;
    }

    console.log('\n🔄 Conectando ao banco de dados...');
    pool = await sql.connect(config);

    // Verificar se usuário já existe
    const checkResult = await pool.request()
      .input('username', sql.NVarChar, username)
      .query('SELECT username FROM users WHERE username = @username');

    if (checkResult.recordset.length > 0) {
      console.log(`\n❌ Erro: Usuário "${username}" já existe!`);
      rl.close();
      await pool.close();
      return;
    }

    // Hash da senha
    console.log('🔐 Gerando hash da senha...');
    const hashedPassword = await bcrypt.hash(password, 10);

    // Inserir usuário
    console.log('💾 Criando usuário...');
    const result = await pool.request()
      .input('username', sql.NVarChar, username)
      .input('password_hash', sql.NVarChar, hashedPassword)
      .input('email', sql.NVarChar, email || null)
      .query(`
        INSERT INTO users (username, password_hash, email)
        VALUES (@username, @password_hash, @email)
      `);

    console.log('\n=================================');
    console.log('✅ USUÁRIO CRIADO COM SUCESSO!');
    console.log('=================================');
    console.log(`Username: ${username}`);
    console.log(`Email: ${email || '(não informado)'}`);
    console.log('=================================\n');

    // Listar todos os usuários
    console.log('📋 Usuários cadastrados:');
    console.log('=================================');
    const allUsers = await pool.request()
      .query('SELECT username, email, created_at, is_active FROM users ORDER BY username');

    allUsers.recordset.forEach(user => {
      const status = user.is_active ? '✅' : '❌';
      console.log(`${status} ${user.username} - ${user.email || 'sem email'} (criado em: ${user.created_at.toLocaleDateString('pt-BR')})`);
    });
    console.log('=================================\n');

  } catch (error) {
    console.error('\n❌ Erro ao criar usuário:', error.message);
    
    if (error.message.includes('Login failed')) {
      console.log('\n💡 Dica: Verifique as credenciais do banco de dados no início deste script.');
    }
  } finally {
    rl.close();
    if (pool) {
      await pool.close();
    }
  }
}

// Executar
createUser().then(() => {
  console.log('Script finalizado.');
  process.exit(0);
}).catch(err => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
