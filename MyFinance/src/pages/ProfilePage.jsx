import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileApi } from '../api/profileApi';
import './ProfilePage.css';

const ProfilePage = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Форма редактирования профиля
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [gender, setGender] = useState('');

  // Форма изменения пароля
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await profileApi.getProfile();
      setProfile(data);
      setFirstName(data.firstName || '');
      setLastName(data.lastName || '');
      setBirthDate(data.birthDate || '');
      setPhoneNumber(data.phoneNumber || '');
      setAddress(data.address || '');
      setGender(data.gender || '');
    } catch (error) {
      console.error('Ошибка загрузки профиля:', error);
      setError('Не удалось загрузить профиль');
    } finally {
      setLoading(false);
    }
  };

  const handleEditProfile = () => {
    setIsEditing(true);
    setError('');
    setSuccess('');
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setError('');
    setSuccess('');
    // Восстанавливаем исходные значения
    if (profile) {
      setFirstName(profile.firstName || '');
      setLastName(profile.lastName || '');
      setBirthDate(profile.birthDate || '');
      setPhoneNumber(profile.phoneNumber || '');
      setAddress(profile.address || '');
      setGender(profile.gender || '');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Валидация длины полей
    if (firstName && firstName.length > 50) {
      setError('Имя не должно превышать 50 символов');
      return;
    }
    if (lastName && lastName.length > 50) {
      setError('Фамилия не должна превышать 50 символов');
      return;
    }
    if (phoneNumber && phoneNumber.length > 20) {
      setError('Номер телефона не должен превышать 20 символов');
      return;
    }
    if (address && address.length > 255) {
      setError('Адрес не должен превышать 255 символов');
      return;
    }
    if (gender && gender.length > 20) {
      setError('Пол не должен превышать 20 символов');
      return;
    }

    try {
      const updatedProfile = await profileApi.updateProfile({
        firstName: firstName.trim() || null,
        lastName: lastName.trim() || null,
        birthDate: birthDate || null,
        phoneNumber: phoneNumber.trim() || null,
        address: address.trim() || null,
        gender: gender.trim() || null,
      });

      setProfile(updatedProfile);
      setIsEditing(false);
      setSuccess('Профиль успешно обновлен');
    } catch (error) {
      console.error('Ошибка обновления профиля:', error);
      const errorMessage = error.response?.data?.message || error.response?.data || 'Не удалось обновить профиль';
      setError(errorMessage);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!oldPassword || !newPassword || !confirmPassword) {
      setError('Заполните все поля');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Новый пароль и подтверждение не совпадают');
      return;
    }

    if (newPassword.length < 6) {
      setError('Пароль должен содержать минимум 6 символов');
      return;
    }

    try {
      await profileApi.changePassword(oldPassword, newPassword, confirmPassword);
      setSuccess('Пароль успешно изменен');
      setIsChangingPassword(false);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      console.error('Ошибка изменения пароля:', error);
      setError(error.response?.data?.message || 'Не удалось изменить пароль');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  if (!profile) {
    return <div className="error-message">Профиль не найден</div>;
  }

  return (
    <div className="profile-page">
      <nav className="top-menu">
        <div className="menu-items">
          <a href="/" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/'); }}>Главная</a>
          <a href="/incomes" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/incomes'); }}>Доходы</a>
          <a href="/expenses" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/expenses'); }}>Расходы</a>
          <a href="/categories" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/categories'); }}>Категории</a>
          <a href="/family" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/family'); }}>Семья</a>
          <a href="#" className="menu-item">Отчет</a>
          <a href="/profile" className="menu-item active" onClick={(e) => { e.preventDefault(); navigate('/profile'); }}>Личный кабинет</a>
        </div>
        <button className="logout-button" onClick={logout}>
          Выйти
        </button>
      </nav>

      <div className="profile-content">
        <h1>Личный кабинет</h1>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        {!isEditing ? (
          <div className="profile-view">
            <div className="profile-section">
              <h2>Личная информация</h2>
              <div className="profile-info">
                <div className="info-row">
                  <span className="info-label">Логин:</span>
                  <span className="info-value">{profile.login}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Имя:</span>
                  <span className="info-value">{profile.firstName || '-'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Фамилия:</span>
                  <span className="info-value">{profile.lastName || '-'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Дата рождения:</span>
                  <span className="info-value">{profile.birthDate ? formatDate(profile.birthDate) : '-'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Телефон:</span>
                  <span className="info-value">{profile.phoneNumber || '-'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Адрес:</span>
                  <span className="info-value">{profile.address || '-'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Пол:</span>
                  <span className="info-value">{profile.gender || '-'}</span>
                </div>
              </div>
              <button className="edit-button" onClick={handleEditProfile}>
                Редактировать
              </button>
            </div>
          </div>
        ) : (
          <div className="profile-edit">
            <form onSubmit={handleSaveProfile}>
              <h2>Редактирование профиля</h2>
              <div className="form-group">
                <label htmlFor="firstName">Имя</label>
                <input
                  type="text"
                  id="firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Введите имя"
                  maxLength={50}
                />
              </div>
              <div className="form-group">
                <label htmlFor="lastName">Фамилия</label>
                <input
                  type="text"
                  id="lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Введите фамилию"
                  maxLength={50}
                />
              </div>
              <div className="form-group">
                <label htmlFor="birthDate">Дата рождения</label>
                <input
                  type="date"
                  id="birthDate"
                  value={formatDate(birthDate)}
                  onChange={(e) => setBirthDate(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="phoneNumber">Телефон</label>
                <input
                  type="tel"
                  id="phoneNumber"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="Введите номер телефона"
                />
              </div>
              <div className="form-group">
                <label htmlFor="address">Адрес</label>
                <input
                  type="text"
                  id="address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Введите адрес"
                />
              </div>
              <div className="form-group">
                <label htmlFor="gender">Пол</label>
                <select
                  id="gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                >
                  <option value="">Не указан</option>
                  <option value="Мужской">Мужской</option>
                  <option value="Женский">Женский</option>
                </select>
              </div>
              <div className="form-actions">
                <button type="button" className="cancel-button" onClick={handleCancelEdit}>
                  Отмена
                </button>
                <button type="submit" className="save-button">
                  Сохранить
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="password-section">
          <h2>Изменение пароля</h2>
          {!isChangingPassword ? (
            <button className="change-password-button" onClick={() => setIsChangingPassword(true)}>
              Изменить пароль
            </button>
          ) : (
            <form onSubmit={handleChangePassword} className="password-form">
              <div className="form-group">
                <label htmlFor="oldPassword">Старый пароль</label>
                <input
                  type="password"
                  id="oldPassword"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  required
                  placeholder="Введите старый пароль"
                />
              </div>
              <div className="form-group">
                <label htmlFor="newPassword">Новый пароль</label>
                <input
                  type="password"
                  id="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength="6"
                  placeholder="Введите новый пароль"
                />
              </div>
              <div className="form-group">
                <label htmlFor="confirmPassword">Подтвердите новый пароль</label>
                <input
                  type="password"
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength="6"
                  placeholder="Повторите новый пароль"
                />
              </div>
              <div className="form-actions">
                <button type="button" className="cancel-button" onClick={() => {
                  setIsChangingPassword(false);
                  setOldPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                  setError('');
                }}>
                  Отмена
                </button>
                <button type="submit" className="save-button">
                  Изменить пароль
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

