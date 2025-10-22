const cron = require('node-cron');
const Message = require('../models/Message');
const Group = require('../models/Group');
const Community = require('../models/Community');
const evolutionService = require('./evolutionService');

class SchedulerService {
  constructor() {
    this.jobs = new Map();
  }

  // Iniciar agendador
  start() {
    // Executa a cada minuto para verificar mensagens agendadas
    cron.schedule('* * * * *', async () => {
      await this.processScheduledMessages();
    });

    console.log('✅ Serviço de agendamento iniciado');
  }

  // Processar mensagens agendadas
  async processScheduledMessages() {
    try {
      const now = new Date();

      // Buscar mensagens agendadas para este momento
      const messages = await Message.find({
        status: 'scheduled',
        scheduledDate: { $lte: now }
      })
      .populate('groupId')
      .populate('communityId')
      .populate('clientId');

      for (const message of messages) {
        await this.sendScheduledMessage(message);
      }
    } catch (error) {
      console.error('Erro ao processar mensagens agendadas:', error);
    }
  }

  // Enviar mensagem agendada
  async sendScheduledMessage(message) {
    try {
      let recipient;
      let instanceName;

      // Determinar destinatário
      if (message.groupId) {
        recipient = message.groupId.evolutionGroupId;
        instanceName = `client_${message.clientId._id}`;
      } else if (message.communityId) {
        recipient = message.communityId.evolutionCommunityId;
        instanceName = `client_${message.clientId._id}`;
      } else {
        throw new Error('Destinatário não especificado');
      }

      // Enviar mensagem baseado no tipo
      let result;
      if (message.messageType === 'text') {
        result = await evolutionService.sendTextMessage(
          instanceName,
          recipient,
          message.content
        );
      } else if (message.mediaUrl) {
        result = await evolutionService.sendMediaMessage(
          instanceName,
          recipient,
          message.mediaUrl,
          message.content
        );
      }

      // Atualizar status da mensagem
      message.status = 'sent';
      message.sentAt = new Date();
      message.evolutionMessageId = result?.key?.id || 'unknown';
      await message.save();

      // Se for recorrente, criar próxima mensagem
      if (message.recurrence.enabled) {
        await this.scheduleRecurringMessage(message);
      }

      console.log(`✅ Mensagem enviada: ${message._id}`);
    } catch (error) {
      console.error(`❌ Erro ao enviar mensagem ${message._id}:`, error);

      message.status = 'failed';
      message.errorMessage = error.message;
      await message.save();
    }
  }

  // Agendar próxima mensagem recorrente
  async scheduleRecurringMessage(originalMessage) {
    try {
      const nextDate = this.calculateNextDate(
        originalMessage.scheduledDate,
        originalMessage.recurrence.frequency,
        originalMessage.recurrence.daysOfWeek
      );

      // Verificar se não passou da data de término
      if (originalMessage.recurrence.endDate && nextDate > originalMessage.recurrence.endDate) {
        return;
      }

      // Criar nova mensagem agendada
      const newMessage = new Message({
        clientId: originalMessage.clientId,
        groupId: originalMessage.groupId,
        communityId: originalMessage.communityId,
        content: originalMessage.content,
        messageType: originalMessage.messageType,
        mediaUrl: originalMessage.mediaUrl,
        scheduledDate: nextDate,
        status: 'scheduled',
        recurrence: originalMessage.recurrence
      });

      await newMessage.save();
      console.log(`📅 Próxima mensagem recorrente agendada: ${nextDate}`);
    } catch (error) {
      console.error('Erro ao agendar mensagem recorrente:', error);
    }
  }

  // Calcular próxima data baseado na frequência
  calculateNextDate(currentDate, frequency, daysOfWeek = []) {
    const date = new Date(currentDate);

    switch (frequency) {
      case 'daily':
        date.setDate(date.getDate() + 1);
        break;

      case 'weekly':
        // Se daysOfWeek está definido, usar próximo dia da semana
        if (daysOfWeek && daysOfWeek.length > 0) {
          const currentDay = date.getDay();
          const sortedDays = [...daysOfWeek].sort((a, b) => a - b);

          let nextDay = sortedDays.find(day => day > currentDay);
          if (!nextDay) {
            nextDay = sortedDays[0];
            date.setDate(date.getDate() + 7);
          }

          const daysToAdd = nextDay - currentDay;
          date.setDate(date.getDate() + daysToAdd);
        } else {
          date.setDate(date.getDate() + 7);
        }
        break;

      case 'monthly':
        date.setMonth(date.getMonth() + 1);
        break;

      default:
        date.setDate(date.getDate() + 1);
    }

    return date;
  }

  // Cancelar mensagem agendada
  async cancelScheduledMessage(messageId) {
    try {
      const message = await Message.findById(messageId);
      if (!message) {
        throw new Error('Mensagem não encontrada');
      }

      if (message.status !== 'scheduled') {
        throw new Error('Mensagem não está agendada');
      }

      message.status = 'cancelled';
      await message.save();

      console.log(`🚫 Mensagem cancelada: ${messageId}`);
      return message;
    } catch (error) {
      console.error('Erro ao cancelar mensagem:', error);
      throw error;
    }
  }
}

module.exports = new SchedulerService();
