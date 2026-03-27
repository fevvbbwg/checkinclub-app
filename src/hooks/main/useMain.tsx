import { useState, useEffect } from 'react';

export const useMain = () => {
    const [currentDate, setCurrentDate] = useState('');

    useEffect(() => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        setCurrentDate(`${year}.${month}.${day}.`);
    }, []);

    const getGaugeWidth = (percentage: number) => {
        return `${percentage}%` as any;
    };

    return {
        currentDate,
        getGaugeWidth,
    };
};
