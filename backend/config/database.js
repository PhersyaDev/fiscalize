import sql from 'mssql';
import dotenv from 'dotenv';

dotenv.config();

// Configuração do SQL Server
const config = {
  server: process.env.DB_SERVER || 'SUNI-AUTOMATE\\SQLEXPRESS',
  database: process.env.DB_NAME || 'dUni',
  options: {
    encrypt: false, // Para SQL Server local
    trustServerCertificate: true,
    enableArithAbort: true,
    instanceName: 'SQLEXPRESS'
  }
};

// Se usar Trusted Connection (autenticação Windows)
if (process.env.DB_TRUSTED_CONNECTION === 'true') {
  config.options.trustedConnection = true;
  config.authentication = {
    type: 'default'
  };
} else {
  // Se usar autenticação SQL Server
  config.user = process.env.DB_USER;
  config.password = process.env.DB_PASSWORD;
}

// Pool de conexões
let pool = null;

// Função para obter pool de conexões
export async function getPool() {
  if (!pool) {
    pool = await sql.connect(config);
    console.log('✅ Pool de conexões SQL Server criado');
  }
  return pool;
}

// Função para testar a conexão
export async function testConnection() {
  try {
    const poolConnection = await getPool();
    const result = await poolConnection.request().query('SELECT 1 AS test');
    console.log('✅ Conexão com SQL Server estabelecida com sucesso!');
    console.log(`📊 Servidor: ${config.server}`);
    console.log(`📊 Banco: ${config.database}`);
    return true;
  } catch (error) {
    console.error('❌ Erro ao conectar com SQL Server:', error.message);
    return false;
  }
}

// Função helper para executar queries
export async function query(queryString, params = []) {
  try {
    const poolConnection = await getPool();
    const request = poolConnection.request();
    
    // Adicionar parâmetros
    params.forEach((param, index) => {
      request.input(`param${index}`, param);
    });
    
    const result = await request.query(queryString);
    return result.recordset;
  } catch (error) {
    console.error('Erro na query:', error.message);
    throw error;
  }
}

// Função helper para transações
export async function transaction(callback) {
  const poolConnection = await getPool();
  const txn = new sql.Transaction(poolConnection);
  
  try {
    await txn.begin();
    const result = await callback(txn);
    await txn.commit();
    return result;
  } catch (error) {
    await txn.rollback();
    throw error;
  }
}

// Fechar pool ao encerrar aplicação
process.on('SIGINT', async () => {
  if (pool) {
    await pool.close();
    console.log('Pool de conexões fechado');
  }
  process.exit(0);
});

export default { getPool, testConnection, query, transaction };
