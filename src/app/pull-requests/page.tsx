import { SubpageHeader } from "@/components/SubpageHeader";
import { OrgContributions } from "@/components/OrgContributions";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { fetchServerPullRequests } from "@/lib/github-server";

export const revalidate = 3600;

export default async function PullRequestsPage() {
  const initialData = await fetchServerPullRequests();

  return (
    <div className="min-h-screen w-full bg-[var(--page-bg)] dark:bg-[var(--page-bg)] relative overflow-x-hidden transition-colors duration-300">
      <SubpageHeader
        kicker="03"
        title="Open Source"
        subtitle="Contributions by organization"
      />

      <main
        id="main-content"
        className="ml-0 mr-0 page-column pt-[var(--content-offset)] pb-16 px-4 flex flex-col z-10 relative"
      >
        <Breadcrumbs crumbs={[{ name: "Open Source Contributions", path: "/pull-requests" }]} />

        <p className="mt-2 max-w-[640px] text-[13.5px] leading-relaxed text-zinc-600 dark:text-zinc-400">
          Merged upstream pull requests by Rishabh Tripathi (@rishabhx29) across Mantine, T3 Code,
          Celery, and fiedri — grouped by organization with diff counts.
        </p>

        <div className="mt-4">
          <OrgContributions initialData={initialData} />
        </div>

        {/* Bottom Separator */}
        <div className="relative mt-8" />
      </main>
    </div>
  );
}
