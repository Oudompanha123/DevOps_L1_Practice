import PictureComponent from "@/features/profile/edit/ui/PictureComponent";
import FormComponent from "@/features/profile/edit/ui/FormComponent";
import ProfileComponent from "@/features/profile/edit/ui/ProfileComponent";
import { getAllMemberProfile } from '@/entities/member/api/profile.service';
import { PageSection } from "@/shared/ui/page-section";

async function page() {
  const getAllMember = await getAllMemberProfile();
  return (
    <PageSection title="User Profile" actions={<ProfileComponent />} className="relative overflow-hidden lg:pb-16">
      <div className="relative z-10">
        <FormComponent getAllMember={getAllMember.payload} />
      </div>
      <PictureComponent />
    </PageSection>
  )
}

export default page
