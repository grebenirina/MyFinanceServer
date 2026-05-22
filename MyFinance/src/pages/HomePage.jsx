import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { transactionApi } from '../api/transactionApi';
import './HomePage.css';

const HomePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.roleId === 1;
  const [statistics, setStatistics] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [stats, expenses, incomes] = await Promise.all([
        transactionApi.getStatistics(),
        transactionApi.getExpenses(),
        transactionApi.getIncomes(),
      ]);

      setStatistics(stats);
      
      // Объединяем доходы и расходы в одну таблицу
      const allTransactions = [
        ...expenses.map(exp => ({ ...exp, type: 'expense' })),
        ...incomes.map(inc => ({ ...inc, type: 'income' })),
      ].sort((a, b) => new Date(b.date) - new Date(a.date));

      setTransactions(allTransactions);
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'BYN',
    }).format(amount);
  };

  const getProgressPercentage = () => {
    if (!statistics || !statistics.plannedExpense || statistics.plannedExpense === 0) {
      return 0;
    }
    // Процент = (потраченные деньги / планируемый расход) * 100
    return Math.min((statistics.totalExpense / statistics.plannedExpense) * 100, 100);
  };

  const getUserName = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    return user?.login || 'Пользователь';
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="home-page">
      <nav className="top-menu">
        <div className="menu-items">
          <a href="/" className="menu-item active" onClick={(e) => { e.preventDefault(); navigate('/'); }}>Главная</a>
          <a href="/incomes" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/incomes'); }}>Доходы</a>
          <a href="/expenses" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/expenses'); }}>Расходы</a>
          <a href="/categories" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/categories'); }}>Категории</a>
          <a href="/family" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/family'); }}>Семья</a>
          <a href="/report" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/report'); }}>Отчет</a>
          {isAdmin && (
            <a href="/users" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/users'); }}>Пользователи</a>
          )}
          <a href="/profile" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/profile'); }}>Личный кабинет</a>
        </div>
        <button className="logout-button" onClick={logout}>
          Выйти
        </button>
      </nav>

      <div className="main-content">
        <div className="welcome-section">
          <h1>Добро пожаловать, {getUserName()}!</h1>
        </div>

        <div className="content-layout">
          <div className="left-section">
            <div className="progress-section">
              <h3>Прогресс расходов за период</h3>
              <div className="progress-bar-container">
                <div 
                  className="progress-bar" 
                  style={{ width: `${getProgressPercentage()}%` }}
                >
                  <span className="progress-text">
                    {getProgressPercentage().toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="progress-info">
                <span>
                  Потрачено: {formatCurrency(statistics?.totalExpense || 0)}
                </span>
                {statistics?.budgetRemaining !== undefined && statistics.budgetRemaining !== 0 && (
                  <span>
                    Осталось: {formatCurrency(statistics.budgetRemaining)}
                  </span>
                )}
              </div>
            </div>

            <div className="transactions-section">
              <h3>Транзакции семьи</h3>
              <div className="table-container">
                <table className="transactions-table">
                  <thead>
                    <tr>
                      <th>Владелец</th>
                      <th>Сумма</th>
                      <th>Дата</th>
                      <th>Категория</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="empty-message">
                          Нет транзакций
                        </td>
                      </tr>
                    ) : (
                      transactions.map((transaction) => (
                        <tr key={`${transaction.type}-${transaction.id}`}>
                          <td>
                            {transaction.ownerFirstName && transaction.ownerLastName
                              ? `${transaction.ownerFirstName} ${transaction.ownerLastName}`
                              : transaction.ownerLogin || 'Неизвестно'}
                          </td>
                          <td className={transaction.type === 'income' ? 'income-amount' : 'expense-amount'}>
                            {transaction.type === 'income' ? '+' : '-'}
                            {formatCurrency(transaction.amount)}
                          </td>
                          <td>{formatDate(transaction.date)}</td>
                          <td>{transaction.categoryName || 'Без категории'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="right-section">
            <div className="stat-card income-card">
              <h4>Доход за период</h4>
              <div className="stat-amount income">
                {formatCurrency(statistics?.totalIncome || 0)}
              </div>
            </div>

            <div className="stat-card expense-card">
              <h4>Расход за период</h4>
              <div className="stat-amount expense">
                {formatCurrency(statistics?.totalExpense || 0)}
              </div>
            </div>

            {statistics?.balance !== undefined && (
              <div className="stat-card balance-card">
                <h4>Баланс</h4>
                <div className={`stat-amount ${statistics.balance >= 0 ? 'income' : 'expense'}`}>
                  {formatCurrency(statistics.balance)}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;

