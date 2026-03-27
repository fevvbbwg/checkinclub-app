import { useState } from 'react';

export const useProfile = () => {
    const [activeTab, setActiveTab] = useState<'crew' | 'feed'>('crew');

    return {
        activeTab,
        setActiveTab,
    };
};
