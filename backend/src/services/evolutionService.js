const axios = require('axios');

class EvolutionService {
  constructor() {
    this.baseURL = process.env.EVOLUTION_API_URL;
    this.apiKey = process.env.EVOLUTION_API_KEY;
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json',
        'apikey': this.apiKey
      }
    });
  }

  // Criar instância do WhatsApp
  async createInstance(instanceName) {
    try {
      const response = await this.client.post('/instance/create', {
        instanceName: instanceName,
        qrcode: true
      });
      return response.data;
    } catch (error) {
      console.error('Erro ao criar instância:', error.response?.data || error.message);
      throw error;
    }
  }

  // Obter QR Code
  async getQRCode(instanceName) {
    try {
      const response = await this.client.get(`/instance/qrcode/${instanceName}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao obter QR Code:', error.response?.data || error.message);
      throw error;
    }
  }

  // Criar grupo
  async createGroup(instanceName, groupName, participants) {
    try {
      const response = await this.client.post(`/group/create/${instanceName}`, {
        subject: groupName,
        participants: participants
      });
      return response.data;
    } catch (error) {
      console.error('Erro ao criar grupo:', error.response?.data || error.message);
      throw error;
    }
  }

  // Adicionar participantes ao grupo
  async addParticipants(instanceName, groupId, participants) {
    try {
      const response = await this.client.post(`/group/addParticipants/${instanceName}`, {
        groupId: groupId,
        participants: participants
      });
      return response.data;
    } catch (error) {
      console.error('Erro ao adicionar participantes:', error.response?.data || error.message);
      throw error;
    }
  }

  // Remover participantes do grupo
  async removeParticipants(instanceName, groupId, participants) {
    try {
      const response = await this.client.post(`/group/removeParticipants/${instanceName}`, {
        groupId: groupId,
        participants: participants
      });
      return response.data;
    } catch (error) {
      console.error('Erro ao remover participantes:', error.response?.data || error.message);
      throw error;
    }
  }

  // Enviar mensagem de texto
  async sendTextMessage(instanceName, recipient, message) {
    try {
      const response = await this.client.post(`/message/sendText/${instanceName}`, {
        number: recipient,
        text: message
      });
      return response.data;
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error.response?.data || error.message);
      throw error;
    }
  }

  // Enviar mensagem com mídia
  async sendMediaMessage(instanceName, recipient, mediaUrl, caption) {
    try {
      const response = await this.client.post(`/message/sendMedia/${instanceName}`, {
        number: recipient,
        mediaUrl: mediaUrl,
        caption: caption
      });
      return response.data;
    } catch (error) {
      console.error('Erro ao enviar mídia:', error.response?.data || error.message);
      throw error;
    }
  }

  // Obter informações do grupo
  async getGroupInfo(instanceName, groupId) {
    try {
      const response = await this.client.get(`/group/info/${instanceName}`, {
        params: { groupId }
      });
      return response.data;
    } catch (error) {
      console.error('Erro ao obter informações do grupo:', error.response?.data || error.message);
      throw error;
    }
  }

  // Listar grupos
  async listGroups(instanceName) {
    try {
      const response = await this.client.get(`/group/list/${instanceName}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao listar grupos:', error.response?.data || error.message);
      throw error;
    }
  }

  // Atualizar configurações do grupo
  async updateGroupSettings(instanceName, groupId, settings) {
    try {
      const response = await this.client.put(`/group/updateSettings/${instanceName}`, {
        groupId: groupId,
        ...settings
      });
      return response.data;
    } catch (error) {
      console.error('Erro ao atualizar configurações:', error.response?.data || error.message);
      throw error;
    }
  }

  // Sair do grupo
  async leaveGroup(instanceName, groupId) {
    try {
      const response = await this.client.post(`/group/leave/${instanceName}`, {
        groupId: groupId
      });
      return response.data;
    } catch (error) {
      console.error('Erro ao sair do grupo:', error.response?.data || error.message);
      throw error;
    }
  }

  // Verificar status da instância
  async getInstanceStatus(instanceName) {
    try {
      const response = await this.client.get(`/instance/status/${instanceName}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao verificar status:', error.response?.data || error.message);
      throw error;
    }
  }
}

module.exports = new EvolutionService();
