import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { transactionApi } from '../api/transactionApi';
import { categoryApi } from '../api/categoryApi';
import './TransactionsPage.css';

const IncomesPage = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.roleId === 1;
  const [incomes, setIncomes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIncomeId, setSelectedIncomeId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Форма добавления
  const [incomeName, setIncomeName] = useState('');
  const [incomeAmount, setIncomeAmount] = useState('');
  const [incomeDate, setIncomeDate] = useState('');
  const [incomeCategoryId, setIncomeCategoryId] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const [incomesData, categoriesData] = await Promise.all([
        transactionApi.getIncomes(),
        categoryApi.getCategories(),
      ]);
      setIncomes(incomesData);
      // Фильтруем только категории типа "income"
      const incomeCategories = categoriesData.filter(cat => cat.type === 'income');
      setCategories(incomeCategories);
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
      setError('Не удалось загрузить данные');
    } finally {
      setLoading(false);
    }
  };

  const handleAddIncome = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!incomeName.trim()) {
      setError('Введите название дохода');
      return;
    }

    const amount = parseFloat(incomeAmount);
    if (!amount || amount <= 0) {
      setError('Введите корректную сумму');
      return;
    }

    if (!incomeDate) {
      setError('Выберите дату');
      return;
    }

    if (!incomeCategoryId) {
      setError('Выберите категорию');
      return;
    }

    try {
      if (isEditMode && selectedIncomeId) {
        await transactionApi.updateIncome(selectedIncomeId, {
          name: incomeName.trim(),
          amount: amount,
          date: incomeDate,
          categoryId: parseInt(incomeCategoryId),
        });
        setSuccess('Доход успешно обновлен');
      } else {
        await transactionApi.createIncome({
          name: incomeName.trim(),
          amount: amount,
          date: incomeDate,
          categoryId: parseInt(incomeCategoryId),
        });
        setSuccess('Доход успешно добавлен');
      }
      setShowAddModal(false);
      setIsEditMode(false);
      setIncomeName('');
      setIncomeAmount('');
      setIncomeDate('');
      setIncomeCategoryId('');
      setSelectedIncomeId(null);
      loadData();
    } catch (error) {
      console.error('Ошибка сохранения дохода:', error);
      setError(error.response?.data?.message || 'Не удалось сохранить доход');
    }
  };

  const handleEditIncome = () => {
    if (!selectedIncomeId) {
      alert('Выберите доход для редактирования');
      return;
    }

    const income = incomes.find(i => i.id === selectedIncomeId);
    if (!income) {
      alert('Доход не найден');
      return;
    }

    // Форматируем дату для input type="date" (YYYY-MM-DD)
    const dateValue = income.date ? income.date.split('T')[0] : '';

    setIncomeName(income.name);
    setIncomeAmount(income.amount.toString());
    setIncomeDate(dateValue);
    setIncomeCategoryId(income.categoryId.toString());
    setIsEditMode(true);
    setShowAddModal(true);
    setError('');
    setSuccess('');
  };

  const handleDeleteIncome = async () => {
    if (!selectedIncomeId) {
      alert('Выберите доход для удаления');
      return;
    }

    if (!window.confirm('Вы уверены, что хотите удалить этот доход?')) {
      return;
    }

    try {
      await transactionApi.deleteIncome(selectedIncomeId);
      setSelectedIncomeId(null);
      setSuccess('Доход успешно удален');
      loadData();
    } catch (error) {
      console.error('Ошибка удаления дохода:', error);
      alert(error.response?.data?.message || 'Не удалось удалить доход');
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
    <div className="transactions-page">
      <nav className="top-menu">
        <div className="menu-items">
          <a href="/" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/'); }}>Главная</a>
          <a href="/incomes" className="menu-item active" onClick={(e) => { e.preventDefault(); navigate('/incomes'); }}>Доходы</a>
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

      <div className="transactions-content">
        <h1>Доходы</h1>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <div className="transactions-layout">
          <div className="transactions-table-container">
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>Название</th>
                  <th>Сумма</th>
                  <th>Дата</th>
                  <th>Категория</th>
                </tr>
              </thead>
              <tbody>
                {incomes.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="empty-message">
                      Нет доходов. Добавьте первый доход.
                    </td>
                  </tr>
                ) : (
                  incomes.map((income) => (
                    <tr
                      key={income.id}
                      onClick={() => setSelectedIncomeId(selectedIncomeId === income.id ? null : income.id)}
                      className={selectedIncomeId === income.id ? 'selected' : ''}
                    >
                      <td>{income.name}</td>
                      <td>{formatCurrency(income.amount)}</td>
                      <td>{formatDate(income.date)}</td>
                      <td>{income.categoryName}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="transactions-actions">
            <button
              className="edit-button"
              onClick={handleEditIncome}
              disabled={!selectedIncomeId}
            >
              Редактировать
            </button>
            <button
              className="delete-button"
              onClick={handleDeleteIncome}
              disabled={!selectedIncomeId}
            >
              Удалить
            </button>
          </div>
        </div>

        <div className="add-transaction-section">
          <button className="add-button" onClick={() => {
            setIsEditMode(false);
            setIncomeName('');
            setIncomeAmount('');
            setIncomeDate('');
            setIncomeCategoryId('');
            setShowAddModal(true);
            setError('');
            setSuccess('');
          }}>
            Добавить доход
          </button>
        </div>
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{isEditMode ? 'Редактировать доход' : 'Добавить доход'}</h2>
              <button className="close-button" onClick={() => {
                setShowAddModal(false);
                setIsEditMode(false);
                setIncomeName('');
                setIncomeAmount('');
                setIncomeDate('');
                setIncomeCategoryId('');
              }}>
                ×
              </button>
            </div>
            <form onSubmit={handleAddIncome}>
              {error && <div className="error-message">{error}</div>}
              <div className="form-group">
                <label htmlFor="incomeName">Название</label>
                <input
                  type="text"
                  id="incomeName"
                  value={incomeName}
                  onChange={(e) => setIncomeName(e.target.value)}
                  required
                  placeholder="Введите название дохода"
                />
              </div>
              <div className="form-group">
                <label htmlFor="incomeAmount">Сумма</label>
                <input
                  type="number"
                  id="incomeAmount"
                  value={incomeAmount}
                  onChange={(e) => setIncomeAmount(e.target.value)}
                  required
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                />
              </div>
              <div className="form-group">
                <label htmlFor="incomeDate">Дата</label>
                <input
                  type="date"
                  id="incomeDate"
                  value={incomeDate}
                  onChange={(e) => setIncomeDate(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="incomeCategory">Категория</label>
                <select
                  id="incomeCategory"
                  value={incomeCategoryId}
                  onChange={(e) => setIncomeCategoryId(e.target.value)}
                  required
                >
                  <option value="">Выберите категорию</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-button" onClick={() => {
                  setShowAddModal(false);
                  setIsEditMode(false);
                  setIncomeName('');
                  setIncomeAmount('');
                  setIncomeDate('');
                  setIncomeCategoryId('');
                }}>
                  Отмена
                </button>
                <button type="submit" className="submit-button">
                  {isEditMode ? 'Сохранить' : 'Добавить'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default IncomesPage;

