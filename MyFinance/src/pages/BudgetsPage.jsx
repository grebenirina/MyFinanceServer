import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { budgetApi } from '../api/budgetApi';
import './BudgetsPage.css';

const BudgetsPage = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentBudget, setCurrentBudget] = useState(null);
  const [budgetName, setBudgetName] = useState('');
  const [targetIncome, setTargetIncome] = useState('');
  const [targetExpense, setTargetExpense] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadBudgets();
  }, []);

  const loadBudgets = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await budgetApi.getAllBudgets();
      setBudgets(data);
      
      // Находим текущий бюджет
      const today = new Date();
      const current = data.find(budget => {
        const start = new Date(budget.startDate);
        const end = new Date(budget.endDate);
        return today >= start && today <= end;
      });
      setCurrentBudget(current);
    } catch (error) {
      console.error('Ошибка загрузки бюджетов:', error);
      setError('Не удалось загрузить бюджеты');
    } finally {
      setLoading(false);
    }
  };

  const handleEditBudget = () => {
    if (!currentBudget) {
      alert('Текущий бюджет не найден');
      return;
    }

    setBudgetName(currentBudget.name);
    setTargetIncome(currentBudget.targetIncome?.toString() || '0');
    setTargetExpense(currentBudget.targetExpense?.toString() || '0');
    setShowEditModal(true);
    setError('');
  };

  const handleUpdateBudget = async (e) => {
    e.preventDefault();
    setError('');

    if (!budgetName.trim()) {
      setError('Введите название бюджета');
      return;
    }

    const income = parseFloat(targetIncome) || 0;
    const expense = parseFloat(targetExpense) || 0;

    if (income < 0 || expense < 0) {
      setError('Значения не могут быть отрицательными');
      return;
    }

    try {
      await budgetApi.updateCurrentBudget(budgetName.trim(), income, expense);
      setShowEditModal(false);
      loadBudgets();
    } catch (error) {
      console.error('Ошибка обновления бюджета:', error);
      setError(error.response?.data?.message || 'Не удалось обновить бюджет');
    }
  };

  const getBudgetStatus = (budget) => {
    const incomeMet = budget.currentIncome >= budget.targetIncome;
    const expenseExceeded = budget.currentExpense > budget.targetExpense;

    if (incomeMet && !expenseExceeded) {
      return 'success'; // Зеленый
    } else if (!incomeMet) {
      return 'warning'; // Желтый
    } else {
      return 'danger'; // Красный
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'BYN',
      minimumFractionDigits: 2,
    }).format(amount || 0);
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="budgets-page">
      <nav className="top-menu">
        <div className="menu-items">
          <a href="/" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/'); }}>Главная</a>
          <a href="/incomes" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/incomes'); }}>Доходы</a>
          <a href="/expenses" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/expenses'); }}>Расходы</a>
          <a href="/categories" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/categories'); }}>Категории</a>
          <a href="/family" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/family'); }}>Семья</a>
          <a href="#" className="menu-item">Отчет</a>
          <a href="/profile" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/profile'); }}>Личный кабинет</a>
        </div>
        <button className="logout-button" onClick={logout}>
          Выйти
        </button>
      </nav>

      <div className="budgets-content">
        <h1>Бюджеты семьи</h1>

        {error && <div className="error-message">{error}</div>}

        <div className="budgets-table-container">
          <table className="budgets-table">
            <thead>
              <tr>
                <th>Название</th>
                <th>Начало</th>
                <th>Конец</th>
                <th>Целевой доход</th>
                <th>Целевой расход</th>
                <th>Итоговый доход</th>
                <th>Итоговый расход</th>
              </tr>
            </thead>
            <tbody>
              {budgets.length === 0 ? (
                <tr>
                  <td colSpan="7" className="empty-message">
                    Нет бюджетов
                  </td>
                </tr>
              ) : (
                budgets.map((budget) => {
                  const status = getBudgetStatus(budget);
                  return (
                    <tr key={budget.id} className={`budget-row ${status}`}>
                      <td>{budget.name}</td>
                      <td>{formatDate(budget.startDate)}</td>
                      <td>{formatDate(budget.endDate)}</td>
                      <td>{formatCurrency(budget.targetIncome)}</td>
                      <td>{formatCurrency(budget.targetExpense)}</td>
                      <td>{formatCurrency(budget.currentIncome)}</td>
                      <td>{formatCurrency(budget.currentExpense)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {currentBudget && (
          <div className="edit-budget-section">
            <button className="edit-budget-button" onClick={handleEditBudget}>
              Редактировать текущий бюджет
            </button>
          </div>
        )}
      </div>

      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Редактировать бюджет</h2>
              <button className="close-button" onClick={() => setShowEditModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleUpdateBudget}>
              {error && <div className="error-message">{error}</div>}
              <div className="form-group">
                <label htmlFor="budgetName">Название бюджета</label>
                <input
                  type="text"
                  id="budgetName"
                  value={budgetName}
                  onChange={(e) => setBudgetName(e.target.value)}
                  required
                  placeholder="Введите название бюджета"
                />
              </div>
              <div className="form-group">
                <label htmlFor="targetIncome">Целевой доход</label>
                <input
                  type="number"
                  id="targetIncome"
                  value={targetIncome}
                  onChange={(e) => setTargetIncome(e.target.value)}
                  required
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                />
              </div>
              <div className="form-group">
                <label htmlFor="targetExpense">Целевой расход</label>
                <input
                  type="number"
                  id="targetExpense"
                  value={targetExpense}
                  onChange={(e) => setTargetExpense(e.target.value)}
                  required
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-button" onClick={() => setShowEditModal(false)}>
                  Отмена
                </button>
                <button type="submit" className="submit-button">
                  Сохранить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetsPage;

