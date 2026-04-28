import { useCallback, useState } from 'react';
import goalService from '@services/goalService';
import { RaceResultReport } from '@/types/goal';

export function useRaceResult(goalId: number) {
    const [report, setReport] = useState<RaceResultReport | null>(null);
    const [loading, setLoading] = useState(false);

    const loadRaceResult = useCallback(async () => {
        if (!goalId || Number.isNaN(goalId)) return;
        try {
            setLoading(true);
            const result = await goalService.getRaceResult(goalId);
            setReport(result);
        } catch {
            setReport(null);
        } finally {
            setLoading(false);
        }
    }, [goalId]);

    return { report, loading, loadRaceResult };
}
