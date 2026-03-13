import './LoginPage.css';
import { useState } from 'react';
import { loginApi } from '../features/auth/api';
import FormCard from '../components/ui/FormCard';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    try {
      const result = await loginApi({ email, password });

      console.log('로그인 응답:', result);

      if (result.success && result.data) {
        console.log('accessToken:', result.data.access_token);
      } else {
        console.log('로그인 실패:', result.message);
      }
    } catch (error) {
      console.error('로그인 요청 실패:', error);
    }
  };

  return (
    <div className="login-page">
      <button className="menu-button" aria-label="메뉴">
        ☰
      </button>

      <h1 className="login-logo">WISH HOUR</h1>

      <FormCard className="login-card">
        <h2 className="login-title">로그인</h2>

        <div className="login-form-row">
          <label htmlFor="email">이메일</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="login-form-row">
          <label htmlFor="password">비밀번호</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="login-button-group">
          <button type="button" className="sub-button">
            회원가입
          </button>

          <button type="button" className="main-button" onClick={handleLogin}>
            로그인
          </button>
        </div>
      </FormCard>
    </div>
  );
}
