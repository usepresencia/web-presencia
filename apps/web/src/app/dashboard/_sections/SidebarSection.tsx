import { ContactActivity } from '@/features/contacts/components/ContactActivity';
import { UpcomingFollowUps } from '@/features/followups/components/UpcomingFollowUps';

export function SidebarSection() {
    return (
        <div className="space-y-6">
            <UpcomingFollowUps />
            <ContactActivity />
        </div>
    );
}
