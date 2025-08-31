import React from 'react';
import styles from '../styles/components/DateHeader.module.css';

const DateHeader: React.FC = () => {
  const today = new Date();
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
    timeZone: 'Asia/Seoul'
  };
  
  const formattedDate = today.toLocaleDateString('ko-KR', options);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>
        {formattedDate}
      </h1>
    </div>
  );
};

export default DateHeader;