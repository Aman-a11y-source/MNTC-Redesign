import type { Metadata } from "next";
import Link from "next/link";
import Station from "./world/Station";
import PageHero from "./ui/PageHero";
import Riddle from "./_origin/Riddle";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <Station id="void" />
      <PageHero
        eyebrow="Error 404"
        title={
          <>
            This page went <span className="holo">beyond infinity</span>
          </>
        }
        lede="The page you're looking for doesn't exist or has moved."
        actions={
          <>
            <Link href="/" className="btn btn--solid">
              Take me home
            </Link>
            <Link href="/events" className="btn btn--violet">
              Browse events
            </Link>
          </>
        }
      />
      <section className="wrap pb-16">
        <Riddle />
      </section>
    </>
  );
}
