import { useCallback, useEffect, useState } from 'react';
import reportService from '@services/reportService';
import { ReportDetail } from '@/types/report';

export function useReportDetail(reportId: number) {
    const [detail, setDetail] = useState<ReportDetail | null>(null);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        if (!reportId || Number.isNaN(reportId)) {
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            setDetail(await reportService.getReport(reportId));
        } catch {
            setDetail(null);
        } finally {
            setLoading(false);
        }
    }, [reportId]);

    useEffect(() => {
        load();
    }, [load]);

    const togglePin = useCallback(async () => {
        if (!detail) return;
        setDetail({ ...detail, summary: { ...detail.summary, pinned: !detail.summary.pinned } });
        try {
            await reportService.togglePin(reportId);
        } catch {
            load();
        }
    }, [detail, reportId, load]);

    return { detail, loading, reload: load, togglePin };
}
