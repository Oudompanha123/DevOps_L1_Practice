import { getServerSession } from "next-auth";
import { jwtDecode } from "jwt-decode";
import { EventDetail } from "@/widgets/event-detail/ui/EventDetailComponent";
import { CreateDynamicForm } from "@/features/registration-form/build/ui/CreateDynamicFormComponent";
import { getEventByIdService } from "@/entities/event/api/eventService";
import { authOption } from "@/shared/config/auth";
import { PageSection } from "@/shared/ui/page-section";
import { Card } from "@/shared/ui/kit/card";
import { EventToggle } from "./EventToogle";

const Page = async (props) => {
  const { id } = await props.params;
  const session = await getServerSession(authOption);
  const userInfo = jwtDecode(session?.user?.token);
  const eventData = await getEventByIdService(id);

  return (
    <div className="space-y-6">
      <EventDetail eventData={eventData?.payload} userRole={userInfo.role} />
      <PageSection title="Registration form">
        <CreateDynamicForm id={id} userRole={userInfo.role} />
      </PageSection>
      <Card className="rounded-3xl border-slate-100 p-4 shadow-none sm:p-6">
        <EventToggle id={id} userRole={userInfo.role} userId={userInfo.memberId} endDate={eventData?.payload?.endDate} />
      </Card>
    </div>
  );
};

export default Page;
