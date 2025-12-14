// backend/test-enterprises-filter.js
import sql from 'mssql';
import { getPool } from './config/database.js';

async function testEnterprisesFilter() {
  console.log('\n🔍 DIAGNÓSTICO: Filtro de Obras IN_PROGRESS\n');

  try {
    const pool = await getPool();

    // 1. Ver TODAS as obras e seus status
    console.log('1️⃣ Listando TODAS as obras do banco:\n');
    const allEnterprises = await pool.request().query(`
      SELECT 
        id,
        name,
        buildingStatus,
        CASE 
          WHEN buildingStatus = 'IN_PROGRESS' THEN '✅ APARECE no app'
          ELSE '❌ NÃO aparece no app'
        END as aparece_no_app
      FROM si_enterprises
      ORDER BY buildingStatus, name
    `);

    console.table(allEnterprises.recordset);

    // 2. Contar por status
    console.log('\n2️⃣ Contagem por status:\n');
    const countByStatus = await pool.request().query(`
      SELECT 
        buildingStatus,
        COUNT(*) as quantidade
      FROM si_enterprises
      GROUP BY buildingStatus
      ORDER BY quantidade DESC
    `);

    console.table(countByStatus.recordset);

    // 3. Testar a query que o app usa
    console.log('\n3️⃣ Obras que o APP deveria mostrar (buildingStatus = IN_PROGRESS):\n');
    const appQuery = await pool.request().query(`
      SELECT 
        id,
        name,
        buildingStatus
      FROM si_enterprises
      WHERE buildingStatus = 'IN_PROGRESS'
      ORDER BY name ASC
    `);

    console.log(`Total: ${appQuery.recordset.length} obras\n`);
    console.table(appQuery.recordset);

    // 4. Verificar se há obras com buildingStatus NULL ou vazio
    console.log('\n4️⃣ Verificando obras com status NULL ou vazio:\n');
    const nullStatus = await pool.request().query(`
      SELECT 
        id,
        name,
        buildingStatus,
        CASE 
          WHEN buildingStatus IS NULL THEN 'NULL'
          WHEN buildingStatus = '' THEN 'VAZIO'
          ELSE buildingStatus
        END as status_real
      FROM si_enterprises
      WHERE buildingStatus IS NULL OR buildingStatus = ''
    `);

    if (nullStatus.recordset.length > 0) {
      console.log('⚠️ ATENÇÃO: Encontradas obras com status NULL ou vazio:');
      console.table(nullStatus.recordset);
      console.log('\n💡 SOLUÇÃO: Execute este UPDATE para corrigir:');
      console.log(`
UPDATE si_enterprises
SET buildingStatus = 'COMPLETED'
WHERE buildingStatus IS NULL OR buildingStatus = '';
      `);
    } else {
      console.log('✅ Nenhuma obra com status NULL ou vazio');
    }

    // 5. Verificar se a coluna buildingStatus existe
    console.log('\n5️⃣ Verificando estrutura da tabela:\n');
    const columns = await pool.request().query(`
      SELECT 
        COLUMN_NAME,
        DATA_TYPE,
        CHARACTER_MAXIMUM_LENGTH,
        IS_NULLABLE
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_NAME = 'si_enterprises'
        AND COLUMN_NAME IN ('id', 'name', 'buildingStatus')
      ORDER BY ORDINAL_POSITION
    `);

    console.table(columns.recordset);

    // 6. Testar se há espaços ou caracteres invisíveis no buildingStatus
    console.log('\n6️⃣ Verificando valores exatos de buildingStatus:\n');
    const exactValues = await pool.request().query(`
      SELECT DISTINCT
        buildingStatus,
        LEN(buildingStatus) as tamanho,
        ASCII(LEFT(buildingStatus, 1)) as primeiro_char_ascii,
        CASE 
          WHEN buildingStatus LIKE '% %' THEN 'Tem espaços'
          ELSE 'Sem espaços'
        END as tem_espacos
      FROM si_enterprises
      WHERE buildingStatus IS NOT NULL
    `);

    console.table(exactValues.recordset);

    // 7. Resumo final
    console.log('\n📊 RESUMO:\n');
    console.log('Total de obras no banco:', allEnterprises.recordset.length);
    console.log('Obras IN_PROGRESS (devem aparecer):', appQuery.recordset.length);
    console.log('Obras com outros status:', allEnterprises.recordset.length - appQuery.recordset.length);

    console.log('\n✅ DIAGNÓSTICO CONCLUÍDO!\n');

  } catch (error) {
    console.error('\n❌ Erro no diagnóstico:', error.message);
    console.error(error);
  }
}

testEnterprisesFilter();
