import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';
import { FaWhatsapp, FaEnvelope, FaUsers, FaCheckCircle } from 'react-icons/fa';
import Navbar from '../components/Navbar';
import './Dashboard.css';

const ClientDashboard = () => {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.clientId) {
      loadDashboard();
    }
  }, [user]);

  const loadDashboard = async () => {
    try {
      const response = await api.get(`/clients/${user.clientId}/dashboard`);
      setDashboard(response.data.data);
    } catch (error) {
      toast.error('Erro ao carregar dashboard');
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

  if (!dashboard) {
    return (
      <div>
        <Navbar />
        <div className="container">
          <p className="text-center">Erro ao carregar dados</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="container dashboard">
        <div className="dashboard-header">
          <h1>Meu Dashboard</h1>
          <p>Bem-vindo, {user?.name}</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#25D366' }}>
              <FaWhatsapp />
            </div>
            <div className="stat-content">
              <h3>{dashboard.stats.totalGroups}</h3>
              <p>Meus Grupos</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#128C7E' }}>
              <FaCheckCircle />
            </div>
            <div className="stat-content">
              <h3>{dashboard.stats.activeGroups}</h3>
              <p>Grupos Ativos</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#34B7F1' }}>
              <FaUsers />
            </div>
            <div className="stat-content">
              <h3>{dashboard.stats.totalMembers}</h3>
              <p>Total de Membros</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#FFC107' }}>
              <FaEnvelope />
            </div>
            <div className="stat-content">
              <h3>{dashboard.stats.totalCommunities}</h3>
              <p>Comunidades</p>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="card-header">Informações da Assinatura</h2>
          <div className="subscription-info">
            <div className="info-item">
              <strong>Plano:</strong>
              <span className={`badge badge-${dashboard.client.subscriptionPlan}`}>
                {dashboard.client.subscriptionPlan.toUpperCase()}
              </span>
            </div>
            <div className="info-item">
              <strong>Status:</strong>
              <span className={`badge badge-${dashboard.client.status === 'active' ? 'success' : 'danger'}`}>
                {dashboard.client.status}
              </span>
            </div>
            <div className="info-item">
              <strong>Limite de Grupos:</strong>
              <span>{dashboard.stats.totalGroups} / {dashboard.client.maxGroups}</span>
            </div>
            <div className="info-item">
              <strong>Limite de Comunidades:</strong>
              <span>{dashboard.stats.totalCommunities} / {dashboard.client.maxCommunities}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="card-header">Meus Grupos</h2>
          {dashboard.groups.length === 0 ? (
            <p className="text-center">Nenhum grupo criado ainda</p>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Descrição</th>
                    <th>Membros</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboard.groups.map((group) => (
                    <tr key={group._id}>
                      <td>{group.name}</td>
                      <td>{group.description || '-'}</td>
                      <td>{group.memberCount}</td>
                      <td>
                        <span className={`badge badge-${group.status === 'active' ? 'success' : 'danger'}`}>
                          {group.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {dashboard.communities.length > 0 && (
          <div className="card">
            <h2 className="card-header">Minhas Comunidades</h2>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Descrição</th>
                    <th>Membros</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboard.communities.map((community) => (
                    <tr key={community._id}>
                      <td>{community.name}</td>
                      <td>{community.description || '-'}</td>
                      <td>{community.memberCount}</td>
                      <td>
                        <span className={`badge badge-${community.status === 'active' ? 'success' : 'danger'}`}>
                          {community.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientDashboard;
