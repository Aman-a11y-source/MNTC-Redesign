import fs from "fs";
import path from "path";
import DomeGallery from "../components/DomeGallery";
import ScrollReveal from "../components/ScrollReveal";

export default function AboutPage() {
  // Scan the about-dome folder at render/build time
  const memoriesDir = path.join(process.cwd(), "public", "images", "about-dome");
  let images: string[] = [];
  try {
    if (fs.existsSync(memoriesDir)) {
      const files = fs.readdirSync(memoriesDir);
      images = files
        .filter((file) => /\.(jpg|jpeg|png|gif|webp)$/i.test(file))
        .map((file) => `/images/about-dome/${file}`);
    }
  } catch (e) {
    console.error("Failed to read about-dome directory:", e);
  }

  // Fallback to our known 6 memories if directory is empty or inaccessible
  if (images.length === 0) {
    images = [
      "/images/memories/memory1.jpeg",
      "/images/memories/memory2.jpeg",
      "/images/memories/memory3.jpeg",
      "/images/memories/memory4.jpeg",
      "/images/memories/memory5.jpeg",
      "/images/memories/memory6.jpeg",
    ];
  }

  return (
    <div className="relative text-white min-h-screen w-full overflow-hidden bg-[#08070d] pb-24 font-sans">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#7C3AED] rounded-full mix-blend-screen filter blur-[120px] opacity-15 pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] bg-[#00FFDF] rounded-full mix-blend-screen filter blur-[150px] opacity-10 pointer-events-none"></div>

      {/* Hero Section with Interactive Dome Gallery (Takes up half screen) */}
      <div className="relative w-full h-[50vh] min-h-[380px] overflow-hidden bg-transparent border-b border-white/5 flex flex-col justify-center items-center">
        {/* Immersive Title Overlay */}
        <div className="absolute top-[10%] left-1/2 -translate-x-1/2 text-center z-20 pointer-events-none select-none px-6 w-full">
          <h1 className="text-xl sm:text-2xl md:text-4xl lg:text-5xl font-black font-space-grotesk text-white uppercase tracking-tight">
            Our Interactive Dome
          </h1>
        </div>

        {/* Dome Gallery Container */}
        <div className="w-full h-full relative z-10">
          <DomeGallery images={images} grayscale={false} />
        </div>
      </div>

      {/* Standard About Us content filling desktop comfortably */}
      <div className="relative z-10 w-full max-w-4xl lg:max-w-6xl xl:max-w-7xl mx-auto px-6 sm:px-10 py-12 md:py-20 flex flex-col items-center select-none">
        
        {/* Animated Header */}
        <div className="text-center select-none mb-10 md:mb-14">
          <h2 className="text-xl sm:text-2xl md:text-4xl lg:text-5xl font-black font-space-grotesk tracking-tight text-white uppercase">
            About Us
          </h2>
          <div className="h-[3px] bg-gradient-to-r from-[#7C3AED] to-[#00FFDF] mx-auto mt-3 w-16 md:w-24 rounded-full" />
        </div>

        {/* Scroll Reveal Text Card filling desktop left-to-right space */}
        <div className="w-full glass-panel p-6 sm:p-10 md:p-14 lg:p-16 text-center flex flex-col gap-8 md:gap-12 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#7C3AED] rounded-full filter blur-[100px] opacity-10 pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-[#00FFDF] rounded-full filter blur-[100px] opacity-10 pointer-events-none" />

          <ScrollReveal baseOpacity={0.05} baseRotation={0} blurStrength={4} textClassName="text-xs sm:text-sm md:text-lg lg:text-xl xl:text-2xl leading-relaxed text-gray-200 font-space-grotesk tracking-tight font-medium">
            We, Maths N Tech Club are the official knowledge club of National Institute of Technology, Durgapur. Back in 2004, when the Regional Engineering College Durgapur got the status of an Institute of National Importance and was renamed as the National Institute of Technology Durgapur, Maths N Tech Club was formed.
          </ScrollReveal>
          
          <ScrollReveal baseOpacity={0.05} baseRotation={0} blurStrength={4} textClassName="text-xs sm:text-sm md:text-lg lg:text-xl xl:text-2xl leading-relaxed text-gray-200 font-space-grotesk tracking-tight font-medium">
            Our club was set up with the aim of creating a platform that helps in stimulating passion for mathematics and interest in the technology of today’s world. At Maths N Tech Club, we understand the importance of analytical reasoning and rational thinking. Hence, we organise a plethora of events throughout the year that aims at reinvigorating the seemingly dormant passion for mathematics and the thirst for knowledge about today’s technology.
          </ScrollReveal>

          <ScrollReveal baseOpacity={0.05} baseRotation={0} blurStrength={4} textClassName="text-xs sm:text-sm md:text-lg lg:text-xl xl:text-2xl leading-relaxed text-gray-200 font-space-grotesk tracking-tight font-medium">
            It is our continuous goal to try our best to deliver knowledge about recent technical enhancements through the various workshops that we conduct around the year. Our attempts also aim to kindle analytical reasoning and logical aptitude in the brain though various fun events and experiences.
          </ScrollReveal>
        </div>

      </div>
    </div>
  );
}
