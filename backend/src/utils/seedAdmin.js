require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✅ Conectado ao MongoDB');

    // Verificar se admin já existe
    const adminExists = await User.findOne({ email: process.env.ADMIN_EMAIL });

    if (adminExists) {
      console.log('ℹ️  Usuário admin já existe');
      process.exit(0);
    }

    // Criar admin
    await User.create({
      name: 'Administrador',
      email: process.env.ADMIN_EMAIL || 'admin@xpiria.ai',
      password: process.env.ADMIN_PASSWORD || 'admin123',
      role: 'admin',
      active: true
    });

    console.log('✅ Usuário admin criado com sucesso');
    console.log(`📧 Email: ${process.env.ADMIN_EMAIL || 'admin@xpiria.ai'}`);
    console.log(`🔑 Senha: ${process.env.ADMIN_PASSWORD || 'admin123'}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao criar admin:', error);
    process.exit(1);
  }
};

seedAdmin();
