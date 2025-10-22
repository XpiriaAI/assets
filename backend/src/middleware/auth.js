const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Proteger rotas
exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Não autorizado para acessar esta rota'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    if (!req.user.active) {
      return res.status(401).json({
        success: false,
        message: 'Usuário inativo'
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token inválido ou expirado'
    });
  }
};

// Autorizar roles específicas
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role ${req.user.role} não tem permissão para acessar esta rota`
      });
    }
    next();
  };
};

// Verificar se é o próprio cliente ou admin
exports.authorizeClientOrAdmin = async (req, res, next) => {
  const clientId = req.params.clientId || req.body.clientId;

  if (req.user.role === 'admin') {
    return next();
  }

  if (req.user.role === 'client' && req.user.clientId && req.user.clientId.toString() === clientId) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: 'Acesso negado'
  });
};
