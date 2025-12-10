import ClassicLoader from '@/components/loader';

export function DashboardLoading() {
    return (
        <div className="flex h-full min-h-[60vh] items-center justify-center">
            <ClassicLoader />
        </div>
    );
}
