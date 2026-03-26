import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './SecurityDashboard.css';

function SecurityDashboard() {
  const [clients, setClients] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  // Загрузка данных
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Загружаем клиентов
      const clientsRes = await fetch('http://localhost:3030/security/clients-with-credits');
      const clientsData = await clientsRes.json();
      setClients(clientsData);

      // Загружаем статистику
      const statsRes = await fetch('http://localhost:3030/security/stats');
      const statsData = await statsRes.json();
      setStats(statsData);

      setLoading(false);
    } catch (error) {
      console.error('Ошибка загрузки:', error);
      setLoading(false);
    }
  };

  // Фильтрация клиентов
  const filteredClients = filter === 'all' 
    ? clients 
    : clients.filter(c => c.debtLoad === filter);

  // Цвет для уровня нагрузки
  const getLevelStyle = (level) => {
    const styles = {
      green: { bg: '#dcfce7', color: '#166534', border: '#22c55e' },
      yellow: { bg: '#fef9c3', color: '#854d0e', border: '#eab308' },
      red: { bg: '#fee2e2', color: '#991b1b', border: '#ef4444' }
    };
    return styles[level] || styles.green;
  };

  // Форматирование суммы
  const formatAmount = (amount) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return <div className="loading">⏳ Загрузка данных...</div>;
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>🏦 Дашборд отдела безопасности</h1>
        <p className="subtitle">Мониторинг кредитной нагрузки клиентов</p>
      </header>

      {/* Карточки статистики */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card green">
            <div className="stat-value">{stats.greenLevel}</div>
            <div className="stat-label">🟢 Низкий риск</div>
          </div>
          <div className="stat-card yellow">
            <div className="stat-value">{stats.yellowLevel}</div>
            <div className="stat-label">🟡 Средний риск</div>
          </div>
          <div className="stat-card red">
            <div className="stat-value">{stats.redLevel}</div>
            <div className="stat-label">🔴 Высокий риск</div>
          </div>
          <div className="stat-card blue">
            <div className="stat-value">{formatAmount(stats.totalCreditsAmount)}</div>
            <div className="stat-label">💰 Всего кредитов</div>
          </div>
        </div>
      )}

      {/* Фильтры */}
      <div className="filters">
        <span className="filters-label">Фильтр по уровню:</span>
        <button 
          className={filter === 'all' ? 'active' : ''} 
          onClick={() => setFilter('all')}
        >
          Все ({clients.length})
        </button>
        <button 
          className={filter === 'green' ? 'active green' : ''} 
          onClick={() => setFilter('green')}
        >
          🟢 Низкий
        </button>
        <button 
          className={filter === 'yellow' ? 'active yellow' : ''} 
          onClick={() => setFilter('yellow')}
        >
          🟡 Средний
        </button>
        <button 
          className={filter === 'red' ? 'active red' : ''} 
          onClick={() => setFilter('red')}
        >
          🔴 Высокий
        </button>
      </div>

      {/* Таблица клиентов */}
      <div className="table-container">
        <table className="clients-table">
          <thead>
            <tr>
              <th>Клиент</th>
              <th>Тип кредита</th>
              <th>Сумма</th>
              <th>Срок (мес)</th>
              <th>Риск-менеджер</th>
              <th>Уровень</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {filteredClients.length > 0 ? (
              filteredClients.map(client => {
                const credit = client.Credits?.[0];
                const levelStyle = getLevelStyle(client.debtLoad);
                
                return (
                  <tr key={client.id}>
                    <td className="client-name">
                      <strong>{client.firstName} {client.lastName}</strong>
                      <br />
                      <small>{client.email}</small>
                    </td>
                    <td>
                      {credit?.type === 'consumer' && '🛒 Потребительский'}
                      {credit?.type === 'mortgage' && '🏠 Ипотека'}
                      {credit?.type === 'auto' && '🚗 Авто'}
                      {credit?.type === 'creditLine' && '💳 Кредитная линия'}
                    </td>
                    <td>{formatAmount(credit?.amount)}</td>
                    <td>{credit?.term || '-'}</td>
                    <td>
                      {credit?.RiskManager 
                        ? `${credit.RiskManager.firstName} ${credit.RiskManager.lastName}`
                        : 'Не назначен'}
                    </td>
                    <td>
                      <span 
                        className="level-badge"
                        style={{
                          backgroundColor: levelStyle.bg,
                          color: levelStyle.color,
                          borderColor: levelStyle.border
                        }}
                      >
                        {client.debtLoad === 'green' && '🟢 Низкий'}
                        {client.debtLoad === 'yellow' && '🟡 Средний'}
                        {client.debtLoad === 'red' && '🔴 Высокий'}
                      </span>
                    </td>
                    <td>
                      <Link 
                        to={`/client/${client.id}`} 
                        className="details-link"
                      >
                        Подробнее →
                      </Link>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="7" className="no-data">
                  😕 Клиенты не найдены
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SecurityDashboard;