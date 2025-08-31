import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from '../styles/components/FloatingButton.module.css';

interface FloatingButtonProps {
  onAddTodo: (text: string) => void;
  disabled: boolean;
  maxReached: boolean;
}

const FloatingButton: React.FC<FloatingButtonProps> = ({ 
  onAddTodo, 
  disabled, 
  maxReached 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onAddTodo(inputValue.trim());
      setInputValue('');
      setIsExpanded(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setInputValue('');
      setIsExpanded(false);
    }
  };

  const toggleExpanded = () => {
    if (disabled) return;
    setIsExpanded(!isExpanded);
  };

  return (
    <div className={styles.container}>
      <AnimatePresence>
        {!isExpanded ? (
          <motion.button
            key="button"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            whileHover={{ scale: disabled ? 1 : 1.05 }}
            whileTap={{ scale: disabled ? 1 : 0.95 }}
            onClick={toggleExpanded}
            disabled={disabled}
            className={`${styles.button} ${
              disabled ? styles.buttonDisabled : styles.buttonActive
            }`}
            aria-label={disabled ? '할 일 추가 불가 (최대 5개)' : '할 일 추가'}
          >
            {disabled ? '!' : '+'}
          </motion.button>
        ) : (
          <motion.form
            key="form"
            initial={{ width: 64, height: 64, borderRadius: 32 }}
            animate={{ width: 320, height: 48, borderRadius: 24 }}
            exit={{ width: 64, height: 64, borderRadius: 32 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            onSubmit={handleSubmit}
            className={styles.form}
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="> "
              className={styles.input}
              autoFocus
              aria-label="새 할 일 입력"
            />
            
            <div className={styles.formActions}>
              {inputValue.trim() && (
                <motion.button
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  type="submit"
                  className={styles.submitButton}
                  aria-label="할 일 추가"
                >
                  ✓
                </motion.button>
              )}
              
              <button
                type="button"
                onClick={() => {
                  setInputValue('');
                  setIsExpanded(false);
                }}
                className={styles.cancelButton}
                aria-label="입력 취소"
              >
                ×
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
      
      {maxReached && !isExpanded && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={styles.tooltip}
        >
          최대 5개까지만 가능합니다
          <div className={styles.tooltipArrow}></div>
        </motion.div>
      )}
    </div>
  );
};

export default FloatingButton;