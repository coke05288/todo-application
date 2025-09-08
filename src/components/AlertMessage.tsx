import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from '../styles/components/AlertMessage.module.css';

interface AlertMessageProps {
    message: string;
    isVisible: boolean;
}

const AlertMessage: React.FC<AlertMessageProps> = ({ message, isVisible }) => {
    return (
        <div className={styles.container}>
            <AnimatePresence>
                {isVisible && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.9 }}
                        transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                        className={styles.message}
                    >
                        {message}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AlertMessage;
