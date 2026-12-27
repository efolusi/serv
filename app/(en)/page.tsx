import { LandingPage } from "@/components/features/landing/landing-page"
import { landingMetadata } from "@/lib/landing/metadata"
import { HomeJsonLd } from "@/lib/seo/json-ld"

export const metadata = landingMetadata("en")

export default function HomePage() {
  return (
    <>
      <HomeJsonLd lang="en" />
      <LandingPage lang="en" />
    </>
  )
}
