import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import './LoginForm.css';

export const LoginForm: React.FC = () => {
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [userName, setUserName] = useState('');
  const [nameError, setNameError] = useState('');
  const [showNameModal, setShowNameModal] = useState(false);

  const { login, setUser, isAuthenticated, currentUser } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated && !currentUser) {
      setShowNameModal(true);
    }
  }, [isAuthenticated, currentUser]);

  const handlePasswordSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const success = login(password);

    if (success) {
      setPasswordError('');
      setShowNameModal(true);
    } else {
      setPasswordError('비밀번호가 올바르지 않습니다. 다시 입력해주세요.');
    }
  };

  const handleNameSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!userName.trim()) {
      setNameError('이름을 입력해주세요.');
      return;
    }

    setNameError('');
    setUser(userName.trim());
    setShowNameModal(false);
  };

  return (
    <div className="login-layout">
      <div className="login-layout__bubble login-layout__bubble--left" aria-hidden />
      <div className="login-layout__bubble login-layout__bubble--right" aria-hidden />
      <div className="login-layout__bubble login-layout__bubble--bottom" aria-hidden />

      <div className="login-content">
        <header className="login-header">
          <span className="login-header__icon" aria-hidden>
            🎈
          </span>
          <div className="login-header__text">
            <p className="login-header__eyebrow">Hot-air Balloon</p>
            <h1 className="login-header__title">팀 회고 공간에 오신 것을 환영합니다</h1>
          </div>
        </header>

        <section className="login-card">
          <div className="login-card__intro">
            <h2 className="login-card__title">보호된 공간 확인</h2>
            <p className="login-card__description">
              팀만의 비공개 회고 공간입니다. 공유받은 비밀번호를 입력하면 다음 단계로 이동합니다.
            </p>
          </div>

          <form onSubmit={handlePasswordSubmit} className="login-form" autoComplete="off">
            <label htmlFor="password" className="login-label">
              접근 비밀번호
            </label>
            <div className="login-input-wrapper">
              <span className="login-input-wrapper__icon" aria-hidden>
                🔒
              </span>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="login-input"
                placeholder="비밀번호를 입력하세요"
                required
              />
            </div>
            <p className="login-hint">올바르게 입력하면 이름 입력창이 나타납니다.</p>

            {passwordError && <p className="login-error">{passwordError}</p>}

            <button type="submit" className="login-button login-button--primary">
              확인하고 입장하기
            </button>
          </form>
        </section>

        <p className="login-caption">팀 전용 공간입니다. 비밀번호 및 접근 권한은 팀 리더에게 문의하세요.</p>
      </div>

      {showNameModal && (
        <div className="login-modal" role="dialog" aria-modal="true">
          <div className="login-modal__card">
            <h2 className="login-modal__title">이름을 입력해주세요</h2>
            <p className="login-modal__description">
              실시간 협업 화면에 표시될 이름이며, 다음 접속 시 자동으로 적용됩니다.
            </p>

            <form onSubmit={handleNameSubmit} className="login-form login-form--modal" autoComplete="off">
              <label htmlFor="userName" className="login-label">
                표시될 이름
              </label>
              <div className="login-input-wrapper">
                <span className="login-input-wrapper__icon" aria-hidden>
                  🙋‍♀️
                </span>
                <input
                  id="userName"
                  type="text"
                  value={userName}
                  onChange={(event) => setUserName(event.target.value)}
                  className="login-input"
                  placeholder="예: 김아람"
                  required
                  maxLength={20}
                />
              </div>

              {nameError && <p className="login-error">{nameError}</p>}

              <button type="submit" className="login-button login-button--confirm">
                회고 보드 입장하기
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
