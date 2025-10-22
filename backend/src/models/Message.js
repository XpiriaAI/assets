const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true
  },
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group'
  },
  communityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Community'
  },
  content: {
    type: String,
    required: [true, 'Conteúdo da mensagem é obrigatório']
  },
  messageType: {
    type: String,
    enum: ['text', 'image', 'video', 'audio', 'document'],
    default: 'text'
  },
  mediaUrl: {
    type: String
  },
  scheduledDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['scheduled', 'sent', 'failed', 'cancelled'],
    default: 'scheduled'
  },
  recurrence: {
    enabled: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      default: 'daily'
    },
    daysOfWeek: [Number], // 0-6 (Domingo a Sábado)
    endDate: Date
  },
  sentAt: {
    type: Date
  },
  errorMessage: {
    type: String
  },
  evolutionMessageId: {
    type: String
  }
}, {
  timestamps: true
});

// Índice para buscar mensagens agendadas
messageSchema.index({ scheduledDate: 1, status: 1 });

module.exports = mongoose.model('Message', messageSchema);
