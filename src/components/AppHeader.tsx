import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import styles from '../styles/components/AppHeader.module.css';

const AppHeader: React.FC = () => {
    const { user, userProfile, loading, signOut } = useAuth();
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const navigate = useNavigate();

    const handleLogin = () => {
        navigate('/login');
    };

    const handleSignUp = () => {
        navigate('/signup');
    };

    const handleSignOut = async () => {
        try {
            await signOut();
            setShowProfileMenu(false);
        } catch (error) {
            console.error('로그아웃 실패:', error);
        }
    };

    const toggleProfileMenu = () => {
        setShowProfileMenu(!showProfileMenu);
    };

    return (
        <header className={styles.header}>
            <div className={styles.container}>
                <div className={styles.logo} onClick={() => navigate('/')}>
                    <h1 className={styles.title}>
                        <span className={styles.brandText}>우리들의 투두 클럽,&nbsp;</span>
                        <span className={styles.brandAccent}>투클</span>
                    </h1>
                </div>

                <div className={styles.actions}>
                    {loading ? (
                        <div className={styles.authButtons}>
                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                로딩 중...
                            </div>
                        </div>
                    ) : user && userProfile ? (
                        <div className={styles.profileSection}>
                            <motion.button
                                className={styles.profileButton}
                                onClick={toggleProfileMenu}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <div className={styles.avatar}>
                                    {userProfile.avatar_url ? (
                                        <img 
                                            src={userProfile.avatar_url} 
                                            alt={userProfile.nickname}
                                            className={styles.avatarImage}
                                        />
                                    ) : (
                                        <div className={styles.avatarPlaceholder}>
                                            {userProfile.nickname.charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                </div>
                                <span className={styles.nickname}>{userProfile.nickname}</span>
                            </motion.button>

                            <AnimatePresence>
                                {showProfileMenu && (
                                    <motion.div
                                        className={styles.profileMenu}
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <div className={styles.profileInfo}>
                                            <p className={styles.userEmail}>{user.email}</p>
                                        </div>
                                        <button
                                            className={styles.signOutButton}
                                            onClick={handleSignOut}
                                        >
                                            로그아웃
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div className={styles.authButtons}>
                            <button
                                className={styles.signUpButton}
                                onClick={handleSignUp}
                            >
                                회원가입
                            </button>
                            <button
                                className={styles.loginButton}
                                onClick={handleLogin}
                            >
                                로그인
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default AppHeader;
