import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Navbar } from "@/components/Navbar";
import heroImage from "@/assets/hero-ayurveda.jpg";
import { useAuth } from "@/contexts/AuthContext"; // ⭐ NEW IMPORT
import { Leaf, Stethoscope, Package, Sparkles } from "lucide-react";


// ⭐ ICON IMPORTS
import { Facebook, Instagram, Mail, Phone, MapPin } from "lucide-react";

// ⭐ MINI ASSISTANT (NEW – UI ONLY, NO LOGIC CHANGE)
import { MiniAssistant } from "@/components/MiniAssistant";

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth(); // ⭐ GET LOGGED-IN USER

  // ⭐ UPDATED PROFESSIONAL SERVICE LIST (LOGIC SAME)
  const features = [
    {
      img: "/1000085441.jpg",
      title: "Panchakarma & Clinical Ayurvedic Care",
      description:
        "Complete Panchakarma detox, Poorva Karma preparations, and clinical Ayurvedic treatment plans tailored for each patient.",
    },
    {
      img: "/1000085438.jpg",
      title: "Patient Care & Wellness Support",
      description:
        "Dedicated therapist care with follow-ups, recovery guidance, home therapy support, and holistic wellness counseling.",
    },
    {
      img: "/1000085435.jpg",
      title: "Ayurvedic Product Manufacturing",
      description:
        "Pure herbal oils, powders, and Kashayams prepared using traditional methods and natural ingredients.",
    },
    {
      img: "/Disease-wise Diet.jpg",
      title: "Disease-wise Diet & Lifestyle Planning",
      description:
        "Personalized Ayurvedic diet charts and lifestyle guidance based on each patient’s health condition, prakriti, and reports.",
    },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
{/* Unique Ayurvedic Signature Hero Section – Ultra Premium (Responsive Fixed) */}
<div className="
  relative isolate overflow-hidden bg-emerald-950 text-white
  min-h-[720px]         /* Mobile auto height */
  md:min-h-[760px]      /* Medium screens */
  lg:h-[820px]          /* Only desktop fixed height */
  flex items-start md:items-center 
  pt-24 md:pt-0
">

  {/* Background Image */}
  <img
    src={heroImage}
    alt="Ayurvedic wellness"
    className="absolute inset-0 w-full h-full object-cover opacity-60"
  />

  {/* Deep Ayurvedic Gradient */}
  <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black/40" />

  {/* ANIMATED MANDALA */}
  <div className="absolute inset-0 flex items-center justify-center opacity-[0.15] pointer-events-none">
    <img
      src="/mandala.png"
      className="
        w-[380px] h-[380px] 
        sm:w-[500px] sm:h-[500px]
        md:w-[620px] md:h-[620px] 
        animate-[spin_60s_linear_infinite]
      "
    />
  </div>

  {/* Glow Orbs */}
  <div className="absolute top-10 left-10 w-40 h-40 bg-emerald-300/20 blur-[80px] rounded-full animate-pulse" />
  <div className="absolute bottom-20 right-10 w-48 h-48 bg-emerald-200/20 blur-[100px] rounded-full animate-pulse" />

  {/* Floating Leaves */}
  <div className="absolute inset-0 overflow-hidden pointer-events-none hidden sm:block">
    <img
      src="/leaf2.png"
      className="absolute left-10 bottom-14 w-8 opacity-40 animate-[floatUp_12s_linear_infinite]"
    />
    <img
      src="/leaf2.png"
      className="absolute right-16 top-24 w-6 opacity-50 animate-[floatUp_16s_linear_infinite]"
    />
  </div>

  {/* Golden top border */}
  <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-yellow-300/40 to-transparent" />

  {/* Content */}
  <div className="relative container mx-auto px-6 md:px-8 max-w-5xl z-10">
    <div className="max-w-3xl space-y-8 md:space-y-10">

      {/* Glass Badge */}
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur border border-white/20 shadow-lg text-xs md:text-sm">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        Holistic Ayurveda • Certified Herbal Formulations
      </div>

      {/* Heading */}
      <h1 className="
        text-4xl sm:text-5xl md:text-6xl font-extrabold leading-[1.2] drop-shadow-xl
      ">
        Elevate Your Wellness with{" "}
        <span className="bg-gradient-to-r from-emerald-300 to-emerald-100 bg-clip-text text-transparent">
          Aagna Naturals
        </span>
      </h1>

      {/* Subtext */}
      <p className="
        text-sm sm:text-base md:text-xl 
        text-white/85 leading-relaxed max-w-xl
      ">
        Traditional Ayurvedic wisdom meets modern wellness. Explore authentic
        herbal products, clinic-grade therapies and personalized guidance for holistic living.
      </p>

      {/* Divider */}
      <div className="h-[2px] w-24 bg-gradient-to-r from-yellow-300/60 to-emerald-200 rounded-full" />

      {/* Highlight Cards (Responsive fix) */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <div className="bg-white/10 border border-white/15 rounded-xl px-4 py-3 backdrop-blur shadow-inner hover:bg-white/20 transition duration-300">
          <p className="font-semibold text-emerald-200 text-sm sm:text-base">Therapeutic Care</p>
          <p className="text-[11px] sm:text-xs text-white/75">Clinic expertise</p>
        </div>

        <div className="bg-white/10 border border-white/15 rounded-xl px-4 py-3 backdrop-blur shadow-inner hover:bg-white/20 transition duration-300">
          <p className="font-semibold text-emerald-200 text-sm sm:text-base">Pure Formulations</p>
          <p className="text-[11px] sm:text-xs text-white/75">Classical texts</p>
        </div>

        <div className="bg-white/10 border border-white/15 rounded-xl px-4 py-3 backdrop-blur shadow-inner hidden md:block hover:bg-white/20 transition duration-300">
          <p className="font-semibold text-emerald-200 text-base">Lifestyle Guidance</p>
          <p className="text-xs text-white/75">Diet & routine</p>
        </div>
      </div>

      {/* CTA buttons (Fix: never hide on mobile) */}
      <div className="flex flex-wrap gap-4 pt-4">
        <Button
          size="lg"
          onClick={() => navigate("/products")}
          className="
            px-8 py-5 md:px-10 md:py-6 
            bg-primary rounded-full shadow-xl shadow-primary/40 
            hover:bg-primary/90 hover:-translate-y-1 
            transition-all duration-300
          "
        >
          Shop Now
        </Button>

        {user ? (
          <Button
            size="lg"
            variant="outline"
            onClick={() => navigate("/contact")}
            className="
              px-8 py-5 md:px-10 md:py-6
              bg-white/10 backdrop-blur border-white/40 
              text-white rounded-full 
              hover:bg-white/20 hover:-translate-y-1 
              transition-all duration-300
            "
          >
            Contact Us
          </Button>
        ) : (
          <Button
            size="lg"
            variant="outline"
            onClick={() => navigate("/auth")}
            className="
              px-8 py-5 md:px-10 md:py-6
              bg-white/10 backdrop-blur border-white/40
              text-white rounded-full
              hover:bg-white/20 hover:-translate-y-1
              transition-all duration-300
            "
          >
            Sign Up
          </Button>
        )}
      </div>

    </div>
  </div>

  {/* Bottom Wave */}
  <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-none rotate-180 hidden md:block">
    <svg
      className="relative block w-[300%] h-[80px]"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1200 120"
      preserveAspectRatio="none"
    >
      <path
        d="M321.39,56.44C216.95,93.13,108.48,88.81,0,65V0H1200V27.35s-211.59,112.16-410.8,55.17C659.54,53.51,534.26,17.23,321.39,56.44Z"
        className="fill-emerald-50/70"
      ></path>
    </svg>
  </div>
</div>



  {/* Premium Ayurvedic Trust Strip – Icon Edition */}
<div className="relative z-10">
  {/* Background Glow */}
  <div className="absolute inset-0 bg-gradient-to-r from-emerald-200/30 via-transparent to-emerald-200/30 blur-3xl pointer-events-none" />

  <div className="relative bg-white/60 dark:bg-emerald-900/20 backdrop-blur-xl border-y border-emerald-200/60 shadow-[0_4px_30px_rgba(0,0,0,0.05)]">
    <div className="container mx-auto px-4 py-4">
      <div className="flex items-center justify-center flex-wrap gap-6 md:gap-10 text-[11px] md:text-sm text-emerald-900 font-medium">

        {/* Item 1 */}
        <div className="flex items-center gap-2 group whitespace-nowrap">
          <Leaf className="w-4 h-4 text-emerald-700 group-hover:scale-110 transition-transform duration-300" />
          <span>100% Ayurvedic Philosophy</span>
        </div>

        {/* Divider */}
        <div className="hidden md:block w-px h-5 bg-emerald-300/70" />

        {/* Item 2 */}
        <div className="flex items-center gap-2 group whitespace-nowrap">
          <Stethoscope className="w-4 h-4 text-emerald-700 group-hover:scale-110 transition-transform duration-300" />
          <span>Clinic-based Authentic Experience</span>
        </div>

        {/* Divider */}
        <div className="hidden md:block w-px h-5 bg-emerald-300/70" />

        {/* Item 3 */}
        <div className="flex items-center gap-2 group whitespace-nowrap">
          <Package className="w-4 h-4 text-emerald-700 group-hover:scale-110 transition-transform duration-300" />
          <span>Quality Checked & Safely Packed</span>
        </div>

        {/* Divider */}
        <div className="hidden md:block w-px h-5 bg-emerald-300/70" />

        {/* Item 4 */}
        <div className="flex items-center gap-2 group whitespace-nowrap">
          <Sparkles className="w-4 h-4 text-emerald-700 group-hover:scale-110 transition-transform duration-300" />
          <span>Trusted by Wellness Communities</span>
        </div>

      </div>
    </div>
  </div>
</div>


    {/* Services Section */}
<div className="py-24 bg-gradient-to-b from-emerald-50/40 via-background to-muted/40 relative overflow-hidden">

  {/* Decorative Elements */}
  <div className="absolute top-10 -left-10 w-52 h-52 rounded-full bg-emerald-200/30 blur-3xl"></div>
  <div className="absolute bottom-10 right-0 w-60 h-60 rounded-full bg-emerald-100/30 blur-3xl"></div>

  <div className="container mx-auto px-4 relative z-10">

    {/* HEADER */}
    <div className="text-center mb-20 space-y-4 animate-fade-in">
      <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-emerald-900">
        Our Core Ayurvedic Services
      </h2>

      <p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
        Explore the healing therapies crafted with classical Ayurvedic wisdom,
        performed with care by experienced practitioners.
      </p>

      <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-emerald-100/70 text-emerald-700 text-xs md:text-sm shadow-sm">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
        Panchakarma • Clinical Care • Manufacturing • Wellness Consultation
      </div>

      {/* Decorative Divider */}
      <div className="flex justify-center">
        <div className="h-1 w-24 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-700"></div>
      </div>
    </div>

    {/* SERVICES GRID */}
    <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">

      {features.map((feature, index) => (
        <Card
          key={index}
          className="
            group 
            border border-emerald-100 
            bg-white/90 
            rounded-2xl 
            shadow-[0_4px_20px_rgba(0,0,0,0.05)] 
            hover:shadow-[0_8px_24px_rgba(0,0,0,0.12)]
            hover:-translate-y-1.5 
            transition-all 
            duration-500
            overflow-hidden
            backdrop-blur
          "
        >
          {/* IMAGE SECTION */}
          <div className="relative h-44 overflow-hidden">
            <img
              src={feature.img}
              alt={feature.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/0 to-black/0" />

            <div className="
              absolute top-3 left-3 
              px-3 py-1.5 
              rounded-full 
              text-[10px] md:text-[11px] 
              uppercase font-semibold tracking-wider
              bg-black/40 
              text-white/95 
              backdrop-blur-sm
              shadow-sm
            ">
              {index === 0 && "Panchakarma"}
              {index === 1 && "Patient Care"}
              {index === 2 && "Manufacturing"}
              {index === 3 && "Diet & Lifestyle"}
              {index > 3 && "Ayurveda"}
            </div>
          </div>

          {/* CONTENT */}
          <CardContent className="p-6 flex flex-col h-full space-y-4">
            <h3 className="text-lg md:text-xl font-bold text-emerald-900 leading-snug">
              {feature.title}
            </h3>

            <p className="text-sm text-muted-foreground flex-1 leading-relaxed">
              {feature.description}
            </p>

            {/* BOTTOM ROW */}
            <div className="flex items-center justify-between text-xs text-muted-foreground mt-4 pt-3 border-t border-dashed">
              <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Clinic Approved
              </span>

              <button
                onClick={() => navigate("/contact")}
                className="text-primary font-semibold hover:underline hover:text-primary/80"
              >
                Know more →
              </button>
            </div>
          </CardContent>

          {/* Decorative bottom glow */}
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-700"></div>
        </Card>
      ))}

    </div>
  </div>
</div>


      {/* WHY CHOOSE AAGNA */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid gap-10 lg:grid-cols-[1.2fr,1fr] items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Why Choose <span className="text-primary">Aagna Naturals</span>?
              </h2>
              <p className="text-muted-foreground mb-6 max-w-xl">
                We don&rsquo;t just sell products; we design holistic wellness
                journeys. Every oil, powder, and therapy protocol is inspired by
                Ayurvedic science and refined by real patient experience.
              </p>

              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-2xl bg-muted/60 border border-muted">
                  <p className="font-semibold mb-1">Clinic-backed Products</p>
                  <p className="text-muted-foreground">
                    Formulations used in daily patient care, not just
                    theoretical recipes.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-muted/60 border border-muted">
                  <p className="font-semibold mb-1">Personalised Guidance</p>
                  <p className="text-muted-foreground">
                    Diet, lifestyle, and routine recommendations for your
                    prakriti.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-muted/60 border border-muted">
                  <p className="font-semibold mb-1">Honest Ingredients</p>
                  <p className="text-muted-foreground">
                    Transparent sourcing and traditional processing methods.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-muted/60 border border-muted">
                  <p className="font-semibold mb-1">Long-term Wellness</p>
                  <p className="text-muted-foreground">
                    Focus on root-cause healing rather than quick fixes.
                  </p>
                </div>
              </div>
            </div>

            {/* Small stats card */}
            <div className="bg-earth-dark text-white rounded-3xl p-6 md:p-8 shadow-xl space-y-5">
              <h3 className="text-xl font-semibold mb-1">
                Ayurveda that feels like home.
              </h3>
              <p className="text-sm text-white/80">
                From first consultation to follow-up, we ensure you feel heard,
                understood, and guided at every step.
              </p>

              <div className="grid grid-cols-3 gap-4 text-center text-xs">
                <div>
                  <p className="text-2xl md:text-3xl font-bold text-emerald-300">
                    2+
                  </p>
                  <p className="text-white/70 mt-1">Years of practice</p>
                </div>
                <div>
                  <p className="text-2xl md:text-3xl font-bold text-emerald-300">
                    500+
                  </p>
                  <p className="text-white/70 mt-1">Happy patients</p>
                </div>
                <div>
                  <p className="text-2xl md:text-3xl font-bold text-emerald-300">
                    50+
                  </p>
                  <p className="text-white/70 mt-1">Herbal products</p>
                </div>
              </div>

              <Button
                variant="outline"
                onClick={() => navigate("/contact")}
                className="w-full border-white/40 text-black hover:bg:white/10 mt-2"
              >
                Book a Consultation
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <div className="py-20 bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Begin Your Wellness Journey?
          </h2>
          <p className="text-base md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join others who have transformed their health with authentic
            Ayurvedic care and Aagna&apos;s nature-powered formulations.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button
              size="lg"
              onClick={() => navigate("/products")}
              className="px-8 rounded-full"
            >
              Explore Products
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/contact")}
              className="rounded-full"
            >
              Talk to Our Team
            </Button>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="border-t bg-earth-dark text-white/90 mt-auto pb-14">
        <div className="container mx-auto px-4 py-12 grid gap-10 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="text-2xl font-semibold">Aagna Naturals</h3>
            <p className="text-sm md:text-base text-white/80 max-w-md">
              Aagna Naturals brings you carefully curated Ayurvedic products
              inspired by traditional wisdom and crafted for modern lifestyles.
              Protect, nourish, and balance your body with nature-first
              formulations.
            </p>

            {/* SOCIAL LINKS */}
            <div className="flex items-center gap-4 mt-2">
              <a
                href="https://m.facebook.com/100094919328017/about/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary"
              >
                <Facebook className="w-6 h-6" />
              </a>

              <a
                href="https://www.instagram.com/aagnanaturals/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary"
              >
                <Instagram className="w-6 h-6" />
              </a>

              <a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=aagnanaturals@gmail.com&su=Enquiry&body=Hello%20Aagna,"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary"
              >
                <Mail className="w-6 h-6" />
              </a>

              <a href="tel:+94770612310" className="hover:text-primary">
                <Phone className="w-6 h-6" />
              </a>

              <a
                href="https://maps.app.goo.gl/qxFecF8zWVQTGvYg8"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary"
              >
                <MapPin className="w-6 h-6" />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-lg font-semibold mb-3">Shop</h4>
            <ul className="space-y-2 text-sm md:text-base">
              <li>
                <button
                  onClick={() => navigate("/products")}
                  className="hover:text-primary"
                >
                  All Products
                </button>
              </li>

              {/* 🔗 Footer filters → Products page with category */}
              <li>
                <button
                  onClick={() => navigate("/products?category=skin care")}
                  className="hover:text-primary"
                >
                  Skin Care
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/products?category=hair care")}
                  className="hover:text-primary"
                >
                  Hair Care
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/products?category=others")}
                  className="hover:text-primary"
                >
                  Other Products
                </button>
              </li>
            </ul>
          </div>

          {/* More */}
          <div>
            <h4 className="text-lg font-semibold mb-3">More</h4>
            <ul className="space-y-2 text-sm md:text-base">
              <li>
                <button
                  onClick={() => navigate("/about")}
                  className="hover:text-primary"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/contact")}
                  className="hover:text-primary"
                >
                  Contact &amp; Support
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/auth")}
                  className="hover:text-primary"
                >
                  Login / Sign Up
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/privacy")}
                  className="hover:text-primary"
                >
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* ⭐ UPDATED BOTTOM BAR WITH DEV CREDIT */}
        <div className="border-t border-white/10">
          <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-3 mb-4">
            <p className="text-xs md:text-sm text-white/70 text-center md:text-left">
              © {new Date().getFullYear()} Aagna Naturals. All rights reserved.
            </p>

            <div className="flex flex-col md:flex-row items-center gap-2 md:gap-3">
              <p className="text-xs md:text-sm text-white/60 text-center md:text-left">
                Crafted with care for holistic wellness.
              </p>

              <span className="inline-block w-px h-4 bg-white/20" />

              {/* Dev credit – premium chip style, clickable to LinkedIn */}
              <a
                href="https://www.linkedin.com/in/selventhiran-ajith-b4699b351?utm_source=share_via&utm_content=profile&utm_medium=member_android"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-[11px] md:text-xs tracking-wide uppercase hover:border-primary/60 hover:bg-white/10 transition relative z-[60]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-sm" />
                <span className="font-semibold text-white/80">
                 Developed by
                </span>
                <span className="font-bold bg-gradient-to-r from-emerald-300 via-primary to-amber-300 bg-clip-text text-transparent">
                  Selventhiran Ajith
                </span>
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* ⭐ MINI ASSISTANT FLOATING (NO LOGIC CHANGE TO PAGE) */}
      <MiniAssistant />
    </div>
  );
};

export default Index;
