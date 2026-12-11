import IntroLoader from "./IntroLoader";
import TargetCursor from "./TargetCursor";
import StaggeredMenu from "./StaggeredMenu";
import ScrollProgress from "./ScrollProgress";
import PageTransition from "./PageTransition";
import NextEventBanner from "./NextEventBanner";
import Footer from "./Footer";
import BackToTop from "./BackToTop";
import SmoothScroll from "./SmoothScroll";
import DecodeTitles from "./fx/DecodeTitles";
import { eventsList } from "../events/eventsData";

const MENU_ITEMS = [
  { label: "Home", ariaLabel: "Go to home page", link: "/" },
  { label: "About Us", ariaLabel: "Learn about us", link: "/about" },
  { label: "Anveshan", ariaLabel: "View our magazine", link: "/anveshan" },
  { label: "Events", ariaLabel: "Check our events", link: "/events" },
  { label: "Our Team", ariaLabel: "Meet the team", link: "/team" },
];

const SOCIAL_ITEMS = [
  { label: "Facebook", link: "https://www.facebook.com/mathsntechclub/" },
  { label: "Instagram", link: "https://www.instagram.com/mntc.nitd/" },
  { label: "LinkedIn", link: "https://www.linkedin.com/company/maths-n-tech-club-nit-durgapur/" },
];

/** Menu, cursor, intro, next-event banner and footer around every public page. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[10003] focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#00FFDF] focus:text-[#08070d] focus:font-bold"
      >
        Skip to content
      </a>

      <IntroLoader />
      <SmoothScroll />
      <DecodeTitles />

      <TargetCursor spinDuration={3} hideDefaultCursor={true} parallaxOn={true} cursorColor="#ffffff" cursorColorOnTarget="#00FFDF" />

      <StaggeredMenu
        position="right"
        colors={["#181622", "#2d1b54", "#7C3AED"]}
        items={MENU_ITEMS}
        socialItems={SOCIAL_ITEMS}
        displaySocials={true}
        displayItemNumbering={true}
        menuButtonColor="#ffffff"
        openMenuButtonColor="#00FFDF"
        accentColor="#00FFDF"
        changeMenuColorOnOpen={true}
        isFixed={true}
      />
      <ScrollProgress />

      <PageTransition />

      <main id="main" className="pt-[var(--header-h)] flex-grow">
        <NextEventBanner events={eventsList} />
        {children}
      </main>

      <Footer />
      <BackToTop />
    </>
  );
}
