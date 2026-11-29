import { OverviewCardComponent } from "@/widgets/overview/ui/OverviewCardComponent";
import { BarChartComponent } from "@/widgets/overview/ui/BarChartComponent";
import CreateCategoryButton from "@/features/category/manage/ui/CreateCategoryButton";
import { Getstart } from "@/features/event/create/ui/GetstartBtn";
import { getAllCategory, getOverviewData } from "@/entities/category/api/overviewService"
import { getServerSession } from "next-auth"
import { authOption } from "@/shared/config/auth"
import { jwtDecode } from "jwt-decode"
import { Suspense } from "react"
import { CategoryTable } from "@/widgets/category-table/ui/CategoryTable";
import { PageSection } from "@/shared/ui/page-section";

const Page = async (props) => {
  const searchParams = await props.searchParams;
    const session = await getServerSession(authOption);
    let userInfo = jwtDecode(session?.user?.token);
    const userRole = userInfo.role;
    const data = await getOverviewData();
    const cateData = await getAllCategory(searchParams.page);

    const convertToObjectArray = (data) => {
        const mappings = {
            eventCount: { title: "Event Count", logo: "event" },
            publishEvent: { title: "Published Event", logo: "published" },
            totalAttendee: { title: "Total Attendees", logo: "attendee" },
            member: { title: "Members", logo: "member" }
        };

        return {
            payload: Object.entries(data).map(([key, value]) => ({
                logo: mappings[key].logo,
                title: mappings[key].title,
                count: value?.toLocaleString()
            }))
        };
    }
    const originalObject = {
        eventCount: data?.payload?.eventCount,
        publishEvent: data?.payload?.publishEvent,
        totalAttendee: data?.payload?.totalAttendee,
        member: data?.payload?.member
    };
    const result = convertToObjectArray(originalObject);
    let topCardData = result;

    return (
        <div className="space-y-4 xl:space-y-7">
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 xl:gap-6">
                <Suspense>
                    {topCardData.payload.map((x, index) => (
                        <OverviewCardComponent key={index} title={x.title} count={x.count} logo={x.logo} />
                    ))}
                </Suspense>
            </section>
            {/* second row */}
            <section className="flex flex-col xl:flex-row gap-4 xl:gap-8 w-full">
                <div className=" bg-white w-full xl:w-1/2 h-auto p-6 rounded-3xl space-y-6">
                    <h2 className="md:text-lg xl:text-xl font-semibold text-primary-text">Total Event By Category</h2>
                    <div className="rounded-3xl w-full">
                        <Suspense>
                            <BarChartComponent data={data.payload.categoryEventCountList} />
                        </Suspense>
                    </div>
                </div>
                <div className="w-full xl:w-1/2 rounded-3xl relative bg-[#7B61FF] space-y-8 p-8 overflow-hidden">
                    <h2 className="text-white text-2xl font-bold w-4/5">Let's manage your event with us</h2>
                    <p className="text-xs lg:text-sm text-white w-4/5 absolute z-20 leading-relaxed!">
                        Forge a Strategic Alliance with Our Esteemed Team,
                        Renowned for Its Meticulous Approach to Event Planning,
                        Impeccable Execution, and the Ability to Craft Timeless
                        Experiences That Will Resonate Long After the Occasion.
                    </p>
                    <p aria-hidden="true" className="text-xs lg:text-sm text-white w-4/5 invisible">
                        Forge a Strategic Alliance with Our Esteemed Team,
                        Renowned for Its Meticulous Approach to Event Planning,
                        Impeccable Execution, and the Ability to Craft Timeless
                        Experiences That Will Resonate Long After the Occasion.
                    </p>
                    <Getstart className={`absolute z-20 mt-6 ${userRole !== 'ROLE_ADMIN' && userRole !== 'ROLE_SUB_ADMIN' ? 'hidden' : ''}`} />
                    <Getstart aria-hidden="true" tabIndex={-1} className={`invisible mt-6 ${userRole !== 'ROLE_ADMIN' && userRole !== 'ROLE_SUB_ADMIN' ? 'hidden' : ''}`} />
                    <div className="absolute -bottom-56 rotate-[13.5deg] right-0 h-80 w-80 bg-[#AD9CFF] rounded-radius64 z-0"></div>
                    <div className="absolute -bottom-72 rotate-[13.5deg] -right-12 h-80 w-80 bg-[#9782FF] rounded-radius64 z-0"></div>
                </div>
            </section>
            <section className="w-full h-fit">
                <PageSection
                    title="Event Category"
                    actions={userRole !== 'ROLE_USER' ? <CreateCategoryButton /> : undefined}
                >
                    <Suspense>
                        <CategoryTable
                            data={cateData?.payload}
                            totalRecord={cateData?.totalRecord}
                            userRole={userRole}
                        />
                    </Suspense>
                </PageSection>
            </section>
        </div>
    )
}

export default Page