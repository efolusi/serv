import { LandingPage } from "@/components/features/landing/landing-page"
import { landingMetadata } from "@/lib/landing/metadata"
import { HomeJsonLd } from "@/lib/seo/json-ld"

export const metadata = landingMetadata("id")

export default function HomePageId() {
  return (
    <>
      <HomeJsonLd lang="id" />
      <LandingPage lang="id" />
    </>
  )
}
