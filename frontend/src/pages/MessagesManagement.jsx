import { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { FaPlus, FaPaperPlane, FaTrash } from 'react-icons/fa';
import Navbar from '../components/Navbar';

const MessagesManagement = () => {
  const [messages, setMessages] = useState([]);
  const [groups, setGroups] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    clientId: '',
    groupId: '',
    content: '',
    messageType: 'text',
    scheduledDate: '',
    recurrence: {
      enabled: false,
      frequency: 'daily',
      daysOfWeek: []
    }
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [messagesRes, groupsRes, clientsRes] = await Promise.all([
        api.get('/messages'),
        api.get('/groups'),
        api.get('/clients')
      ]);
      setMessages(messagesRes.data.data);
      setGroups(groupsRes.data.data);
      setClients(clientsRes.data.data);
    } catch (error) {
      toast.error('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post('/messages', formData);
      toast.success('Mensagem agendada com sucesso!');
      setShowModal(false);
      resetForm();
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erro ao agendar mensagem');
    }
  };

  const handleSendNow = async () => {
    try {
      await api.post('/messages/send-now', {
        clientId: formData.clientId,
        groupId: formData.groupId,
        content: formData.content,
        messageType: formData.messageType
      });
      toast.success('Mensagem enviada com sucesso!');
      setShowModal(false);
      resetForm();
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erro ao enviar mensagem');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Tem certeza que deseja cancelar esta mensagem?')) return;

    try {
      await api.delete(`/messages/${id}`);
      toast.success('Mensagem cancelada com sucesso!');
      loadData();
    } catch (error) {
      toast.error('Erro ao cancelar mensagem');
    }
  };

  const resetForm = () => {
    setFormData({
      clientId: '',
      groupId: '',
      content: '',
      messageType: 'text',
      scheduledDate: '',
      recurrence: {
        enabled: false,
        frequency: 'daily',
        daysOfWeek: []
      }
    });
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'sent': return 'badge-success';
      case 'scheduled': return 'badge-warning';
      case 'failed': return 'badge-danger';
      case 'cancelled': return 'badge-danger';
      default: return 'badge-primary';
    }
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="container" style={{ padding: '30px 20px' }}>
        <div className="flex-between mb-3">
          <h1>Gerenciamento de Mensagens</h1>
          <button
            className="btn btn-primary"
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
          >
            <FaPlus /> Nova Mensagem
          </button>
        </div>

        <div className="card">
          {messages.length === 0 ? (
            <p className="text-center">Nenhuma mensagem agendada</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Grupo</th>
                  <th>Mensagem</th>
                  <th>Data Agendada</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {messages.map((message) => (
                  <tr key={message._id}>
                    <td>{message.clientId?.name || 'N/A'}</td>
                    <td>{message.groupId?.name || 'N/A'}</td>
                    <td>
                      <div style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {message.content}
                      </div>
                    </td>
                    <td>
                      {new Date(message.scheduledDate).toLocaleString('pt-BR')}
                      {message.recurrence?.enabled && (
                        <div style={{ fontSize: '12px', color: 'var(--gray)' }}>
                          Recorrente ({message.recurrence.frequency})
                        </div>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(message.status)}`}>
                        {message.status}
                      </span>
                    </td>
                    <td>
                      {message.status === 'scheduled' && (
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleCancel(message._id)}
                        >
                          <FaTrash />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>Nova Mensagem</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Cliente *</label>
                  <select
                    className="form-select"
                    value={formData.clientId}
                    onChange={(e) => {
                      setFormData({ ...formData, clientId: e.target.value, groupId: '' });
                    }}
                    required
                  >
                    <option value="">Selecione um cliente</option>
                    {clients.map((client) => (
                      <option key={client._id} value={client._id}>
                        {client.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Grupo *</label>
                  <select
                    className="form-select"
                    value={formData.groupId}
                    onChange={(e) => setFormData({ ...formData, groupId: e.target.value })}
                    required
                    disabled={!formData.clientId}
                  >
                    <option value="">Selecione um grupo</option>
                    {groups
                      .filter(g => g.clientId?._id === formData.clientId)
                      .map((group) => (
                        <option key={group._id} value={group._id}>
                          {group.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Mensagem *</label>
                  <textarea
                    className="form-textarea"
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    required
                    placeholder="Digite sua mensagem aqui..."
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Data e Hora de Envio</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    value={formData.scheduledDate}
                    onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                  />
                  <small style={{ color: 'var(--gray)' }}>
                    Deixe em branco para enviar agora
                  </small>
                </div>

                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      checked={formData.recurrence.enabled}
                      onChange={(e) => setFormData({
                        ...formData,
                        recurrence: { ...formData.recurrence, enabled: e.target.checked }
                      })}
                    />
                    <span>Mensagem recorrente</span>
                  </label>
                </div>

                {formData.recurrence.enabled && (
                  <div className="form-group">
                    <label className="form-label">Frequência</label>
                    <select
                      className="form-select"
                      value={formData.recurrence.frequency}
                      onChange={(e) => setFormData({
                        ...formData,
                        recurrence: { ...formData.recurrence, frequency: e.target.value }
                      })}
                    >
                      <option value="daily">Diariamente</option>
                      <option value="weekly">Semanalmente</option>
                      <option value="monthly">Mensalmente</option>
                    </select>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      setShowModal(false);
                      resetForm();
                    }}
                  >
                    Cancelar
                  </button>
                  {!formData.scheduledDate && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleSendNow}
                    >
                      <FaPaperPlane /> Enviar Agora
                    </button>
                  )}
                  {formData.scheduledDate && (
                    <button type="submit" className="btn btn-primary">
                      Agendar
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessagesManagement;
