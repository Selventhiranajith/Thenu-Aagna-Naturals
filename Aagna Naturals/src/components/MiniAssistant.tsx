import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import {
  MessageCircle,
  X,
  Leaf,
  BookOpen,
  Stethoscope,
  Loader2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

type Product = {
  id: string;
  name: string;
  description?: string | null;
  benefits?: string | null;
  ingredients?: string | null;
  usage_instructions?: string | null;
  category?: string | null;
  // optional future field – not selected now
  category_name?: string | null;
};

type Blog = {
  id: string;
  title: string;
  excerpt?: string | null;
  content?: string | null;
  category?: string | null;
};

type ClinicService = {
  id: string;
  name: string;
  description?: string | null;
  benefits?: string | null;
  available_days?: string | null;
  available_time?: string | null;
  address?: string | null;
};

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  products?: Product[];
  blogs?: Blog[];
  clinics?: ClinicService[];
};

const normalize = (val?: string | null) => (val || "").toLowerCase().trim();

// convert any text to word list
const getWords = (text: string) =>
  text
    .toLowerCase()
    .split(/[\s,.;!?()\-_/]+/g)
    .filter(Boolean);

export const MiniAssistant = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text:
        "Hi 👋 I’m Aagna Helper. You can ask about skin / hair issues, Ayurveda products, clinic treatments, or basic Ayurveda doubts. I’ll search from our products, blogs, and clinic details for you.",
    },
  ]);

  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const navigate = useNavigate();

  // ⭐ Auto-scroll to last message whenever messages or thinking state changes
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, isThinking]);

  // ⭐ PRODUCTS – explicit generic + light supabase type
  const {
    data: products,
    isLoading: loadingProducts,
  } = useQuery<Product[]>({
    queryKey: ["assistant-products"],
    queryFn: async (): Promise<Product[]> => {
      const { data, error } = await (supabase as any)
        .from("products")
        .select(
          "id, name, description, benefits, ingredients, usage_instructions, category"
        );
      if (error) throw error;
      return (data ?? []) as Product[];
    },
  });

  // ⭐ BLOGS – explicit generic
  const {
    data: blogs,
    isLoading: loadingBlogs,
  } = useQuery<Blog[]>({
    queryKey: ["assistant-blogs"],
    queryFn: async (): Promise<Blog[]> => {
      const { data, error } = await (supabase as any)
        .from("blogs")
        .select("id, title, excerpt, content, category");
      if (error) throw error;
      return (data ?? []) as Blog[];
    },
  });

  // ⭐ CLINIC SERVICES – explicit generic
  const {
    data: clinics,
    isLoading: loadingClinics,
  } = useQuery<ClinicService[]>({
    queryKey: ["assistant-clinics"],
    queryFn: async (): Promise<ClinicService[]> => {
      const { data, error } = await (supabase as any)
        .from("clinic_services")
        .select(
          "id, name, description, benefits, available_days, available_time, address"
        )
        .eq("is_active", true);
      if (error) throw error;
      return (data ?? []) as ClinicService[];
    },
  });

  const isKnowledgeLoading = loadingProducts || loadingBlogs || loadingClinics;

  const handleAsk = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    // show user message immediately
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    const textLower = trimmed.toLowerCase();

    // 🔹 1) Casual greeting replies (hi / hello / vanakkam / hey / hai)
    if (
      /(^|\b)(hi|hello|hey|hai|vanakkam)\b/.test(textLower)
    ) {
      setIsThinking(true);
      setTimeout(() => {
        const reply: ChatMessage = {
          id: `a-greet-${Date.now()}`,
          role: "assistant",
          text:
            "Hello 👋 Nice to meet you! Naa Aagna Helper 😊\n\n" +
            "Neenga enna venumnaalum kelunga – skin problem, hair fall, immunity, clinic treatment, illa just basic Ayurveda doubt… naan namma site-la irukkura products, blogs & clinic details la irundhu unga-ku suggestions kudukuren.",
        };
        setMessages((prev) => [...prev, reply]);
        setIsThinking(false);
      }, 800);
      return;
    }

    // 🔹 2) Ask name → who are you / your name
    if (
      textLower.includes("name") ||
      textLower.includes("who are you") ||
      textLower.includes("who r u")
    ) {
      setIsThinking(true);
      setTimeout(() => {
        const reply: ChatMessage = {
          id: `a-name-${Date.now()}`,
          role: "assistant",
          text:
            "Naan Aagna Helper 🤝\n\n" +
            "I’m a small assistant for Aagna Naturals website. Ungaloda kelvi-ku answer panna, namma products, blogs, clinic services details ellaame use pannuren. Doctor illa, but unga doubts-ku right place-ku (product / blog / clinic) guide panna try pannuren 🙂",
        };
        setMessages((prev) => [...prev, reply]);
        setIsThinking(false);
      }, 900);
      return;
    }

    // 🔹 3) Contact / Gmail / Email / Phone / WhatsApp
    if (
      textLower.includes("contact") ||
      textLower.includes("phone") ||
      textLower.includes("mobile") ||
      textLower.includes("number") ||
      textLower.includes("whatsapp") ||
      textLower.includes("gmail") ||
      textLower.includes("email") ||
      textLower.includes("mail id")
    ) {
      setIsThinking(true);
      setTimeout(() => {
        const reply: ChatMessage = {
          id: `a-contact-${Date.now()}`,
          role: "assistant",
          text:
            "Thanks for asking about contact details 😊\n\n" +
            "📩 **Email / Gmail**: Unga-ku latest official email & contact details website-la footer la irukkum, and also *Contact* page-la clear-aa mention pannirukkom.\n\n" +
            "📱 **Phone / WhatsApp**: Site-la WhatsApp / Call icon iruntha adhula click pannina straight-aa namma team kitta reach aagidu.\n\n" +
            "If you’re not able to find it, please go to **Contact** menu in the top navigation — anga full address, phone, email ellam update pannirupom 🙂",
        };
        setMessages((prev) => [...prev, reply]);
        setIsThinking(false);
      }, 1000);
      return;
    }

    // 🔹 4) If data still loading
    if (isKnowledgeLoading) {
      setIsThinking(true);
      setTimeout(() => {
        const loadingMsg: ChatMessage = {
          id: `a-loading-${Date.now()}`,
          role: "assistant",
          text:
            "Currently I’m still loading our products, blogs, and clinic details from the site… ⏳\n\n" +
            "Koncjam neram-la data full load aagidum. Appuram intha kelviya marupadi ketka try pannunga 🙂",
        };
        setMessages((prev) => [...prev, loadingMsg]);
        setIsThinking(false);
      }, 800);
      return;
    }

    const allProducts = products || [];
    const allBlogs = blogs || [];
    const allClinics = clinics || [];

    const qLower = textLower;
    const queryWords = getWords(trimmed); // ["nigra", "cold", "relief", "oil", ...]

    // Some simple intent detection for tone
    const isProductFocus = ["product", "oil", "powder", "cream", "tablet"].some(
      (w) => qLower.includes(w)
    );
    const isClinicFocus = ["clinic", "treatment", "therapy", "doctor"].some(
      (w) => qLower.includes(w)
    );
    const isSkinFocus = ["skin", "pimple", "acne", "glow"].some((w) =>
      qLower.includes(w)
    );
    const isHairFocus = ["hair", "dandruff", "hair fall"].some((w) =>
      qLower.includes(w)
    );

    // Helper: check if any word appears in the search string
    const containsAnyWord = (searchStr: string) => {
      const s = searchStr.toLowerCase();
      // full-question include (like normal search bar)
      if (s.includes(qLower)) return true;
      // per word include
      return queryWords.some((w) => s.includes(w));
    };

    setIsThinking(true);

    // small delay to show typing / thinking loader
    setTimeout(() => {
      // ⭐ PRODUCTS MATCH – like your Products search but across description + benefits + ingredients
      const matchedProducts = allProducts
        .filter((p) => {
          const searchStr =
            `${normalize(p.name)} ` +
            `${normalize(p.description)} ` +
            `${normalize(p.benefits)} ` +
            `${normalize(p.ingredients)} ` +
            `${normalize(p.usage_instructions)} ` +
            `${normalize(p.category)}`;
          return containsAnyWord(searchStr);
        })
        .slice(0, 5);

      // BLOGS → title + excerpt + content + category
      const matchedBlogs = allBlogs
        .filter((b) => {
          const searchStr =
            `${normalize(b.title)} ` +
            `${normalize(b.excerpt)} ` +
            `${normalize(b.content)} ` +
            `${normalize(b.category)}`;
          return containsAnyWord(searchStr);
        })
        .slice(0, 5);

      // CLINIC → name + description + benefits + days + address
      const matchedClinics = allClinics
        .filter((c) => {
          const searchStr =
            `${normalize(c.name)} ` +
            `${normalize(c.description)} ` +
            `${normalize(c.benefits)} ` +
            `${normalize(c.available_days)} ` +
            `${normalize(c.address)}`;
          return containsAnyWord(searchStr);
        })
        .slice(0, 5);

      const nothingMatched =
        matchedProducts.length === 0 &&
        matchedBlogs.length === 0 &&
        matchedClinics.length === 0;

      let responseIntro =
        "Here’s what I found based on your question 👇";

      if (isProductFocus) {
        responseIntro =
          "Based on your question, these product and content suggestions might be helpful 👇";
      } else if (isClinicFocus) {
        responseIntro =
          "You seem to be asking about treatments / clinic services. Please check these options 👇";
      } else if (isSkinFocus) {
        responseIntro =
          "You’re asking about skin care. These products, articles, and treatments may support your concern 👇";
      } else if (isHairFocus) {
        responseIntro =
          "You’re asking about hair care. I’ve highlighted some relevant products and content 👇";
      }

      let assistantMsg: ChatMessage;

      if (nothingMatched) {
        const noDataAtAll =
          allProducts.length === 0 &&
          allBlogs.length === 0 &&
          allClinics.length === 0;

        // ❌ No match
        assistantMsg = {
          id: `a-none-${Date.now()}`,
          role: "assistant",
          text: noDataAtAll
            ? "Right now, our products, blogs, and clinic details are not fully added to the site. " +
              "Because of that, I’m not able to suggest anything accurately.\n\n" +
              "Please check our main pages or contact us on WhatsApp / Contact page for more guidance 🙂"
            : "I couldn’t find an exact match inside our products, blogs, or clinic details for the words you typed 😌\n\n" +
              "Try using more direct keywords like:\n" +
              "• “Nigra cold relief oil”\n" +
              "• “pimple / acne care”\n" +
              "• “hair fall Ayurveda”\n\n" +
              "Then ask me again, I’ll search once more 🙂",
        };
      } else {
        // ✅ Found some results
        const parts: string[] = [];

        if (matchedProducts.length > 0) {
          parts.push(`• Products matched: ${matchedProducts.length}`);
        }
        if (matchedBlogs.length > 0) {
          parts.push(`• Blog posts matched: ${matchedBlogs.length}`);
        }
        if (matchedClinics.length > 0) {
          parts.push(`• Clinic treatments matched: ${matchedClinics.length}`);
        }

        const summaryLine =
          parts.length > 0 ? "\n\n" + parts.join("\n") : "";

        assistantMsg = {
          id: `a-res-${Date.now()}`,
          role: "assistant",
          text:
            responseIntro +
            summaryLine +
            "\n\nYou can tap any of the suggestions below to open the full details.",
          products: matchedProducts,
          blogs: matchedBlogs,
          clinics: matchedClinics,
        };
      }

      setMessages((prev) => [...prev, assistantMsg]);
      setIsThinking(false);
    }, 900); // ~1s delay to make thinking bubble visible
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAsk(input);
  };

  const quickAsk = (text: string) => {
    setInput("");
    handleAsk(text);
  };

  return (
    <>
      {/* Floating Button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full bg-primary text-white px-4 py-2 shadow-lg hover:shadow-xl transition-shadow"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline text-sm font-medium">
          Aagna Helper
        </span>
      </button>

      {/* Chat Panel + Outside Click Close */}
      {open && (
        <>
          {/* 🔹 Transparent overlay → click outside to close */}
          <div
            className="fixed inset-0 z-40 bg-black/0"
            onClick={() => setOpen(false)}
          />

          <div
            className="
              fixed bottom-20 right-4 z-50
              w-[320px] sm:w-[380px]
              rounded-2xl bg-white shadow-2xl border border-emerald-50
              flex flex-col overflow-hidden
              max-h-[70vh]
            "
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b bg-gradient-to-r from-emerald-500 via-emerald-600 to-emerald-700 text-white">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold">Aagna Helper</p>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20">
                    Ayurveda Assistant
                  </span>
                </div>
                <p className="text-[11px] text-emerald-50 mt-0.5">
                  Powered by Thenu • Finds products, blogs &amp; clinic details
                </p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-1 rounded-full hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages (scroll only here) */}
            <div className="flex-1 px-3 py-3 space-y-3 overflow-y-auto text-sm bg-gradient-to-b from-emerald-50/60 to-emerald-50">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs sm:text-sm shadow-sm ${
                      msg.role === "user"
                        ? "bg-primary text-white rounded-br-sm"
                        : "bg-white text-foreground border border-emerald-100 rounded-bl-sm"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`text-[10px] font-medium tracking-wide ${
                          msg.role === "user"
                            ? "text-white/80"
                            : "text-emerald-700"
                        }`}
                      >
                        {msg.role === "user" ? "You" : "Aagna Helper"}
                      </span>
                    </div>

                    <p className="whitespace-pre-wrap leading-snug">
                      {msg.text}
                    </p>

                    {/* Suggestions */}
                    {msg.role === "assistant" &&
                      (msg.products || msg.blogs || msg.clinics) && (
                        <div className="mt-2 space-y-2">
                          {/* Products */}
                          {msg.products && msg.products.length > 0 && (
                            <div>
                              <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 mb-1">
                                <Leaf className="h-3 w-3" />
                                <span>Recommended Products</span>
                              </div>
                              <div className="space-y-1">
                                {msg.products.map((p) => (
                                  <button
                                    key={p.id}
                                    type="button"
                                    onClick={() =>
                                      navigate(`/products/${p.id}`)
                                    }
                                    className="w-full text-left text-[11px] bg-emerald-50 border border-emerald-100 rounded-lg px-2 py-1.5 hover:bg-emerald-100 transition flex flex-col"
                                  >
                                    <span className="font-medium line-clamp-1">
                                      {p.name}
                                    </span>
                                    {p.category && (
                                      <span className="text-[10px] text-emerald-900/80">
                                        {p.category}
                                      </span>
                                    )}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Blogs */}
                          {msg.blogs && msg.blogs.length > 0 && (
                            <div>
                              <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 mb-1">
                                <BookOpen className="h-3 w-3" />
                                <span>Blog Articles</span>
                              </div>
                              <div className="space-y-1">
                                {msg.blogs.map((b) => (
                                  <button
                                    key={b.id}
                                    type="button"
                                    onClick={() => navigate("/blog")}
                                    className="w-full text-left text-[11px] bg-emerald-50 border border-emerald-100 rounded-lg px-2 py-1.5 hover:bg-emerald-100 transition flex flex-col"
                                  >
                                    <span className="font-medium line-clamp-1">
                                      {b.title}
                                    </span>
                                    {b.category && (
                                      <span className="text-[10px] text-emerald-900/80">
                                        {b.category}
                                      </span>
                                    )}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Clinic */}
                          {msg.clinics && msg.clinics.length > 0 && (
                            <div>
                              <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 mb-1">
                                <Stethoscope className="h-3 w-3" />
                                <span>Clinic Treatments</span>
                              </div>
                              <div className="space-y-1">
                                {msg.clinics.map((c) => (
                                  <button
                                    key={c.id}
                                    type="button"
                                    onClick={() => navigate("/clinic")}
                                    className="w-full text-left text-[11px] bg-emerald-50 border border-emerald-100 rounded-lg px-2 py-1.5 hover:bg-emerald-100 transition flex flex-col"
                                  >
                                    <span className="font-medium line-clamp-1">
                                      {c.name}
                                    </span>
                                    {c.available_days && (
                                      <span className="text-[10px] text-emerald-900/80 line-clamp-1">
                                        {c.available_days}
                                      </span>
                                    )}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                  </div>
                </div>
              ))}

              {/* Typing / thinking indicator */}
              {isThinking && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl bg-white border border-emerald-100 px-3 py-2 text-[11px] text-emerald-700 shadow-sm">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>Thinking and matching your question…</span>
                  </div>
                </div>
              )}

              {/* bottom anchor for auto-scroll */}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick buttons & input */}
            <div className="px-3 pt-2 pb-1 bg-white border-t border-emerald-50">
              <div className="flex flex-wrap gap-2 mb-2">
                <button
                  type="button"
                  onClick={() =>
                    quickAsk("hair fall ku enna product use pannalam")
                  }
                  className="text-[11px] px-2 py-1 rounded-full bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                >
                  Hair fall
                </button>
                <button
                  type="button"
                  onClick={() =>
                    quickAsk("skin pimple / acne ku ethu help aagum")
                  }
                  className="text-[11px] px-2 py-1 rounded-full bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                >
                  Skin care
                </button>
                <button
                  type="button"
                  onClick={() =>
                    quickAsk("immunity ku Ayurveda product irukka")
                  }
                  className="text-[11px] px-2 py-1 rounded-full bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                >
                  Immunity
                </button>
                <button
                  type="button"
                  onClick={() =>
                    quickAsk("clinic la enna maari treatment irukku")
                  }
                  className="text-[11px] px-2 py-1 rounded-full bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                >
                  Clinic treatments
                </button>
                <button
                  type="button"
                  onClick={() =>
                    quickAsk("ayurveda basic diet tips sollunga")
                  }
                  className="text-[11px] px-2 py-1 rounded-full bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                >
                  Ayurveda basics
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <input
                  className="flex-1 rounded-full border border-emerald-100 px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-primary/40"
                  placeholder="Type your question here… "
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <Button
                  type="submit"
                  size="sm"
                  className="rounded-full px-3 py-1 h-8 text-xs"
                  disabled={!input.trim()}
                >
                  Send
                </Button>
              </form>

              <p className="mt-1 text-[10px] text-muted-foreground text-center">
                Thanks for using Aagna Helper
              </p>
            </div>
          </div>
        </>
      )}
    </>
  );
};
