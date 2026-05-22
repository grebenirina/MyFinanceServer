import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { reportApi } from '../api/reportApi';
import './ReportPage.css';

const ReportPage = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.roleId === 1;
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  
  const [periodType, setPeriodType] = useState('month'); // month, quarter, year, custom
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    // Устанавливаем даты по умолчанию (текущий месяц)
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    setStartDate(firstDay.toISOString().split('T')[0]);
    setEndDate(lastDay.toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    if (startDate && endDate) {
      generateReport();
    }
  }, [periodType]);

  const getPeriodDates = (type) => {
    const now = new Date();
    let start, end;

    switch (type) {
      case 'month':
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        break;
      case 'quarter':
        const quarter = Math.floor(now.getMonth() / 3);
        start = new Date(now.getFullYear(), quarter * 3, 1);
        end = new Date(now.getFullYear(), (quarter + 1) * 3, 0);
        break;
      case 'year':
        start = new Date(now.getFullYear(), 0, 1);
        end = new Date(now.getFullYear(), 11, 31);
        break;
      default:
        return { start: null, end: null };
    }

    return {
      start: start.toISOString().split('T')[0],
      end: end.toISOString().split('T')[0],
    };
  };

  const handlePeriodTypeChange = (type) => {
    setPeriodType(type);
    if (type !== 'custom') {
      const dates = getPeriodDates(type);
      setStartDate(dates.start);
      setEndDate(dates.end);
    }
  };

  const generateReport = async () => {
    if (!startDate || !endDate) {
      setError('Выберите период');
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      setError('Дата начала не может быть позже даты окончания');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const data = await reportApi.generateReport(startDate, endDate);
      setReport(data);
    } catch (error) {
      console.error('Ошибка генерации отчета:', error);
      setError(error.response?.data?.message || 'Не удалось сгенерировать отчет');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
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
      minimumFractionDigits: 2,
    }).format(amount || 0);
  };

  const calculateChange = (current, previous) => {
    if (!previous || previous === 0) return null;
    const change = ((current - previous) / previous) * 100;
    return change.toFixed(1);
  };

  return (
    <div className="report-page">
      <nav className="top-menu">
        <div className="menu-items">
          <a href="/" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/'); }}>Главная</a>
          <a href="/incomes" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/incomes'); }}>Доходы</a>
          <a href="/expenses" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/expenses'); }}>Расходы</a>
          <a href="/categories" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/categories'); }}>Категории</a>
          <a href="/family" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/family'); }}>Семья</a>
          <a href="/report" className="menu-item active" onClick={(e) => { e.preventDefault(); navigate('/report'); }}>Отчет</a>
          {isAdmin && (
            <a href="/users" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/users'); }}>Пользователи</a>
          )}
          <a href="/profile" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/profile'); }}>Личный кабинет</a>
        </div>
        <button className="logout-button" onClick={logout}>
          Выйти
        </button>
      </nav>

      <div className="report-content">
        <h1>Финансовый отчет</h1>

        <div className="report-controls">
          <div className="period-selector">
            <label>Период:</label>
            <div className="period-buttons">
              <button
                className={periodType === 'month' ? 'active' : ''}
                onClick={() => handlePeriodTypeChange('month')}
              >
                Месяц
              </button>
              <button
                className={periodType === 'quarter' ? 'active' : ''}
                onClick={() => handlePeriodTypeChange('quarter')}
              >
                Квартал
              </button>
              <button
                className={periodType === 'year' ? 'active' : ''}
                onClick={() => handlePeriodTypeChange('year')}
              >
                Год
              </button>
              <button
                className={periodType === 'custom' ? 'active' : ''}
                onClick={() => handlePeriodTypeChange('custom')}
              >
                Произвольный
              </button>
            </div>
          </div>

          <div className="date-inputs">
            <div className="date-input-group">
              <label htmlFor="startDate">С:</label>
              <input
                type="date"
                id="startDate"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                disabled={periodType !== 'custom'}
              />
            </div>
            <div className="date-input-group">
              <label htmlFor="endDate">По:</label>
              <input
                type="date"
                id="endDate"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                disabled={periodType !== 'custom'}
              />
            </div>
            <button className="generate-button" onClick={generateReport} disabled={loading}>
              {loading ? 'Загрузка...' : 'Сгенерировать отчет'}
            </button>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        {report && (
          <div className="report-results">
            <div className="report-header">
              <h2>
                Отчет за период: {formatDate(report.startDate)} - {formatDate(report.endDate)}
              </h2>
            </div>

            <div className="summary-cards">
              <div className="summary-card income-card">
                <h3>Доходы</h3>
                <div className="summary-amount">{formatCurrency(report.totalIncome)}</div>
                {report.previousPeriodIncome && report.previousPeriodIncome > 0 && (
                  <div className="summary-change">
                    {calculateChange(report.totalIncome, report.previousPeriodIncome) && (
                      <span className={report.totalIncome >= report.previousPeriodIncome ? 'positive' : 'negative'}>
                        {report.totalIncome >= report.previousPeriodIncome ? '↑' : '↓'} {Math.abs(calculateChange(report.totalIncome, report.previousPeriodIncome))}%
                      </span>
                    )}
                    <span className="previous-period">
                      Предыдущий период: {formatCurrency(report.previousPeriodIncome)}
                    </span>
                  </div>
                )}
              </div>

              <div className="summary-card expense-card">
                <h3>Расходы</h3>
                <div className="summary-amount">{formatCurrency(report.totalExpense)}</div>
                {report.previousPeriodExpense && report.previousPeriodExpense > 0 && (
                  <div className="summary-change">
                    {calculateChange(report.totalExpense, report.previousPeriodExpense) && (
                      <span className={report.totalExpense <= report.previousPeriodExpense ? 'positive' : 'negative'}>
                        {report.totalExpense <= report.previousPeriodExpense ? '↓' : '↑'} {Math.abs(calculateChange(report.totalExpense, report.previousPeriodExpense))}%
                      </span>
                    )}
                    <span className="previous-period">
                      Предыдущий период: {formatCurrency(report.previousPeriodExpense)}
                    </span>
                  </div>
                )}
              </div>

              <div className="summary-card balance-card">
                <h3>Баланс</h3>
                <div className={`summary-amount ${report.balance >= 0 ? 'positive' : 'negative'}`}>
                  {formatCurrency(report.balance)}
                </div>
                {report.previousPeriodBalance && report.previousPeriodBalance !== 0 && (
                  <div className="summary-change">
                    {calculateChange(report.balance, report.previousPeriodBalance) && (
                      <span className={report.balance >= report.previousPeriodBalance ? 'positive' : 'negative'}>
                        {report.balance >= report.previousPeriodBalance ? '↑' : '↓'} {Math.abs(calculateChange(report.balance, report.previousPeriodBalance))}%
                      </span>
                    )}
                    <span className="previous-period">
                      Предыдущий период: {formatCurrency(report.previousPeriodBalance)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="category-breakdown">
              <div className="category-section">
                <h3>Доходы по категориям</h3>
                {report.incomeByCategory && report.incomeByCategory.length > 0 ? (
                  <table className="category-table">
                    <thead>
                      <tr>
                        <th>Категория</th>
                        <th>Сумма</th>
                        <th>Транзакций</th>
                        <th>Доля</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.incomeByCategory.map((category) => (
                        <tr key={category.categoryId}>
                          <td>{category.categoryName}</td>
                          <td>{formatCurrency(category.totalAmount)}</td>
                          <td>{category.transactionCount}</td>
                          <td>
                            <div className="percentage-bar">
                              <div
                                className="percentage-fill"
                                style={{ width: `${category.percentage}%` }}
                              />
                              <span className="percentage-text">{category.percentage.toFixed(1)}%</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="empty-message">Нет доходов за выбранный период</p>
                )}
              </div>

              <div className="category-section">
                <h3>Расходы по категориям</h3>
                {report.expenseByCategory && report.expenseByCategory.length > 0 ? (
                  <table className="category-table">
                    <thead>
                      <tr>
                        <th>Категория</th>
                        <th>Сумма</th>
                        <th>Транзакций</th>
                        <th>Доля</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.expenseByCategory.map((category) => (
                        <tr key={category.categoryId}>
                          <td>{category.categoryName}</td>
                          <td>{formatCurrency(category.totalAmount)}</td>
                          <td>{category.transactionCount}</td>
                          <td>
                            <div className="percentage-bar">
                              <div
                                className="percentage-fill expense-fill"
                                style={{ width: `${category.percentage}%` }}
                              />
                              <span className="percentage-text">{category.percentage.toFixed(1)}%</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="empty-message">Нет расходов за выбранный период</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportPage;

