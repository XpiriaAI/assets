const Group = require('../models/Group');
const evolutionService = require('../services/evolutionService');

// @desc    Obter todos os grupos
// @route   GET /api/groups
// @access  Private
exports.getGroups = async (req, res) => {
  try {
    let query = {};

    // Se for cliente, mostrar apenas seus grupos
    if (req.user.role === 'client' && req.user.clientId) {
      query.clientId = req.user.clientId;
    }

    // Filtrar por clientId se fornecido
    if (req.query.clientId) {
      query.clientId = req.query.clientId;
    }

    const groups = await Group.find(query)
      .populate('clientId')
      .populate('communityId');

    res.status(200).json({
      success: true,
      count: groups.length,
      data: groups
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Obter grupo por ID
// @route   GET /api/groups/:id
// @access  Private
exports.getGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('clientId')
      .populate('communityId');

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Grupo não encontrado'
      });
    }

    res.status(200).json({
      success: true,
      data: group
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Criar novo grupo
// @route   POST /api/groups
// @access  Private/Admin
exports.createGroup = async (req, res) => {
  try {
    const { name, description, clientId, communityId, participants } = req.body;

    // Criar grupo na Evolution API
    const instanceName = `client_${clientId}`;
    const evolutionGroup = await evolutionService.createGroup(
      instanceName,
      name,
      participants || []
    );

    // Criar grupo no banco de dados
    const group = await Group.create({
      name,
      description,
      clientId,
      communityId,
      evolutionGroupId: evolutionGroup.groupId,
      memberCount: participants?.length || 0
    });

    res.status(201).json({
      success: true,
      data: group
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Atualizar grupo
// @route   PUT /api/groups/:id
// @access  Private
exports.updateGroup = async (req, res) => {
  try {
    const group = await Group.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Grupo não encontrado'
      });
    }

    res.status(200).json({
      success: true,
      data: group
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Deletar grupo
// @route   DELETE /api/groups/:id
// @access  Private/Admin
exports.deleteGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Grupo não encontrado'
      });
    }

    await group.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Adicionar membros ao grupo
// @route   POST /api/groups/:id/members
// @access  Private
exports.addMembers = async (req, res) => {
  try {
    const { participants } = req.body;
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Grupo não encontrado'
      });
    }

    // Adicionar na Evolution API
    const instanceName = `client_${group.clientId}`;
    await evolutionService.addParticipants(
      instanceName,
      group.evolutionGroupId,
      participants
    );

    // Atualizar no banco de dados
    group.memberCount += participants.length;
    participants.forEach(phone => {
      group.members.push({ phone, role: 'member' });
    });

    await group.save();

    res.status(200).json({
      success: true,
      data: group
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Remover membros do grupo
// @route   DELETE /api/groups/:id/members
// @access  Private
exports.removeMembers = async (req, res) => {
  try {
    const { participants } = req.body;
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Grupo não encontrado'
      });
    }

    // Remover na Evolution API
    const instanceName = `client_${group.clientId}`;
    await evolutionService.removeParticipants(
      instanceName,
      group.evolutionGroupId,
      participants
    );

    // Atualizar no banco de dados
    group.members = group.members.filter(
      member => !participants.includes(member.phone)
    );
    group.memberCount = group.members.length;

    await group.save();

    res.status(200).json({
      success: true,
      data: group
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
