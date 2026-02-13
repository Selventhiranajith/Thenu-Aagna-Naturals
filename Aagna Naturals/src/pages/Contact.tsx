import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Phone, MapPin, Clock, MessageCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

const Contact = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/70 via-background to-muted/40">
      <Navbar />

      <main className="container mx-auto px-4 py-16 max-w-5xl">
        {/* Header */}
        <section className="mb-12 text-center space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-1 text-xs font-medium text-emerald-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Aagna Naturals • Support & Enquiries
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-1 tracking-tight">
            Contact <span className="text-primary">Us</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Have a question about a product, your order, or Ayurveda in general?
            Send us a message and we&apos;ll be happy to help.
          </p>

          <p className="text-xs md:text-sm text-muted-foreground">
            We usually reply within{" "}
            <span className="font-semibold text-foreground">24 hours</span>.
          </p>
        </section>

        <div className="grid gap-10 md:grid-cols-[1.3fr,1fr] items-start">
          {/* Contact Form */}
          <Card className="border-none shadow-[var(--shadow-card)] rounded-2xl bg-white/95">
            <CardContent className="p-6 md:p-8">
              <h2 className="text-xl font-semibold mb-2">Send a Message</h2>
              <p className="text-sm text-muted-foreground mb-6">
                Fill in the form below. Our team will contact you through email
                or phone based on your preference.
              </p>

              <form
                className="space-y-4"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const data = new FormData(form);

                  const name = data.get("name") as string;
                  const email = data.get("email") as string;
                  const phone = data.get("phone") as string;
                  const subject = data.get("subject") as string;
                  const message = data.get("message") as string;

                  const { error } = await supabase
                    .from("contact_messages")
                    .insert([{ name, email, phone, subject, message }]);

                  if (error) {
                    toast.error("Failed to send message.");
                    console.log(error);
                  } else {
                    toast.success("Message sent successfully!");
                    form.reset();
                  }
                }}
              >
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Name
                    </label>
                    <Input
                      name="name"
                      placeholder="Your full name"
                      required
                      className="h-11"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Email
                    </label>
                    <Input
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      required
                      className="h-11"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Phone (optional)
                  </label>
                  <Input
                    name="phone"
                    type="tel"
                    placeholder="+94 / etc."
                    className="h-11"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Subject
                  </label>
                  <Input
                    name="subject"
                    placeholder="How can we help you?"
                    required
                    className="h-11"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Message
                  </label>
                  <Textarea
                    name="message"
                    rows={5}
                    placeholder="Write your message here..."
                    required
                    className="resize-none"
                  />
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Please include your health concern / product name
                    for a faster response.
                  </p>
                </div>

                <Button
                  type="submit"
                  className="mt-3 w-full md:w-auto rounded-full px-8"
                >
                  Send Message
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Contact Info */}
          <div className="space-y-4">
            <Card className="border-none shadow-[var(--shadow-card)] rounded-2xl bg-white/95">
              <CardContent className="p-6 space-y-5">
                <h2 className="text-xl font-semibold mb-1">
                  Contact Details
                </h2>
                <p className="text-sm text-muted-foreground mb-2">
                  You can also reach us directly through phone, email, or
                  WhatsApp for quick support.
                </p>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 mt-1 text-primary" />
                    <div>
                      <p className="font-medium">Email</p>
                      <p className="text-sm text-muted-foreground">
                        aagnanaturals@gmail.com
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 mt-1 text-primary" />
                    <div>
                      <p className="font-medium">Phone</p>
                      <p className="text-sm text-muted-foreground">
                        +94 77 061 2310
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 mt-1 text-primary" />
                    <div>
                      <p className="font-medium">Address</p>
                      <p className="text-sm text-muted-foreground">
                        Aagna Naturals,
                        <br />
                        343, Banskshall Street,
                        <br />
                        Jaffna, Sri Lanka
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 mt-1 text-primary" />
                    <div>
                      <p className="font-medium">Support Hours</p>
                      <p className="text-sm text-muted-foreground">
                        Monday – Sunday, 9:00 AM to 9:00 PM
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="pt-4 border-t border-dashed border-muted space-y-3">
                  <p className="text-xs text-muted-foreground">
                    Prefer direct contact? Use any of the quick options below.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full"
                      onClick={() => window.open("tel:+94770612310")}
                    >
                      <Phone className="w-4 h-4 mr-1.5" />
                      Call Now
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full"
                      onClick={() =>
                        window.open(
                          "mailto:aagnanaturals@gmail.com?subject=Enquiry"
                        )
                      }
                    >
                      <Mail className="w-4 h-4 mr-1.5" />
                      Send Email
                    </Button>
                    <Button
                      size="sm"
                      className="rounded-full bg-green-600 hover:bg-green-700 text-white"
                      onClick={() =>
                        window.open("https://wa.me/94770612310", "_blank")
                      }
                    >
                      <MessageCircle className="w-4 h-4 mr-1.5" />
                      WhatsApp
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Small info card */}
            <Card className="border-none shadow-[var(--shadow-card)] rounded-2xl bg-emerald-50">
              <CardContent className="p-4 text-sm text-emerald-900 space-y-2">
                <p className="font-semibold">Ayurvedic Advice Disclaimer</p>
                <p className="text-xs">
                  Messages sent through this form are for general guidance only
                  and do not replace an in-person consultation with an Ayurvedic
                  doctor or healthcare professional.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Contact;
