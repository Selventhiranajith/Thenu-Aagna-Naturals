import { Navbar } from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Leaf, Heart, ShieldCheck, Sparkles, Star } from "lucide-react";

const About = () => {
  const values = [
    {
      icon: Leaf,
      title: "Rooted in Tradition",
      desc: "Our formulations are inspired by ancient Ayurvedic texts and traditional home remedies.",
    },
    {
      icon: Heart,
      title: "Wellness First",
      desc: "Every product is crafted to support balance of mind, body, and spirit.",
    },
    {
      icon: ShieldCheck,
      title: "Safety & Purity",
      desc: "We focus on clean ingredients, safe processes, and transparent sourcing.",
    },
    {
      icon: Sparkles,
      title: "Modern & Convenient",
      desc: "Easy online shopping, clear information, and friendly support for your wellness journey.",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/70 via-background to-muted/30 relative">

      {/* Glow Decorations */}
      <div className="absolute top-20 -left-10 w-40 h-40 bg-emerald-200/40 rounded-full blur-3xl"></div>
      <div className="absolute bottom-10 right-0 w-56 h-56 bg-emerald-100/40 rounded-full blur-3xl"></div>

      <Navbar />

      <main className="container mx-auto px-4 py-16 max-w-5xl space-y-20">

        {/* HERO SECTION */}
        <section className="text-center relative">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-1 text-xs font-medium text-emerald-800 mb-4">
            <Leaf className="h-4 w-4" />
            Ayurveda • Wellness • Trust
          </div>

          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            About <span className="text-primary">Aagna Naturals</span>
          </h1>

          {/* Divider */}
          <div className="flex justify-center my-4">
            <div className="h-1 w-24 bg-gradient-to-r from-emerald-500 to-emerald-700 rounded-full"></div>
          </div>

          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
            Aagna Naturals was created with a simple intention – to bring
            authentic, trustworthy Ayurvedic products closer to you, in a way
            that fits modern life while respecting ancient wisdom.
          </p>
        </section>

        {/* STORY + DIFFERENCE SECTION */}
        <section className="grid gap-10 md:grid-cols-2 items-start">

          {/* LEFT SIDE */}
          <div className="space-y-4 animate-fade-in text-center md:text-left">
            <h2 className="text-2xl font-bold text-center md:text-center">
              Our Story
            </h2>

            <p className="text-muted-foreground">
              We started as a small initiative dedicated to herbal wellness and
              traditional remedies. Over time, we realized that many people were
              searching for genuine Ayurvedic products but felt overwhelmed by
              confusing options and inconsistent quality.
            </p>

            <p className="text-muted-foreground">
              Aagna Naturals was born to solve this. We carefully curate
              products that align with classical Ayurvedic principles, check
              ingredients, verify sources, and present them in a clean,
              easy-to-understand way.
            </p>

            <p className="text-muted-foreground">
              Whether you are just starting your wellness journey or already
              familiar with Ayurveda, we want to be your trusted companion for
              daily self-care and long-term health.
            </p>

            {/* Highlight */}
            <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50/60 px-4 py-3 text-sm text-emerald-900 shadow-sm">
              <p className="font-semibold mb-1 flex items-center gap-2">
                <Star className="h-4 w-4 text-primary" /> Our Intention
              </p>
              <p>
                To make Ayurvedic care feel simple, approachable, and truly
                useful in your everyday routine.
              </p>
            </div>
          </div>

          {/* RIGHT SIDE */}
          <Card className="border-none shadow-xl rounded-2xl bg-white/95 animate-slide-up">
            <CardContent className="p-6 space-y-5">
              <h3 className="text-xl font-semibold mb-2 text-center md:text-left">
                What Makes Us Different?
              </h3>

              <ul className="space-y-3 text-sm md:text-base text-muted-foreground">
                <li>• Authentic, traditional formulations</li>
                <li>• Herbal, plant-based & nature-first ingredients</li>
                <li>• Clear usage guidance & honest details</li>
                <li>• Friendly support for your wellness needs</li>
              </ul>

              <div className="pt-4 border-t border-dashed border-muted flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span className="rounded-full bg-muted/60 px-3 py-1">
                  🌿 Ayurveda-focused
                </span>
                <span className="rounded-full bg-muted/60 px-3 py-1">
                  🧴 Carefully selected products
                </span>
                <span className="rounded-full bg-muted/60 px-3 py-1">
                  💬 Human-first support
                </span>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* CORE VALUES */}
        <section className="space-y-6 animate-fade-in">
          <h2 className="text-2xl font-bold text-center">Our Core Values</h2>

          <p className="text-sm md:text-base text-muted-foreground max-w-3xl mx-auto text-center">
            These values guide every product we select, every recommendation we
            make, and every conversation we have with you.
          </p>

          <div className="grid gap-6 md:grid-cols-2">
            {values.map((item, idx) => (
              <Card
                key={idx}
                className="border-none shadow-lg hover:shadow-2xl hover:-translate-y-1 
                transition-all duration-300 rounded-2xl bg-white/95"
              >
                <CardContent className="p-6 flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <item.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-1">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* FOUNDER SECTION */}
        <section className="pt-10">
          <Card className="border-none shadow-xl rounded-2xl bg-gradient-to-r from-emerald-50 to-emerald-100/80 animate-slide-up">
            <CardContent className="p-8 md:p-10 flex flex-col md:flex-row items-center gap-8">

              {/* Founder Image */}
              <div className="w-32 h-32 rounded-full overflow-hidden shadow-xl border border-emerald-200">
                <img
                  src="/founder.png"
                  alt="Founder"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Founder Details */}
              <div className="flex-1 text-center md:text-left">
                <h3 className="text-2xl font-bold mb-1">Thevarajah Thenushan</h3>
                <p className="text-emerald-900 text-sm md:text-base mb-3">
                  Founder & Director — Aagna Naturals
                </p>

                <p className="text-sm md:text-base text-emerald-900/80 leading-relaxed">
                  “My goal is simple — to make pure, effective Ayurvedic
                  solutions accessible to everyone. Aagna Naturals is my promise
                  to deliver honesty, quality, and care in every product you
                  bring into your home.”
                </p>
              </div>

            </CardContent>
          </Card>
        </section>

        {/* PROMISE SECTION */}
        <section className="mt-6 animate-fade-in">
          <Card className="border-none shadow-xl rounded-2xl bg-gradient-to-r from-emerald-50 to-emerald-100/80">
            <CardContent className="p-8 md:p-10 flex flex-col md:flex-row md:items-center gap-6">
              <div className="flex-1">
                <h3 className="text-xl font-semibold mb-2">
                  The Aagna Naturals Promise
                </h3>
                <p className="text-sm md:text-base text-emerald-900 mb-2">
                  We’re not just another store. We&apos;re here to make Ayurveda
                  feel personal, gentle, and reliable.
                </p>
                <p className="text-xs md:text-sm text-emerald-900/80">
                  Every product you see here is chosen with care — keeping your
                  safety, daily comfort, and long-term wellness in mind.
                </p>
              </div>

              <div className="flex flex-col gap-2 text-sm text-emerald-900">
                <p>✔ Thoughtfully curated Ayurvedic products</p>
                <p>✔ Simple, honest information</p>
                <p>✔ Support for your unique wellness journey</p>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
};

export default About;
