import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { familyApi } from '../api/familyApi';
import './FamilyPage.css';

const FamilyPage = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [familyInfo, setFamilyInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [familyName, setFamilyName] = useState('');
  const [inviteLogin, setInviteLogin] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadFamilyInfo();
  }, []);

  const loadFamilyInfo = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await familyApi.getFamilyInfo();
      console.log('Family info loaded:', data);
      console.log('isHead value:', data.isHead, 'head value:', data.head);
      setFamilyInfo(data);
    } catch (error) {
      if (error.response?.status === 404) {
        setFamilyInfo(null);
      } else {
        console.error('Ошибка загрузки информации о семье:', error);
        setError('Не удалось загрузить информацию о семье');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFamily = async (e) => {
    e.preventDefault();
    setError('');

    if (!familyName.trim()) {
      setError('Введите название семьи');
      return;
    }

    try {
      await familyApi.createFamily(familyName.trim());
      setShowCreateModal(false);
      setFamilyName('');
      loadFamilyInfo();
    } catch (error) {
      console.error('Ошибка создания семьи:', error);
      setError(error.response?.data?.message || 'Не удалось создать семью');
    }
  };

  const handleInviteUser = async (e) => {
    e.preventDefault();
    setError('');

    if (!inviteLogin.trim()) {
      setError('Введите логин пользователя');
      return;
    }

    try {
      await familyApi.inviteUser(inviteLogin.trim());
      setShowInviteModal(false);
      setInviteLogin('');
      loadFamilyInfo();
    } catch (error) {
      console.error('Ошибка приглашения пользователя:', error);
      const errorMessage = error.response?.data?.message || error.response?.data || 'Не удалось пригласить пользователя';
      setError(errorMessage);
    }
  };

  const handleRemoveUser = async () => {
    if (!selectedUserId) {
      alert('Выберите пользователя для удаления');
      return;
    }

    if (!window.confirm('Вы уверены, что хотите удалить этого пользователя из семьи?')) {
      return;
    }

    try {
      await familyApi.removeUser(selectedUserId);
      setSelectedUserId(null);
      loadFamilyInfo();
    } catch (error) {
      console.error('Ошибка удаления пользователя:', error);
      alert(error.response?.data?.message || 'Не удалось удалить пользователя');
    }
  };

  const handleDeleteFamily = async () => {
    if (!window.confirm('Вы уверены, что хотите удалить всю семью? Это действие нельзя отменить.')) {
      return;
    }

    try {
      await familyApi.deleteFamily();
      setFamilyInfo(null);
    } catch (error) {
      console.error('Ошибка удаления семьи:', error);
      alert(error.response?.data?.message || 'Не удалось удалить семью');
    }
  };

  const handleLeaveFamily = async () => {
    if (!window.confirm('Вы уверены, что хотите выйти из семьи?')) {
      return;
    }

    try {
      await familyApi.leaveFamily();
      setFamilyInfo(null);
      loadFamilyInfo();
    } catch (error) {
      console.error('Ошибка выхода из семьи:', error);
      console.error('Error details:', error.response);
      alert(error.response?.data?.message || error.message || 'Не удалось выйти из семьи');
    }
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="family-page">
      <nav className="top-menu">
        <div className="menu-items">
          <a href="/" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/'); }}>Главная</a>
          <a href="/incomes" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/incomes'); }}>Доходы</a>
          <a href="/expenses" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/expenses'); }}>Расходы</a>
          <a href="/categories" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/categories'); }}>Категории</a>
          <a href="/family" className="menu-item active" onClick={(e) => { e.preventDefault(); navigate('/family'); }}>Семья</a>
          <a href="#" className="menu-item">Отчет</a>
          <a href="/profile" className="menu-item" onClick={(e) => { e.preventDefault(); navigate('/profile'); }}>Личный кабинет</a>
        </div>
        <button className="logout-button" onClick={logout}>
          Выйти
        </button>
      </nav>

      <div className="family-content">
        {!familyInfo ? (
          <div className="no-family-section">
            <h1>Вы пока не состоите в семье</h1>
            <button className="create-family-button" onClick={() => setShowCreateModal(true)}>
              Создать семью
            </button>
          </div>
        ) : (
          <>
            <div className="family-header">
              <h1>Моя семья: {familyInfo.family.name}</h1>
              {(familyInfo.isHead || familyInfo.head) && (
                <button className="delete-family-button" onClick={handleDeleteFamily}>
                  Удалить семью
                </button>
              )}
            </div>

            <div className="family-members-section">
              <div className="members-table-container">
                <table className="members-table">
                  <thead>
                    <tr>
                      <th>Имя</th>
                      <th>Фамилия</th>
                      <th>Роль</th>
                    </tr>
                  </thead>
                  <tbody>
                    {familyInfo.members.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="empty-message">
                          Нет участников
                        </td>
                      </tr>
                    ) : (
                      familyInfo.members.map((member) => (
                        <tr
                          key={member.id}
                          onClick={() => {
                            const isHead = familyInfo.isHead || familyInfo.head;
                            const memberIsHead = member.head || member.isHead;
                            if (isHead && !memberIsHead) {
                              setSelectedUserId(selectedUserId === member.id ? null : member.id);
                            }
                          }}
                          className={
                            (familyInfo.isHead || familyInfo.head) && !(member.head || member.isHead) && selectedUserId === member.id
                              ? 'selected'
                              : ''
                          }
                          style={{
                            cursor: (familyInfo.isHead || familyInfo.head) && !(member.head || member.isHead) ? 'pointer' : 'default'
                          }}
                        >
                          <td>{member.firstName || '-'}</td>
                          <td>{member.lastName || '-'}</td>
                          <td>
                            {(member.head || member.isHead) ? 'Глава семьи' : 'Член'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {(familyInfo.isHead || familyInfo.head) ? (
                <div className="head-actions">
                  <button
                    className="remove-user-button"
                    onClick={handleRemoveUser}
                    disabled={!selectedUserId}
                  >
                    Удалить
                  </button>
                  <button
                    className="invite-button"
                    onClick={() => {
                      setShowInviteModal(true);
                      setError('');
                    }}
                  >
                    Добавить
                  </button>
                </div>
              ) : (
                <div className="member-actions">
                  <button className="leave-family-button" onClick={handleLeaveFamily}>
                    Выйти из семьи
                  </button>
                </div>
              )}
            </div>

            {familyInfo && (
              <div className="budget-section">
                <button className="budget-button" onClick={() => navigate('/budgets')}>
                  Бюджет
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Создать семью</h2>
              <button className="close-button" onClick={() => setShowCreateModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleCreateFamily}>
              {error && <div className="error-message">{error}</div>}
              <div className="form-group">
                <label htmlFor="familyName">Название семьи</label>
                <input
                  type="text"
                  id="familyName"
                  value={familyName}
                  onChange={(e) => setFamilyName(e.target.value)}
                  required
                  placeholder="Введите название семьи"
                />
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

      {showInviteModal && (
        <div className="modal-overlay" onClick={() => setShowInviteModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Пригласить пользователя</h2>
              <button className="close-button" onClick={() => setShowInviteModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleInviteUser}>
              {error && <div className="error-message">{error}</div>}
              <div className="form-group">
                <label htmlFor="inviteLogin">Логин пользователя</label>
                <input
                  type="text"
                  id="inviteLogin"
                  value={inviteLogin}
                  onChange={(e) => setInviteLogin(e.target.value)}
                  required
                  placeholder="Введите логин пользователя"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-button" onClick={() => setShowInviteModal(false)}>
                  Отмена
                </button>
                <button type="submit" className="submit-button">
                  Пригласить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FamilyPage;

