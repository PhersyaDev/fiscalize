import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { testConnection } from './config/database.js';
import authRoutes from './routes/auth.js';
import invoiceRoutes from './routes/invoices.js';
import photoRoutes from './routes/photos.js';
import enterpriseRoutes from './routes/enterprises.js';
import creditorRoutes from './routes/creditors.js';
import companyRoutes from './routes/companies.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'], // Aceita ambas as portas
  credentials: true
}));

app.use(express.json({ limit: '50mb' })); // Para suportar imagens em base64
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Servir arquivos estáticos (imagens)
app.use('/uploads', express.static('uploads'));

// Log de requisições
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Rotas
app.use('/api/auth', authRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/photos', photoRoutes);
app.use('/api/enterprises', enterpriseRoutes);
app.use('/api/creditors', creditorRoutes);
app.use('/api/companies', companyRoutes);

// Rota de health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'API funcionando corretamente',
    timestamp: new Date().toISOString()
  });
});

// Rota raiz
app.get('/', (req, res) => {
  res.json({
    message: 'API do Sistema de Notas Fiscais',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth/*',
      invoices: '/api/invoices/*',
      enterprises: '/api/enterprises/*',
      creditors: '/api/creditors/*',
      companies: '/api/companies/*'
    }
  });
});

// Tratamento de erros 404
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Rota não encontrada',
    path: req.path
  });
});

// Tratamento de erros global
app.use((err, req, res, next) => {
  console.error('Erro:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Erro interno do servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Iniciar servidor
async function startServer() {
  // Testar conexão com o banco
  const dbConnected = await testConnection();
  
  if (!dbConnected) {
    console.error('⚠️  Não foi possível conectar ao banco de dados. Verifique as configurações.');
    console.log('Servidor iniciará mesmo assim, mas as operações podem falhar.');
  }

  app.listen(PORT, () => {
    console.log(`\n🚀 Servidor rodando na porta ${PORT}`);
    console.log(`📍 URL: http://localhost:${PORT}`);
    console.log(`🔗 Health Check: http://localhost:${PORT}/api/health\n`);
  });
}

startServer();

export default app;
