import { Navbar } from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/70 via-background to-muted/30">
      <Navbar />

      <main className="container mx-auto px-4 py-16 max-w-4xl">
        {/* Header */}
        <header className="mb-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-1 text-xs font-medium text-emerald-800 mb-4">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Privacy & Data Protection
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-3 tracking-tight">
            Privacy <span className="text-primary">Policy</span>
          </h1>
          <p className="text-muted-foreground">
            This Privacy Policy explains how AyurVeda Shop (&quot;we&quot;,
            &quot;us&quot;, &quot;our&quot;) collects, uses, and protects your
            personal information when you use our website and services.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs md:text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 border border-emerald-50">
              🔒 We respect your privacy and handle your data with care.
            </span>
            <span className="text-[11px] md:text-xs">
              Last updated: <span className="font-medium">2025</span>
            </span>
          </div>
        </header>

        {/* Policy Content */}
        <Card className="border border-emerald-50 bg-white/95 shadow-[var(--shadow-card)] rounded-2xl">
          <CardContent className="p-6 md:p-8">
            <div className="space-y-8 text-sm md:text-base text-muted-foreground leading-relaxed">
              <section>
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  1. Information We Collect
                </h2>
                <ul className="list-disc list-inside space-y-1">
                  <li>
                    <span className="font-medium text-foreground">
                      Account details:
                    </span>{" "}
                    Name, email address, phone number, and password when you
                    create an account.
                  </li>
                  <li>
                    <span className="font-medium text-foreground">
                      Order information:
                    </span>{" "}
                    Shipping address, billing details (handled through secure
                    payment gateways), and purchase history.
                  </li>
                  <li>
                    <span className="font-medium text-foreground">
                      Technical data:
                    </span>{" "}
                    IP address, browser type, device information, and usage
                    patterns to improve our website.
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  2. How We Use Your Information
                </h2>
                <p className="mb-2">
                  We use your personal information for the following purposes:
                </p>
                <ul className="list-disc list-inside space-y-1">
                  <li>To process and deliver your orders.</li>
                  <li>To manage your account and provide customer support.</li>
                  <li>
                    To send important updates, such as order status or policy
                    changes.
                  </li>
                  <li>To improve our website, products, and user experience.</li>
                  <li>
                    To send occasional wellness tips or offers (only if you opt
                    in).
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  3. Cookies &amp; Tracking
                </h2>
                <p>
                  We may use cookies and similar technologies to remember your
                  preferences, keep you logged in, and understand how you use
                  our website. You can control cookies through your browser
                  settings, but some features may not work correctly if cookies
                  are disabled.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  4. Data Protection &amp; Security
                </h2>
                <p>
                  We take reasonable technical and organizational measures to
                  protect your personal information from unauthorized access,
                  loss, or misuse. Payment information is handled securely by
                  trusted payment gateways and is not stored directly on our
                  servers.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  5. Sharing of Information
                </h2>
                <p className="mb-2">We do not sell your personal data.</p>
                <p>We may share information only with:</p>
                <ul className="list-disc list-inside space-y-1 mt-1">
                  <li>
                    Service providers (like payment gateways, delivery partners)
                    who help us fulfill your orders.
                  </li>
                  <li>
                    Authorities, if required by law or to protect our legal
                    rights.
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  6. Your Rights
                </h2>
                <p>You may have the right to:</p>
                <ul className="list-disc list-inside space-y-1 mt-1">
                  <li>Access the personal information we hold about you.</li>
                  <li>Request correction of inaccurate or incomplete data.</li>
                  <li>
                    Request deletion of your data, subject to legal and
                    legitimate business requirements.
                  </li>
                  <li>Opt out of marketing communications at any time.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  7. Updates to This Policy
                </h2>
                <p>
                  We may update this Privacy Policy from time to time. Any
                  changes will be posted on this page with an updated &quot;Last
                  updated&quot; date.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  8. Contact Us
                </h2>
                <p>
                  If you have any questions about this Privacy Policy or how we
                  handle your data, please contact us at:
                </p>
                <p className="mt-2">
                  <span className="font-medium text-foreground">Email:</span>{" "}
                  aagnanaturals@gmail.com
                </p>
              </section>

             
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default PrivacyPolicy;
