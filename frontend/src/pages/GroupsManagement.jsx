import { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaUserPlus } from 'react-icons/fa';
import Navbar from '../components/Navbar';

const GroupsManagement = () => {
  const [groups, setGroups] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    clientId: '',
    participants: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [groupsRes, clientsRes] = await Promise.all([
        api.get('/groups'),
        api.get('/clients')
      ]);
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
      const participants = formData.participants
        ? formData.participants.split(',').map(p => p.trim())
        : [];

      await api.post('/groups', {
        ...formData,
        participants
      });

      toast.success('Grupo criado com sucesso!');
      setShowModal(false);
      resetForm();
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erro ao criar grupo');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja deletar este grupo?')) return;

    try {
      await api.delete(`/groups/${id}`);
      toast.success('Grupo deletado com sucesso!');
      loadData();
    } catch (error) {
      toast.error('Erro ao deletar grupo');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      clientId: '',
      participants: ''
    });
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
          <h1>Gerenciamento de Grupos</h1>
          <button
            className="btn btn-primary"
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
          >
            <FaPlus /> Criar Grupo
          </button>
        </div>

        <div className="card">
          {groups.length === 0 ? (
            <p className="text-center">Nenhum grupo criado</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Cliente</th>
                  <th>Membros</th>
                  <th>Status</th>
                  <th>Criado em</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {groups.map((group) => (
                  <tr key={group._id}>
                    <td>
                      <strong>{group.name}</strong>
                      {group.description && (
                        <div style={{ fontSize: '12px', color: 'var(--gray)' }}>
                          {group.description}
                        </div>
                      )}
                    </td>
                    <td>{group.clientId?.name || 'N/A'}</td>
                    <td>{group.memberCount}</td>
                    <td>
                      <span className={`badge badge-${group.status === 'active' ? 'success' : 'danger'}`}>
                        {group.status}
                      </span>
                    </td>
                    <td>{new Date(group.createdAt).toLocaleDateString('pt-BR')}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(group._id)}
                      >
                        <FaTrash />
                      </button>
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
              <h2>Criar Novo Grupo</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Cliente *</label>
                  <select
                    className="form-select"
                    value={formData.clientId}
                    onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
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
                  <label className="form-label">Nome do Grupo *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Descrição</label>
                  <textarea
                    className="form-textarea"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Participantes (números separados por vírgula)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.participants}
                    onChange={(e) => setFormData({ ...formData, participants: e.target.value })}
                    placeholder="5511999999999, 5511888888888"
                  />
                  <small style={{ color: 'var(--gray)' }}>
                    Exemplo: 5511999999999, 5511888888888
                  </small>
                </div>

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
                  <button type="submit" className="btn btn-primary">
                    Criar Grupo
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GroupsManagement;
