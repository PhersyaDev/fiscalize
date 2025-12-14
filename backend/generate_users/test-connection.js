import sql from 'mssql';
import os from 'os';

const computerName = os.hostname();

console.log('\n=================================');
console.log('  TESTE DE CONEXÃO SQL SERVER');
console.log('=================================\n');
console.log(`Nome do computador: ${computerName}\n`);

// Configurações para testar
const configs = [
  {
    name: 'IP 192.168.1.210 com SQLEXPRESS',
    server: '192.168.1.210\\SQLEXPRESS',
  },
  {
    name: 'IP 192.168.1.210 sem instância',
    server: '192.168.1.210',
  },
  {
    name: 'Localhost com SQLEXPRESS',
    server: 'localhost\\SQLEXPRESS',
  },
  {
    name: 'IP Local com SQLEXPRESS',
    server: '127.0.0.1\\SQLEXPRESS',
  },
  {
    name: 'Nome do computador com SQLEXPRESS',
    server: `${computerName}\\SQLEXPRESS`,
  },
  {
    name: 'Localhost sem instância',
    server: 'localhost',
  },
];

async function testConnection(server, name) {
  const config = {
    user: 'admin',
    password: 'admin123',
    server: server,
    database: 'dUni',
    options: {
      encrypt: false,
      trustServerCertificate: true,
      enableArithAbort: true,
      connectTimeout: 5000, // 5 segundos
    },
  };

  try {
    console.log(`🔄 Testando: ${name}`);
    console.log(`   Servidor: ${server}`);
    
    const pool = await sql.connect(config);
    const result = await pool.request().query('SELECT @@VERSION as version');
    
    await pool.close();
    
    console.log(`✅ SUCESSO!`);
    console.log(`   SQL Server: ${result.recordset[0].version.split('\n')[0]}`);
    console.log('\n---------------------------------\n');
    
    return { success: true, server, name };
  } catch (error) {
    console.log(`❌ FALHOU: ${error.message}`);
    console.log('\n---------------------------------\n');
    
    return { success: false, server, name, error: error.message };
  }
}

async function testAll() {
  const results = [];
  
  for (const config of configs) {
    const result = await testConnection(config.server, config.name);
    results.push(result);
  }
  
  // Mostrar resumo
  console.log('=================================');
  console.log('           RESUMO');
  console.log('=================================\n');
  
  const successful = results.filter(r => r.success);
  
  if (successful.length === 0) {
    console.log('❌ Nenhuma configuração funcionou!\n');
    console.log('💡 Dicas:');
    console.log('   1. Verifique se SQL Server está rodando');
    console.log('   2. Verifique usuario e senha (admin/admin123)');
    console.log('   3. Verifique se o banco "dUni" existe');
    console.log('   4. Verifique se SQL Server aceita autenticação mista\n');
  } else {
    console.log(`✅ ${successful.length} configuração(ões) funcionou(am):\n`);
    
    successful.forEach((s, i) => {
      console.log(`${i + 1}. ${s.name}`);
      console.log(`   Server: "${s.server}"\n`);
    });
    
    console.log('=================================');
    console.log('USE ESTA CONFIGURAÇÃO NOS SCRIPTS:');
    console.log('=================================\n');
    console.log('const config = {');
    console.log('  user: \'admin\',');
    console.log('  password: \'admin123\',');
    console.log(`  server: '${successful[0].server}',`);
    console.log('  database: \'dUni\',');
    console.log('  options: {');
    console.log('    encrypt: false,');
    console.log('    trustServerCertificate: true,');
    console.log('    enableArithAbort: true,');
    console.log('  }');
    console.log('};\n');
  }
}

// Executar testes
testAll().then(() => {
  console.log('Testes finalizados.');
  process.exit(0);
}).catch(err => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
