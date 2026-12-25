"use client";

import { SubpageHeader } from "@/components/SubpageHeader";
import { OrgContributions } from "@/components/OrgContributions";
import { motion } from "framer-motion";

export default function PullRequestsPage() {
  return (
    <div className="min-h-screen w-full bg-[var(--page-bg)] dark:bg-[var(--page-bg)] relative overflow-x-hidden transition-colors duration-300">

      <SubpageHeader
        kicker="03"
        title="Open Source"
        subtitle="Contributions by organization"
      />

      {/* Content Section */}
      <motion.main
        id="main-content"
        initial={{ opacity: 0, filter: "blur(8px)", y: 12 }}
        animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
        className="ml-0 mr-0 page-column pt-[var(--content-offset)] pb-16 px-4 flex flex-col z-10 relative"
      >
        <div className="mt-4">
          <OrgContributions />
        </div>
        
        {/* Bottom Separator */}
        <div className="relative mt-8">
        </div>
      </motion.main>
    </div>
  );
}
