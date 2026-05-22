import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { categoryApi } from '../api/categoryApi';
import './CategoriesPage.css';

const CategoriesPage = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.roleId === 1;
  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: 'expense',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await categoryApi.getCategories();
      setCategories(data);
    } catch (error) {
      console.error('Ошибка загрузки категорий:', error);
      setError('Не удалось загрузить категории');
    } finally {
      setLoading(false);
    }
  };

  const handleRowClick = (categoryId) => {
    setSelectedCategoryId(selectedCategoryId === categoryId ? null : categoryId);
  };

  const handleDelete = async () => {
    if (!selectedCategoryId) {
      alert('Выберите категорию для удаления');
      return;
    }

    if (!window.confirm('Вы уверены, что хотите удалить эту категорию?')) {
      return;
    }

    try {
      await categoryApi.deleteCategory(selectedCategoryId);
      setSelectedCategoryId(null);
      loadCategories();
    } catch (error) {
      console.error('Ошибка удаления категории:', error);
      alert('Не удалось удалить категорию');
    }
  };

  const handleOpenModal = () => {
    setIsEditMode(false);
    setFormData({ name: '', type: 'expense' });
    setShowModal(true);
    setError('');
  };

  const handleEditCategory = () => {
    if (!selectedCategoryId) {
      alert('Выберите категорию для редактирования');
      return;
    }

    const category = categories.find(c => c.id === selectedCategoryId);
    if (!category) {
      alert('Категория не найдена');
      return;
    }

    setFormData({
      name: category.name,
      type: category.type,
    });
    setIsEditMode(true);
    setShowModal(true);
    setError('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setIsEditMode(false);
    setFormData({ name: '', type: 'expense' });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('Введите название категории');
      return;
    }

    try {
      if (isEditMode && selectedCategoryId) {
        await categoryApi.updateCategory(selectedCategoryId, formData);
      } else {
        await categoryApi.createCategory(formData);
      }
      handleCloseModal();
      setSelectedCategoryId(null);
      loadCategories();
    } catch (error) {
      console.error('Ошибка сохранения категории:', error);
      setError(error.response?.data?.message || 'Не удалось сохранить категорию');
    }
  };

  const getTypeLabel = (type) => {
    return type === 'expense' ? 'Расходы' : 'Доходы';
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="categories-page">
      <nav className="top-menu">
        <div className="menu-items">
          <a href="/" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/'); }}>Главная</a>
          <a href="/incomes" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/incomes'); }}>Доходы</a>
          <a href="/expenses" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/expenses'); }}>Расходы</a>
          <a href="/categories" className="menu-item active" onClick={(e) => { e.preventDefault(); navigate('/categories'); }}>Категории</a>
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

      <div className="categories-header">
        <h1>Ваши категории</h1>
        <div className="header-actions">
          <button className="add-button" onClick={handleOpenModal}>
            Добавить категорию
          </button>
          <button
            className="edit-button"
            onClick={handleEditCategory}
            disabled={!selectedCategoryId}
          >
            Редактировать
          </button>
          <button
            className="delete-button"
            onClick={handleDelete}
            disabled={!selectedCategoryId}
          >
            Удалить выбранную
          </button>
        </div>
      </div>

      <div className="categories-table-container">
        <table className="categories-table">
          <thead>
            <tr>
              <th>Название</th>
              <th>Тип</th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td colSpan="2" className="empty-message">
                  Нет категорий. Добавьте первую категорию.
                </td>
              </tr>
            ) : (
              categories.map((category) => (
                <tr
                  key={category.id}
                  onClick={() => handleRowClick(category.id)}
                  className={selectedCategoryId === category.id ? 'selected' : ''}
                >
                  <td>{category.name}</td>
                  <td>{getTypeLabel(category.type)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{isEditMode ? 'Редактировать категорию' : 'Добавить категорию'}</h2>
              <button className="close-button" onClick={handleCloseModal}>
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              {error && <div className="error-message">{error}</div>}
              
              <div className="form-group">
                <label htmlFor="name">Название категории</label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="Введите название"
                />
              </div>

              <div className="form-group">
                <label>Тип категории</label>
                <div className="radio-group">
                  <label className="radio-label">
                    <input
                      type="radio"
                      name="type"
                      value="expense"
                      checked={formData.type === 'expense'}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    />
                    <span>Расходы</span>
                  </label>
                  <label className="radio-label">
                    <input
                      type="radio"
                      name="type"
                      value="income"
                      checked={formData.type === 'income'}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    />
                    <span>Доходы</span>
                  </label>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-button" onClick={handleCloseModal}>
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

export default CategoriesPage;

