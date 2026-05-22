import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userApi } from '../api/userApi';
import './EditUserPage.css';

const EditUserPage = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    login: '',
    firstName: '',
    lastName: '',
    password: '',
    confirmPassword: '',
    roleId: 2,
    phoneNumber: '',
    address: '',
    gender: '',
    birthDate: '',
  });

  useEffect(() => {
    // Проверка прав администратора
    if (!user || user.roleId !== 1) {
      navigate('/');
      return;
    }
    loadUser();
  }, [id, user, navigate]);

  const loadUser = async () => {
    try {
      setLoading(true);
      setError('');
      const userData = await userApi.getUserById(parseInt(id));
      // Форматируем дату для input type="date" (YYYY-MM-DD)
      const birthDateValue = userData.birthDate ? userData.birthDate.split('T')[0] : '';
      
      setFormData({
        login: userData.login || '',
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        password: '',
        confirmPassword: '',
        roleId: userData.roleId || 2,
        phoneNumber: userData.phoneNumber || '',
        address: userData.address || '',
        gender: userData.gender || '',
        birthDate: birthDateValue,
      });
    } catch (error) {
      console.error('Ошибка загрузки пользователя:', error);
      setError('Не удалось загрузить данные пользователя');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.login.trim()) {
      setError('Введите логин');
      return;
    }

    if (!formData.firstName.trim()) {
      setError('Введите имя');
      return;
    }

    if (!formData.lastName.trim()) {
      setError('Введите фамилию');
      return;
    }

    // Если пароль указан, проверяем совпадение
    if (formData.password && formData.password !== formData.confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }

    try {
      setSaving(true);
      const updateData = {
        login: formData.login.trim(),
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        roleId: formData.roleId,
        phoneNumber: formData.phoneNumber.trim() || null,
        address: formData.address.trim() || null,
        gender: formData.gender.trim() || null,
        birthDate: formData.birthDate || null,
      };

      // Добавляем пароль только если он указан
      if (formData.password && formData.password.trim()) {
        updateData.password = formData.password;
      }

      await userApi.updateUser(parseInt(id), updateData);
      setSuccess('Пользователь успешно обновлен');
      setTimeout(() => {
        navigate('/users');
      }, 1500);
    } catch (error) {
      console.error('Ошибка обновления пользователя:', error);
      setError(error.response?.data?.message || 'Не удалось обновить пользователя');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="edit-user-page">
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

      <div className="edit-user-content">
        <h1>Редактирование пользователя</h1>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <form onSubmit={handleSubmit} className="edit-user-form">
          <div className="form-group">
            <label htmlFor="login">Логин</label>
            <input
              type="text"
              id="login"
              name="login"
              value={formData.login}
              onChange={handleChange}
              required
              placeholder="Введите логин"
            />
          </div>

          <div className="form-group">
            <label htmlFor="firstName">Имя</label>
            <input
              type="text"
              id="firstName"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              required
              placeholder="Введите имя"
            />
          </div>

          <div className="form-group">
            <label htmlFor="lastName">Фамилия</label>
            <input
              type="text"
              id="lastName"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              required
              placeholder="Введите фамилию"
            />
          </div>

          <div className="form-group">
            <label htmlFor="roleId">Роль</label>
            <select
              id="roleId"
              name="roleId"
              value={formData.roleId}
              onChange={handleChange}
            >
              <option value="1">Администратор</option>
              <option value="2">Пользователь</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="phoneNumber">Номер телефона</label>
            <input
              type="tel"
              id="phoneNumber"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="Введите номер телефона"
            />
          </div>

          <div className="form-group">
            <label htmlFor="address">Адрес</label>
            <input
              type="text"
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Введите адрес"
            />
          </div>

          <div className="form-group">
            <label htmlFor="gender">Пол</label>
            <select
              id="gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
            >
              <option value="">Не указан</option>
              <option value="Мужской">Мужской</option>
              <option value="Женский">Женский</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="birthDate">Дата рождения</label>
            <input
              type="date"
              id="birthDate"
              name="birthDate"
              value={formData.birthDate}
              onChange={handleChange}
            />
          </div>

          <div className="password-section">
            <h3>Изменение пароля (оставьте пустым, если не хотите менять)</h3>
            
            <div className="form-group">
              <label htmlFor="password">Новый пароль</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Введите новый пароль"
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Подтверждение пароля</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Подтвердите новый пароль"
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={() => navigate('/users')}
            >
              Отмена
            </button>
            <button
              type="submit"
              className="submit-button"
              disabled={saving}
            >
              {saving ? 'Сохранение...' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUserPage;

