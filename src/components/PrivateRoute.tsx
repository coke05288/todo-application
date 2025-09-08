import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

interface PrivateRouteProps {
  children: React.ReactNode
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children }) => {
  const { user, loading, profileLoaded } = useAuth()
  const location = useLocation()

  // AuthContext 로딩 중이면 로딩 표시
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '50vh',
        color: 'var(--text-secondary, #57534e)'
      }}>
        <p>로딩 중...</p>
      </div>
    )
  }

  // 사용자가 없으면 로그인 페이지로 리다이렉트
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // 사용자는 있지만 프로필 로딩이 아직 완료되지 않은 경우
  if (user && !profileLoaded) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '50vh',
        color: 'var(--text-secondary, #57534e)'
      }}>
        <p>프로필 로딩 중...</p>
      </div>
    )
  }

  // 프로필 로딩이 완료되면 렌더링 (프로필이 있든 없든)
  // 프로필이 없어도 사용자 접근은 허용
  return <>{children}</>
}

export default PrivateRoute