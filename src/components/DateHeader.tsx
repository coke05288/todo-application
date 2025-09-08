import React from 'react';
import { motion } from 'framer-motion';
import styles from '../styles/components/DateHeader.module.css';

interface DateHeaderProps {
  currentDate: Date;
  onPrevious: () => void;
  onNext: () => void;
}

const DateHeader: React.FC<DateHeaderProps> = ({ currentDate, onPrevious, onNext }) => {
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
    timeZone: 'Asia/Seoul'
  };

  const formattedDate = currentDate.toLocaleDateString('ko-KR', options);

  return (
    <div className={styles.container}>
      <button
        className={styles.navButton}
        onClick={onPrevious}
        aria-label="이전 날짜"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>

      <motion.h1
        key={formattedDate}
        initial={{ opacity: 0, x: 0 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 0 }}
        transition={{ duration: 1, ease: [0.4, 0, 0.2, 1] }}
        className={styles.title}
      >
        {formattedDate}
      </motion.h1>

      <button
        className={styles.navButton}
        onClick={onNext}
        aria-label="다음 날짜"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>
    </div>
  );
};

export default DateHeader;