import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTodoContext } from '../contexts/TodoContext';
import styles from '../styles/components/FloatingButton.module.css';

interface FloatingButtonProps {
  onAddTodo: (text: string) => Promise<void>;
  disabled: boolean;
  maxReached: boolean;
  keyboardControlled?: boolean;
  onKeyboardModeChange?: (isInInputMode: boolean) => void;
}

const FloatingButton: React.FC<FloatingButtonProps> = ({
  onAddTodo,
  disabled,
  maxReached,
  keyboardControlled = false,
  onKeyboardModeChange
}) => {
  const { keyboardState, setKeyboardState } = useTodoContext();
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputValue, setInputValue] = useState('');

  // Context의 키보드 상태에 따라 FloatingButton 상태 동기화
  useEffect(() => {
    if (keyboardState.appState === 'input' && keyboardState.isFloatingButtonExpanded) {
      setIsExpanded(true);
    } else if (keyboardState.appState === 'idle') {
      setIsExpanded(false);
      setInputValue('');
    }
  }, [keyboardState.appState, keyboardState.isFloatingButtonExpanded]);

  React.useEffect(() => {
    if (keyboardControlled) {
      setIsExpanded(true);
    }
  }, [keyboardControlled]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      try {
        await onAddTodo(inputValue.trim());
        setInputValue('');
        setIsExpanded(false);
        // 키보드 모드에서 입력 완료 후 상태 리셋
        setKeyboardState(prev => ({ ...prev, appState: 'idle', isFloatingButtonExpanded: false }));
        onKeyboardModeChange?.(false);
      } catch (error) {
        console.error('Error adding todo:', error);
        // 에러가 발생해도 UI는 리셋하지 않고 사용자가 다시 시도할 수 있도록 함
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setInputValue('');
      setIsExpanded(false);
      // 키보드 모드에서 ESC로 취소 시 상태 리셋
      setKeyboardState(prev => ({ ...prev, appState: 'idle', isFloatingButtonExpanded: false }));
      onKeyboardModeChange?.(false);
    }
  };

  return (
    <div className={styles.container}>
      <AnimatePresence mode="wait">
        {!isExpanded ? (
          <motion.button
            key="floating-button"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileTap={{ scale: 0.95 }}
            transition={{
              duration: 0.2,
              ease: [0.4, 0, 0.2, 1]
            }}
            onClick={() => setIsExpanded(true)}
            disabled={disabled}
            className={`${styles.button} ${disabled ? styles.buttonDisabled : styles.buttonActive
              }`}
            aria-label={disabled ? '할 일 추가 불가 (최대 5개)' : '할 일 추가'}
          >
            {disabled ? '!' : '+'}
          </motion.button>
        ) : (
          <motion.div
            key="form-container"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 0.3,
              ease: [0.4, 0, 0.2, 1]
            }}
            className={styles.formContainer}
          >
            <AnimatePresence>
              {isExpanded && (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    delay: 0.2,
                    duration: 0.2
                  }}
                  onSubmit={handleSubmit}
                  className={styles.form}
                >
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0 }}
                    transition={{
                      delay: 0.35,
                      duration: 0.15,
                      ease: [0.4, 0, 0.2, 1]
                    }}
                    onClick={() => {
                      if (inputValue.trim()) {
                        onAddTodo(inputValue.trim());
                        setInputValue('');
                        setIsExpanded(false);
                      }
                    }}
                    className={`${styles.submitButtonInline} ${inputValue.trim() ? styles.submitButtonActive : styles.submitButtonInactive}`}
                    disabled={!inputValue.trim()}
                    aria-label="할 일 추가"
                  >
                    ✓
                  </motion.button>

                  <motion.input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    initial={{ opacity: 0, scaleX: 0 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    exit={{ opacity: 0, scaleX: 0 }}
                    transition={{
                      delay: 0.4,
                      duration: 0.15,
                      ease: [0.4, 0, 0.2, 1]
                    }}
                    style={{
                      transformOrigin: 'center'
                    }}
                    draggable={false}
                    placeholder="할 일을 입력해주세요."
                    className={styles.input}
                    autoFocus
                    aria-label="새 할 일 입력"
                  />

                  <motion.button
                    type="button"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0 }}
                    transition={{
                      delay: 0.35,
                      duration: 0.15,
                      ease: [0.4, 0, 0.2, 1]
                    }}
                    onClick={() => {
                      setInputValue('');
                      setIsExpanded(false);
                    }}
                    className={styles.cancelButton}
                    aria-label="입력 취소"
                  >
                    ×
                  </motion.button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FloatingButton;