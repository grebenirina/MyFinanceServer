import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { transactionApi } from '../api/transactionApi';
import { categoryApi } from '../api/categoryApi';
import './TransactionsPage.css';

const ExpensesPage = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.roleId === 1;
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedExpenseId, setSelectedExpenseId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Форма добавления
  const [expenseName, setExpenseName] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState('');
  const [expenseCategoryId, setExpenseCategoryId] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const [expensesData, categoriesData] = await Promise.all([
        transactionApi.getExpenses(),
        categoryApi.getCategories(),
      ]);
      setExpenses(expensesData);
      // Фильтруем только категории типа "expense"
      const expenseCategories = categoriesData.filter(cat => cat.type === 'expense');
      setCategories(expenseCategories);
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
      setError('Не удалось загрузить данные');
    } finally {
      setLoading(false);
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!expenseName.trim()) {
      setError('Введите название расхода');
      return;
    }

    const amount = parseFloat(expenseAmount);
    if (!amount || amount <= 0) {
      setError('Введите корректную сумму');
      return;
    }

    if (!expenseDate) {
      setError('Выберите дату');
      return;
    }

    if (!expenseCategoryId) {
      setError('Выберите категорию');
      return;
    }

    try {
      if (isEditMode && selectedExpenseId) {
        await transactionApi.updateExpense(selectedExpenseId, {
          name: expenseName.trim(),
          amount: amount,
          date: expenseDate,
          categoryId: parseInt(expenseCategoryId),
        });
        setSuccess('Расход успешно обновлен');
      } else {
        await transactionApi.createExpense({
          name: expenseName.trim(),
          amount: amount,
          date: expenseDate,
          categoryId: parseInt(expenseCategoryId),
        });
        setSuccess('Расход успешно добавлен');
      }
      setShowAddModal(false);
      setIsEditMode(false);
      setExpenseName('');
      setExpenseAmount('');
      setExpenseDate('');
      setExpenseCategoryId('');
      setSelectedExpenseId(null);
      loadData();
    } catch (error) {
      console.error('Ошибка сохранения расхода:', error);
      setError(error.response?.data?.message || 'Не удалось сохранить расход');
    }
  };

  const handleEditExpense = () => {
    if (!selectedExpenseId) {
      alert('Выберите расход для редактирования');
      return;
    }

    const expense = expenses.find(e => e.id === selectedExpenseId);
    if (!expense) {
      alert('Расход не найден');
      return;
    }

    // Форматируем дату для input type="date" (YYYY-MM-DD)
    const dateValue = expense.date ? expense.date.split('T')[0] : '';

    setExpenseName(expense.name);
    setExpenseAmount(expense.amount.toString());
    setExpenseDate(dateValue);
    setExpenseCategoryId(expense.categoryId.toString());
    setIsEditMode(true);
    setShowAddModal(true);
    setError('');
    setSuccess('');
  };

  const handleDeleteExpense = async () => {
    if (!selectedExpenseId) {
      alert('Выберите расход для удаления');
      return;
    }

    if (!window.confirm('Вы уверены, что хотите удалить этот расход?')) {
      return;
    }

    try {
      await transactionApi.deleteExpense(selectedExpenseId);
      setSelectedExpenseId(null);
      setSuccess('Расход успешно удален');
      loadData();
    } catch (error) {
      console.error('Ошибка удаления расхода:', error);
      alert(error.response?.data?.message || 'Не удалось удалить расход');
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
          <a href="/incomes" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/incomes'); }}>Доходы</a>
          <a href="/expenses" className="menu-item active" onClick={(e) => { e.preventDefault(); navigate('/expenses'); }}>Расходы</a>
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
        <h1>Расходы</h1>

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
                {expenses.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="empty-message">
                      Нет расходов. Добавьте первый расход.
                    </td>
                  </tr>
                ) : (
                  expenses.map((expense) => (
                    <tr
                      key={expense.id}
                      onClick={() => setSelectedExpenseId(selectedExpenseId === expense.id ? null : expense.id)}
                      className={selectedExpenseId === expense.id ? 'selected' : ''}
                    >
                      <td>{expense.name}</td>
                      <td>{formatCurrency(expense.amount)}</td>
                      <td>{formatDate(expense.date)}</td>
                      <td>{expense.categoryName}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="transactions-actions">
            <button
              className="edit-button"
              onClick={handleEditExpense}
              disabled={!selectedExpenseId}
            >
              Редактировать
            </button>
            <button
              className="delete-button"
              onClick={handleDeleteExpense}
              disabled={!selectedExpenseId}
            >
              Удалить
            </button>
          </div>
        </div>

        <div className="add-transaction-section">
          <button className="add-button" onClick={() => {
            setIsEditMode(false);
            setExpenseName('');
            setExpenseAmount('');
            setExpenseDate('');
            setExpenseCategoryId('');
            setShowAddModal(true);
            setError('');
            setSuccess('');
          }}>
            Добавить расход
          </button>
        </div>
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{isEditMode ? 'Редактировать расход' : 'Добавить расход'}</h2>
              <button className="close-button" onClick={() => {
                setShowAddModal(false);
                setIsEditMode(false);
                setExpenseName('');
                setExpenseAmount('');
                setExpenseDate('');
                setExpenseCategoryId('');
              }}>
                ×
              </button>
            </div>
            <form onSubmit={handleAddExpense}>
              {error && <div className="error-message">{error}</div>}
              <div className="form-group">
                <label htmlFor="expenseName">Название</label>
                <input
                  type="text"
                  id="expenseName"
                  value={expenseName}
                  onChange={(e) => setExpenseName(e.target.value)}
                  required
                  placeholder="Введите название расхода"
                />
              </div>
              <div className="form-group">
                <label htmlFor="expenseAmount">Сумма</label>
                <input
                  type="number"
                  id="expenseAmount"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  required
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                />
              </div>
              <div className="form-group">
                <label htmlFor="expenseDate">Дата</label>
                <input
                  type="date"
                  id="expenseDate"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="expenseCategory">Категория</label>
                <select
                  id="expenseCategory"
                  value={expenseCategoryId}
                  onChange={(e) => setExpenseCategoryId(e.target.value)}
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
                  setExpenseName('');
                  setExpenseAmount('');
                  setExpenseDate('');
                  setExpenseCategoryId('');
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

export default ExpensesPage;

