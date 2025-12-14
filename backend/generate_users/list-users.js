import sql from 'mssql';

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

async function listUsers() {
  let pool;
  
  try {
    console.log('\n🔄 Conectando ao banco de dados...');
    pool = await sql.connect(config);

    console.log('\n=================================');
    console.log('   USUÁRIOS CADASTRADOS');
    console.log('=================================\n');

    const result = await pool.request()
      .query(`
        SELECT 
          username, 
          email, 
          created_at,
          updated_at,
          is_active
        FROM users 
        ORDER BY username
      `);

    if (result.recordset.length === 0) {
      console.log('⚠️  Nenhum usuário encontrado!\n');
      return;
    }

    result.recordset.forEach((user, index) => {
      const status = user.is_active ? '✅ Ativo' : '❌ Inativo';
      console.log(`${index + 1}. ${user.username}`);
      console.log(`   Email: ${user.email || '(não informado)'}`);
      console.log(`   Status: ${status}`);
      console.log(`   Criado em: ${user.created_at.toLocaleString('pt-BR')}`);
      if (user.updated_at) {
        console.log(`   Atualizado em: ${user.updated_at.toLocaleString('pt-BR')}`);
      }
      console.log('---------------------------------');
    });

    console.log(`\nTotal: ${result.recordset.length} usuário(s)\n`);

  } catch (error) {
    console.error('\n❌ Erro ao listar usuários:', error.message);
  } finally {
    if (pool) {
      await pool.close();
    }
  }
}

// Executar
listUsers().then(() => {
  console.log('Script finalizado.');
  process.exit(0);
}).catch(err => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
