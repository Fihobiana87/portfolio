import { NavBar } from "@/components/NavBar";
import { ConstellationDock } from "@/components/ConstellationDock";
import { GlobalStarfield } from "@/components/GlobalStarfield";
import { Footer } from "@/components/Footer";
import { Universe } from "@/components/sections/Universe";
import { Orbit } from "@/components/sections/Orbit";
import { Galaxies } from "@/components/sections/Galaxies";
import { Constellation } from "@/components/sections/Constellation";
import { Destination } from "@/components/sections/Destination";

export default function Home() {
  return (
    <>
      <GlobalStarfield />
      <NavBar />
      <ConstellationDock />
      <main id="main">
        <Universe />
        <Orbit />
        <Galaxies />
        <Constellation />
        <Destination />
      </main>
      <Footer />
    </>
  );
}
