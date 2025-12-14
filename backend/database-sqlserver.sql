-- Script SQL para SQL Server
-- Banco de dados: dUni
-- Execute este script no SQL Server Management Studio ou Azure Data Studio

USE dUni;
GO

-- =============================================
-- Tabela de usuários
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'users')
BEGIN
    CREATE TABLE users (
        id INT IDENTITY(1,1) PRIMARY KEY,
        username NVARCHAR(100) NOT NULL UNIQUE,
        email NVARCHAR(255) NOT NULL UNIQUE,
        password_hash NVARCHAR(255) NOT NULL,
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE(),
        is_active BIT DEFAULT 1
    );
    
    CREATE INDEX idx_users_username ON users(username);
    CREATE INDEX idx_users_email ON users(email);
    
    PRINT 'Tabela users criada com sucesso!';
END
ELSE
BEGIN
    PRINT 'Tabela users já existe.';
END
GO

-- =============================================
-- Tabela de notas fiscais
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'invoices')
BEGIN
    CREATE TABLE invoices (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT NOT NULL,
        work_name NVARCHAR(255) NOT NULL,
        invoice_number NVARCHAR(100) NOT NULL,
        creditor_cnpj NVARCHAR(18) NOT NULL,
        company_cnpj NVARCHAR(18) NOT NULL,
        issue_date DATE NOT NULL,
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE(),
        CONSTRAINT FK_invoices_users FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    
    CREATE INDEX idx_invoices_user_id ON invoices(user_id);
    CREATE INDEX idx_invoices_invoice_number ON invoices(invoice_number);
    CREATE INDEX idx_invoices_creditor_cnpj ON invoices(creditor_cnpj);
    CREATE INDEX idx_invoices_company_cnpj ON invoices(company_cnpj);
    CREATE INDEX idx_invoices_created_at ON invoices(created_at);
    
    PRINT 'Tabela invoices criada com sucesso!';
END
ELSE
BEGIN
    PRINT 'Tabela invoices já existe.';
END
GO

-- =============================================
-- Tabela de avaliação de qualidade
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'quality_assessments')
BEGIN
    CREATE TABLE quality_assessments (
        id INT IDENTITY(1,1) PRIMARY KEY,
        invoice_id INT NOT NULL,
        quality_quantity NVARCHAR(10) NOT NULL CHECK (quality_quantity IN ('Sim', 'Não')),
        quality_visual NVARCHAR(10) NOT NULL CHECK (quality_visual IN ('Sim', 'Não')),
        quality_dimensional NVARCHAR(10) NOT NULL CHECK (quality_dimensional IN ('Sim', 'Não')),
        quality_deadline NVARCHAR(10) NOT NULL CHECK (quality_deadline IN ('Sim', 'Não')),
        quality_invoice_data NVARCHAR(10) NOT NULL CHECK (quality_invoice_data IN ('Sim', 'Não')),
        quality_observations NVARCHAR(MAX),
        general_observation NVARCHAR(MAX),
        created_at DATETIME2 DEFAULT GETDATE(),
        CONSTRAINT FK_quality_invoices FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
    );
    
    CREATE INDEX idx_quality_invoice_id ON quality_assessments(invoice_id);
    
    PRINT 'Tabela quality_assessments criada com sucesso!';
END
ELSE
BEGIN
    PRINT 'Tabela quality_assessments já existe.';
END
GO

-- =============================================
-- Tabela de fotos
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'invoice_photos')
BEGIN
    CREATE TABLE invoice_photos (
        id INT IDENTITY(1,1) PRIMARY KEY,
        invoice_id INT NOT NULL,
        photo_type NVARCHAR(20) NOT NULL CHECK (photo_type IN ('selfie', 'invoice', 'material')),
        file_path NVARCHAR(500) NOT NULL,
        file_size INT,
        mime_type NVARCHAR(100),
        created_at DATETIME2 DEFAULT GETDATE(),
        CONSTRAINT FK_photos_invoices FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
    );
    
    CREATE INDEX idx_photos_invoice_id ON invoice_photos(invoice_id);
    CREATE INDEX idx_photos_type ON invoice_photos(photo_type);
    
    PRINT 'Tabela invoice_photos criada com sucesso!';
