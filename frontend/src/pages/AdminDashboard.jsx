import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';
import { FaUsers, FaWhatsapp, FaEnvelope, FaChartLine } from 'react-icons/fa';
import Navbar from '../components/Navbar';
import './Dashboard.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalClients: 0,
    totalGroups: 0,
    totalMessages: 0,
    activeClients: 0
  });
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [clientsRes, groupsRes, messagesRes] = await Promise.all([
        api.get('/clients'),
        api.get('/groups'),
        api.get('/messages/stats')
      ]);

      setClients(clientsRes.data.data);
      setStats({
        totalClients: clientsRes.data.count,
        activeClients: clientsRes.data.data.filter(c => c.status === 'active').length,
        totalGroups: groupsRes.data.count,
        totalMessages: messagesRes.data.data.total
      });
    } catch (error) {
      toast.error('Erro ao carregar dados do dashboard');
    } finally {
      setLoading(false);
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
      <div className="container dashboard">
        <div className="dashboard-header">
          <h1>Dashboard Administrativo</h1>
          <p>Bem-vindo, {user?.name}</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#25D366' }}>
              <FaUsers />
            </div>
            <div className="stat-content">
              <h3>{stats.totalClients}</h3>
              <p>Total de Clientes</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#34B7F1' }}>
              <FaChartLine />
            </div>
            <div className="stat-content">
              <h3>{stats.activeClients}</h3>
              <p>Clientes Ativos</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#128C7E' }}>
              <FaWhatsapp />
            </div>
            <div className="stat-content">
              <h3>{stats.totalGroups}</h3>
              <p>Grupos Criados</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#FFC107' }}>
              <FaEnvelope />
            </div>
            <div className="stat-content">
              <h3>{stats.totalMessages}</h3>
              <p>Mensagens Enviadas</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex-between mb-2">
            <h2 className="card-header">Clientes Recentes</h2>
            <Link to="/admin/clients" className="btn btn-primary">
              Gerenciar Clientes
            </Link>
          </div>

          {clients.length === 0 ? (
            <p className="text-center">Nenhum cliente cadastrado</p>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Email</th>
                    <th>Telefone</th>
                    <th>Plano</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.slice(0, 5).map((client) => (
                    <tr key={client._id}>
                      <td>{client.name}</td>
                      <td>{client.email}</td>
                      <td>{client.phone}</td>
                      <td>
                        <span className={`badge badge-${client.subscriptionPlan}`}>
                          {client.subscriptionPlan}
                        </span>
                      </td>
                      <td>
                        <span className={`badge badge-${client.status === 'active' ? 'success' : 'danger'}`}>
                          {client.status}
                        </span>
                      </td>
                      <td>
                        <Link to={`/admin/clients/${client._id}`} className="btn btn-sm">
                          Ver Detalhes
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="action-grid">
          <Link to="/admin/clients" className="action-card">
            <FaUsers size={32} />
            <h3>Gerenciar Clientes</h3>
            <p>Adicionar, editar e visualizar clientes</p>
          </Link>

          <Link to="/admin/groups" className="action-card">
            <FaWhatsapp size={32} />
            <h3>Grupos WhatsApp</h3>
            <p>Criar e gerenciar grupos e comunidades</p>
          </Link>

          <Link to="/admin/messages" className="action-card">
            <FaEnvelope size={32} />
            <h3>Mensagens</h3>
            <p>Agendar e enviar mensagens</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
