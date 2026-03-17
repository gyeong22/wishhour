import { useNavigate } from 'react-router-dom';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import FormCard from '../components/ui/FormCard';
import './PasswordResetPage.css';

export default function PasswordResetPage() {
  const navigate = useNavigate();

  return (
    <CityBackground fixedToViewport contentClassName="flex min-h-screen flex-col pb-44">
      <Header showTitle={false} />
      <SideMenu />
      <button type="button" aria-label="메뉴" className="hidden">
        <span className="block h-[4px] w-[27px] rounded-full bg-text-accent" />
        <span className="ml-[5px] block h-[4px] w-[27px] rounded-full bg-text-accent" />
        <span className="block h-[4px] w-[27px] rounded-full bg-text-accent" />
      </button>

      <div className="password-reset-layout">
        <h1 id="project-title" className="password-reset-logo">
          WISH HOUR
        </h1>

        <FormCard className="password-reset-card">
          <h2 className="password-reset-title">비밀번호 찾기</h2>

          <div className="password-reset-button-group">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="password-reset-sub-button"
            >
              로그인
            </button>
            <button type="button" className="password-reset-main-button">
              비밀번호 찾기
            </button>
          </div>
        </FormCard>
      </div>
    </CityBackground>
  );
}
