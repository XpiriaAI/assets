const Message = require('../models/Message');
const schedulerService = require('../services/schedulerService');

// @desc    Obter todas as mensagens
// @route   GET /api/messages
// @access  Private
exports.getMessages = async (req, res) => {
  try {
    let query = {};

    // Se for cliente, mostrar apenas suas mensagens
    if (req.user.role === 'client' && req.user.clientId) {
      query.clientId = req.user.clientId;
    }

    // Filtros
    if (req.query.clientId) query.clientId = req.query.clientId;
    if (req.query.groupId) query.groupId = req.query.groupId;
    if (req.query.status) query.status = req.query.status;

    const messages = await Message.find(query)
      .populate('clientId')
      .populate('groupId')
      .populate('communityId')
      .sort({ scheduledDate: -1 });

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Obter mensagem por ID
// @route   GET /api/messages/:id
// @access  Private
exports.getMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id)
      .populate('clientId')
      .populate('groupId')
      .populate('communityId');

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Mensagem não encontrada'
      });
    }

    res.status(200).json({
      success: true,
      data: message
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Criar mensagem agendada
// @route   POST /api/messages
// @access  Private
exports.createMessage = async (req, res) => {
  try {
    const messageData = {
      ...req.body,
      status: 'scheduled'
    };

    // Se for cliente, usar seu clientId
    if (req.user.role === 'client' && req.user.clientId) {
      messageData.clientId = req.user.clientId;
    }

    const message = await Message.create(messageData);

    res.status(201).json({
      success: true,
      data: message
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Atualizar mensagem
// @route   PUT /api/messages/:id
// @access  Private
exports.updateMessage = async (req, res) => {
  try {
    let message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Mensagem não encontrada'
      });
    }

    // Só permite atualizar se ainda estiver agendada
    if (message.status !== 'scheduled') {
      return res.status(400).json({
        success: false,
        message: 'Apenas mensagens agendadas podem ser atualizadas'
      });
    }

    message = await Message.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    res.status(200).json({
      success: true,
      data: message
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Cancelar mensagem agendada
// @route   DELETE /api/messages/:id
// @access  Private
exports.cancelMessage = async (req, res) => {
  try {
    const message = await schedulerService.cancelScheduledMessage(req.params.id);

    res.status(200).json({
      success: true,
      data: message
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Enviar mensagem imediata
// @route   POST /api/messages/send-now
// @access  Private
exports.sendNow = async (req, res) => {
  try {
    const messageData = {
      ...req.body,
      scheduledDate: new Date(),
      status: 'scheduled'
    };

    // Se for cliente, usar seu clientId
    if (req.user.role === 'client' && req.user.clientId) {
      messageData.clientId = req.user.clientId;
    }

    const message = await Message.create(messageData);

    // Processar imediatamente
    await schedulerService.sendScheduledMessage(message);

    res.status(200).json({
      success: true,
      data: message
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Obter estatísticas de mensagens
// @route   GET /api/messages/stats
// @access  Private
exports.getMessageStats = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'client' && req.user.clientId) {
      query.clientId = req.user.clientId;
    } else if (req.query.clientId) {
      query.clientId = req.query.clientId;
    }

    const total = await Message.countDocuments(query);
    const scheduled = await Message.countDocuments({ ...query, status: 'scheduled' });
    const sent = await Message.countDocuments({ ...query, status: 'sent' });
    const failed = await Message.countDocuments({ ...query, status: 'failed' });

    res.status(200).json({
      success: true,
      data: {
        total,
        scheduled,
        sent,
        failed
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
