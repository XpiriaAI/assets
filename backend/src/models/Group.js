const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome do grupo é obrigatório'],
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true
  },
  communityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Community'
  },
  evolutionGroupId: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  memberCount: {
    type: Number,
    default: 0
  },
  members: [{
    phone: String,
    name: String,
    role: {
      type: String,
      enum: ['admin', 'member'],
      default: 'member'
    }
  }],
  settings: {
    onlyAdminsCanSend: {
      type: Boolean,
      default: false
    },
    editGroupInfo: {
      type: String,
      enum: ['all', 'admins'],
      default: 'admins'
    }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Group', groupSchema);
