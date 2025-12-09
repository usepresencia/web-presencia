import { UpcomingFollowUps } from '@/features/followups/components/UpcomingFollowUps';
import { ContactActivity } from '@/features/contacts/components/ContactActivity';

export function SidebarSection() {
    return (
        <div className="space-y-6">
            <UpcomingFollowUps />
            <ContactActivity />
        </div>
    );
}