END
ELSE
BEGIN
    PRINT 'Tabela invoice_photos já existe.';
END
GO

-- =============================================
-- Tabela de logs de auditoria
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'audit_logs')
BEGIN
    CREATE TABLE audit_logs (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT,
        action NVARCHAR(100) NOT NULL,
        entity_type NVARCHAR(50) NOT NULL,
        entity_id INT,
        details NVARCHAR(MAX),
        ip_address NVARCHAR(45),
        created_at DATETIME2 DEFAULT GETDATE(),
        CONSTRAINT FK_audit_users FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );
    
    CREATE INDEX idx_audit_user_id ON audit_logs(user_id);
    CREATE INDEX idx_audit_action ON audit_logs(action);
    CREATE INDEX idx_audit_created_at ON audit_logs(created_at);
    
    PRINT 'Tabela audit_logs criada com sucesso!';
END
ELSE
BEGIN
    PRINT 'Tabela audit_logs já existe.';
END
GO

-- =============================================
-- Inserir usuário de teste (admin)
-- =============================================
-- Hash bcrypt para 'admin123': $2b$10$XqZqJ7qH8QZkF1Xv0gKLy.tB5YXJZhILWXmV9rqEJdWwXxCvNKE7W
IF NOT EXISTS (SELECT * FROM users WHERE username = 'admin')
BEGIN
    INSERT INTO users (username, email, password_hash) 
    VALUES ('admin', 'admin@example.com', '$2b$10$XqZqJ7qH8QZkF1Xv0gKLy.tB5YXJZhILWXmV9rqEJdWwXxCvNKE7W');
    
    PRINT 'Usuário admin criado com sucesso!';
    PRINT 'Login: admin';
    PRINT 'Senha: admin123';
END
ELSE
BEGIN
    PRINT 'Usuário admin já existe.';
END
GO

-- =============================================
-- View para consulta completa de notas fiscais
-- =============================================
IF EXISTS (SELECT * FROM sys.views WHERE name = 'vw_invoices_complete')
BEGIN
    DROP VIEW vw_invoices_complete;
END
GO

CREATE VIEW vw_invoices_complete AS
SELECT 
    i.id,
    i.work_name,
    i.invoice_number,
    i.creditor_cnpj,
    i.company_cnpj,
    i.issue_date,
    i.created_at,
    u.username,
    u.email,
    qa.quality_quantity,
    qa.quality_visual,
    qa.quality_dimensional,
    qa.quality_deadline,
    qa.quality_invoice_data,
    qa.quality_observations,
    qa.general_observation,
    (SELECT COUNT(*) FROM invoice_photos WHERE invoice_id = i.id) as photo_count
FROM invoices i
LEFT JOIN users u ON i.user_id = u.id
LEFT JOIN quality_assessments qa ON i.id = qa.invoice_id;
GO

PRINT '============================================';
PRINT 'Script executado com sucesso!';
PRINT '============================================';
PRINT 'Tabelas criadas:';
PRINT '  - users';
PRINT '  - invoices';
PRINT '  - quality_assessments';
PRINT '  - invoice_photos';
PRINT '  - audit_logs';
PRINT '';
PRINT 'View criada:';
PRINT '  - vw_invoices_complete';
PRINT '';
PRINT 'Usuário de teste:';
PRINT '  Username: admin';
PRINT '  Password: admin123';
PRINT '============================================';
GO

-- Verificar tabelas criadas
SELECT 
    t.name AS 'Tabela',
    COUNT(c.column_id) AS 'Colunas'
FROM sys.tables t
LEFT JOIN sys.columns c ON t.object_id = c.object_id
WHERE t.name IN ('users', 'invoices', 'quality_assessments', 'invoice_photos', 'audit_logs')
GROUP BY t.name
ORDER BY t.name;
GO
