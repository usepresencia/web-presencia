import { EventsChart } from '@/features/events/components/EventsChart';
import { RecentEvents } from '@/features/events/components/RecentEvents';

export function EventsSection() {
    return (
        <div className="space-y-6 lg:col-span-2">
            <EventsChart />
            <RecentEvents />
        </div>
    );
}
