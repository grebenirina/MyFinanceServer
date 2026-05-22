import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userApi } from '../api/userApi';
import './UsersPage.css';

const UsersPage = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [filter, setFilter] = useState('all'); // all, has_family, no_family
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Форма создания
  const [createForm, setCreateForm] = useState({
    login: '',
    password: '',
    firstName: '',
    lastName: '',
    roleId: 2, // По умолчанию USER
  });

  useEffect(() => {
    // Проверка прав администратора
    if (!user || user.roleId !== 1) {
      navigate('/');
      return;
    }
    
    // Debounce для поиска
    const timeoutId = setTimeout(() => {
      loadUsers();
    }, search ? 500 : 0); // Задержка 500ms при поиске, без задержки при фильтре

    return () => clearTimeout(timeoutId);
  }, [filter, search, user, navigate]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await userApi.getUsers(filter === 'all' ? null : filter, search || null);
      setUsers(data);
    } catch (error) {
      console.error('Ошибка загрузки пользователей:', error);
      setError('Не удалось загрузить пользователей');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!createForm.login.trim()) {
      setError('Введите логин');
      return;
    }

    if (!createForm.password.trim()) {
      setError('Введите пароль');
      return;
    }

    if (!createForm.firstName.trim()) {
      setError('Введите имя');
      return;
    }

    if (!createForm.lastName.trim()) {
      setError('Введите фамилию');
      return;
    }

    try {
      await userApi.createUser(createForm);
      setShowCreateModal(false);
      setCreateForm({ login: '', password: '', firstName: '', lastName: '', roleId: 2 });
      setSuccess('Пользователь успешно создан');
      loadUsers();
    } catch (error) {
      console.error('Ошибка создания пользователя:', error);
      setError(error.response?.data?.message || 'Не удалось создать пользователя');
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUserId) {
      alert('Выберите пользователя для удаления');
      return;
    }

    if (!window.confirm('Вы уверены, что хотите удалить этого пользователя?')) {
      return;
    }

    try {
      await userApi.deleteUser(selectedUserId);
      setSelectedUserId(null);
      setSuccess('Пользователь успешно удален');
      loadUsers();
    } catch (error) {
      console.error('Ошибка удаления пользователя:', error);
      alert(error.response?.data?.message || 'Не удалось удалить пользователя');
    }
  };

  const handleEditUser = () => {
    if (!selectedUserId) {
      alert('Выберите пользователя для редактирования');
      return;
    }
    navigate(`/users/${selectedUserId}/edit`);
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  const handleFilterChange = (e) => {
    setFilter(e.target.value);
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="users-page">
      <nav className="top-menu">
        <div className="menu-items">
          <a href="/" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/'); }}>Главная</a>
          <a href="/incomes" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/incomes'); }}>Доходы</a>
          <a href="/expenses" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/expenses'); }}>Расходы</a>
          <a href="/categories" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/categories'); }}>Категории</a>
          <a href="/family" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/family'); }}>Семья</a>
          <a href="/report" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/report'); }}>Отчет</a>
          <a href="/users" className="menu-item active" onClick={(e) => { e.preventDefault(); navigate('/users'); }}>Пользователи</a>
          <a href="/profile" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/profile'); }}>Личный кабинет</a>
        </div>
        <button className="logout-button" onClick={logout}>
          Выйти
        </button>
      </nav>

      <div className="users-content">
        <h1>Управление пользователями</h1>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <div className="users-controls">
          <div className="filter-group">
            <label htmlFor="filter">Фильтр:</label>
            <select id="filter" value={filter} onChange={handleFilterChange}>
              <option value="all">Все пользователи</option>
              <option value="has_family">Состоит в семье</option>
              <option value="no_family">Не состоит в семье</option>
            </select>
          </div>

          <div className="search-group">
            <label htmlFor="search">Поиск по логину:</label>
            <input
              type="text"
              id="search"
              value={search}
              onChange={handleSearchChange}
              placeholder="Введите логин..."
            />
          </div>

          <button className="add-button" onClick={() => {
            setShowCreateModal(true);
            setError('');
            setSuccess('');
          }}>
            Создать пользователя
          </button>
        </div>

        <div className="users-table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>Логин</th>
                <th>Имя</th>
                <th>Фамилия</th>
                <th>Семья</th>
                <th>Роль</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-message">
                    Пользователи не найдены
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr
                    key={user.id}
                    onClick={() => setSelectedUserId(selectedUserId === user.id ? null : user.id)}
                    className={selectedUserId === user.id ? 'selected' : ''}
                  >
                    <td>{user.login}</td>
                    <td>{user.firstName || '-'}</td>
                    <td>{user.lastName || '-'}</td>
                    <td>{user.familyName || 'Не состоит'}</td>
                    <td>{user.roleName || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="users-actions">
          <button
            className="edit-button"
            onClick={handleEditUser}
            disabled={!selectedUserId}
          >
            Редактировать
          </button>
          <button
            className="delete-button"
            onClick={handleDeleteUser}
            disabled={!selectedUserId}
          >
            Удалить
          </button>
        </div>
      </div>

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Создать пользователя</h2>
              <button className="close-button" onClick={() => setShowCreateModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleCreateUser}>
              {error && <div className="error-message">{error}</div>}
              <div className="form-group">
                <label htmlFor="createLogin">Логин</label>
                <input
                  type="text"
                  id="createLogin"
                  value={createForm.login}
                  onChange={(e) => setCreateForm({ ...createForm, login: e.target.value })}
                  required
                  placeholder="Введите логин"
                />
              </div>
              <div className="form-group">
                <label htmlFor="createPassword">Пароль</label>
                <input
                  type="password"
                  id="createPassword"
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  required
                  placeholder="Введите пароль"
                />
              </div>
              <div className="form-group">
                <label htmlFor="createFirstName">Имя</label>
                <input
                  type="text"
                  id="createFirstName"
                  value={createForm.firstName}
                  onChange={(e) => setCreateForm({ ...createForm, firstName: e.target.value })}
                  required
                  placeholder="Введите имя"
                />
              </div>
              <div className="form-group">
                <label htmlFor="createLastName">Фамилия</label>
                <input
                  type="text"
                  id="createLastName"
                  value={createForm.lastName}
                  onChange={(e) => setCreateForm({ ...createForm, lastName: e.target.value })}
                  required
                  placeholder="Введите фамилию"
                />
              </div>
              <div className="form-group">
                <label htmlFor="createRoleId">Роль</label>
                <select
                  id="createRoleId"
                  value={createForm.roleId}
                  onChange={(e) => setCreateForm({ ...createForm, roleId: parseInt(e.target.value) })}
                >
                  <option value="1">Администратор</option>
                  <option value="2">Пользователь</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-button" onClick={() => setShowCreateModal(false)}>
                  Отмена
                </button>
                <button type="submit" className="submit-button">
                  Создать
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersPage;

