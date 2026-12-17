export interface InfoSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface InfoPage {
  slug: string;
  eyebrow: string;
  title: string;
  intro: string;
  sections: InfoSection[];
  faq?: { q: string; a: string }[];
  chatCta?: boolean;
}

export const INFO_PAGES: InfoPage[] = [
  {
    slug: "about",
    eyebrow: "The House",
    title: "Our Story",
    intro:
      "ABS & AMDO London was born from a simple belief: the most memorable things are made slowly, with intention.",
    sections: [
      {
        heading: "Two worlds, one signature",
        paragraphs: [
          "Our house brings together the rich sensory heritage of the East and the considered elegance of London. From the resinous depth of Cambodian oud to the fluid drape of a hand-finished jallabiya, every piece is chosen for the way it makes you feel.",
          "We work with small perfumery houses and skilled artisans who share our obsession with quality. Nothing is mass produced. Every order is checked, wrapped and dispatched by hand from our London studio.",
        ],
      },
      {
        heading: "What we stand for",
        bullets: [
          "Craft over speed — small batches, careful finishing and time taken over every detail.",
          "Honest luxury — exceptional materials, fair prices and no unnecessary mark-up.",
          "Personal service — real people, quick answers and styling advice when you want it.",
          "Thoughtful packaging — signature gift boxes designed to be kept, not thrown away.",
        ],
      },
      {
        heading: "The ABS & AMDO woman and man",
        paragraphs: [
          "Our clients are not defined by age or postcode. They are people who dress for themselves, who understand that a fragrance is a memory before it is a scent, and who appreciate the quiet confidence of something beautifully made.",
          "Whether you are discovering us for the first time or adding to a collection, welcome to the house.",
        ],
      },
    ],
  },
  {
    slug: "craft",
    eyebrow: "The Atelier",
    title: "Our Craft",
    intro:
      "How a bottle of ABS & AMDO perfume or a single jallabiya comes to life.",
    sections: [
      {
        heading: "Perfumery",
        paragraphs: [
          "Each fragrance begins as an idea — a place, a memory, a mood — and is developed in small batches with experienced perfumers. We use high concentrations of precious raw materials, including oud, saffron, Damask rose and white musk, so that a little goes a long way.",
          "Every batch is rested and tested for longevity and balance before it is bottled, capped by hand and sealed in our signature cellophane wrap.",
        ],
      },
      {
        heading: "Embroidery and fabric",
        paragraphs: [
          "Our jallabiyas are cut from fabrics chosen for movement: chiffon, georgette, crepe and plush velvet. Trims and motifs are then hand-guided, from gold metallic thread to crystal and bead work. This is slow work, and that is exactly the point.",
          "Because each piece is finished by hand, small variations are part of its character. No two are perfectly identical.",
        ],
      },
      {
        heading: "Our small-batch promise",
        bullets: [
          "Limited runs, never overproduced.",
          "Each item is quality-checked before it is packed.",
          "If something is not right, our concierge team will make it right.",
        ],
      },
    ],
  },
  {
    slug: "shipping",
    eyebrow: "Client Care",
    title: "Delivery & Shipping",
    intro:
      "Everything you need to know about how your ABS & AMDO order reaches you.",
    sections: [
      {
        heading: "United Kingdom delivery",
        bullets: [
          "Standard UK delivery — £4.95, arrives in 2–4 working days.",
          "Complimentary standard UK delivery on orders of £150 or more (after discounts).",
          "Express UK delivery — £9.95, next working day for orders placed before 2pm Monday–Friday.",
        ],
        paragraphs: [
          "Orders placed after 2pm on Friday, or at the weekend, are prepared on the next working day. During busy gifting periods, please allow one extra working day.",
        ],
      },
      {
        heading: "Packaging and dispatch",
        paragraphs: [
          "Every order is checked and wrapped by hand in our signature gift packaging. Perfumes are sealed and protected for transit; jallabiyas are folded with tissue and sent in protective mailers.",
          "You can check the latest status of your order at any time on our Track Order page using your order number and email address.",
        ],
      },
      {
        heading: "International orders",
        paragraphs: [
          "We currently ship within the United Kingdom through the website. For delivery to the UAE, Saudi Arabia, Europe or elsewhere, email concierge@absandamdo.co.uk with the items you would like and your address, and our team will arrange a tracked quote.",
        ],
      },
    ],
  },
  {
    slug: "returns",
    eyebrow: "Client Care",
    title: "Returns & Exchanges",
    intro:
      "We want you to love your order. If something is not right, here is how returns work.",
    sections: [
      {
        heading: "14-day returns",
        paragraphs: [
          "You may return an item within 14 days of delivery. Jallabiyas must be unworn, unwashed and have all tags attached, in their original packaging. For hygiene reasons, perfumes can only be returned if the outer cellophane seal is unbroken.",
          "Sale items and personalised or altered pieces are final sale unless faulty.",
        ],
      },
      {
        heading: "How to start a return",
        bullets: [
          "Email concierge@absandamdo.co.uk with your order number and the item you wish to return.",
          "Our team will send you return instructions and the returns address.",
          "Send the item back using a tracked service and keep your proof of postage.",
          "Once we receive and check the item, we will confirm your refund or exchange by email.",
        ],
      },
      {
        heading: "Refunds and faulty items",
        paragraphs: [
          "Refunds are made to the original payment method within 5–7 working days of us receiving the returned item. Original delivery charges are non-refundable unless the item was faulty or incorrect.",
          "If your order arrives damaged or you receive the wrong item, email us a photo within 48 hours and we will replace it at no cost to you.",
        ],
      },
    ],
  },
  {
    slug: "sizing",
    eyebrow: "Client Care",
    title: "Size Guide",
    intro:
      "Our jallabiyas are designed with a relaxed, flowing fit. If you are between sizes, size down for a closer fit or stay true to size for an easy drape.",
    sections: [
      {
        heading: "Jallabiya size chart",
        bullets: [
          "S — UK 8–10 · bust up to 34 in · approximately 56 in long",
          "M — UK 12–14 · bust up to 38 in · approximately 56 in long",
          "L — UK 16–18 · bust up to 42 in · approximately 57 in long",
          "XL — UK 20–22 · bust up to 46 in · approximately 57 in long",
          "XXL — UK 24–26 · bust up to 50 in · approximately 58 in long",
        ],
        paragraphs: [
          "All jallabiyas are floor-length with long sleeves and a relaxed cut. They are not tailored to the body. If you would like exact garment measurements for a specific style, our concierge team can help.",
        ],
      },
      {
        heading: "Perfume sizes",
        paragraphs: [
          "Our perfumes are offered in 50 ml and 100 ml sizes. As a guide, 50 ml lasts around 2–3 months with daily wear; 100 ml lasts around 4–6 months. Extrait concentrations are richer, so one to three sprays is usually enough.",
        ],
      },
      {
        heading: "Need help choosing?",
        paragraphs: [
          "Open the chat widget and ask our concierge, or email concierge@absandamdo.co.uk with your usual UK size and the style you are considering. We are happy to advise before you order.",
        ],
      },
    ],
  },
  {
    slug: "faq",
    eyebrow: "Help Centre",
    title: "Frequently Asked Questions",
    intro:
      "Quick answers about ordering, delivery, sizing, payments and returns. Can’t find what you need? Our concierge bot replies instantly, and a stylist is one tap away.",
    sections: [],
    faq: [
      {
        q: "How do I place an order?",
        a: "Add your chosen item and option to your bag, then open the bag and select Secure checkout. Enter your contact and UK delivery details, choose standard or express delivery, apply any discount code, and continue to payment. Once payment is approved, your order is confirmed and you will see it on the Track Order page.",
      },
      {
        q: "What payment methods do you accept?",
        a: "We accept Visa, Mastercard and American Express through Stripe, our encrypted payment partner. All prices are in GBP (£). When Stripe keys are not configured, the store uses a clearly labelled test gateway so you can try the full checkout without a real card.",
      },
      {
        q: "When will my order arrive?",
        a: "Standard UK delivery takes 2–4 working days and costs £4.95. It is free on orders of £150 or more after discounts. Express UK delivery costs £9.95 and is next working day for orders placed before 2pm Monday–Friday. Orders are prepared on working days.",
      },
      {
        q: "How do I track my order?",
        a: "Go to the Track Order page and enter your AMDO- order number and the email address you used at checkout. You will see your order status, items and total. If you ordered as a guest, the same page works — there is no need to create an account.",
      },
      {
        q: "Do you have a size guide?",
        a: "Yes. Our jallabiyas are true to size with a relaxed fit: S (UK 8–10), M (UK 12–14), L (UK 16–18), XL (UK 20–22) and XXL (UK 24–26). If you are between sizes, we suggest sizing down for a closer fit.",
      },
      {
        q: "Can I use more than one discount code?",
        a: "Only one discount code can be used per order. Enter it in the Discount code box in your bag or at checkout and select Apply. The discount is applied before delivery is calculated.",
      },
      {
        q: "What is your returns policy?",
        a: "You can return unworn jallabiyas with tags attached within 14 days of delivery. Perfumes can only be returned if the outer cellophane seal is unbroken, for hygiene reasons. Email concierge@absandamdo.co.uk to start a return.",
      },
      {
        q: "Do you ship outside the UK?",
        a: "The website currently accepts UK orders only. For international delivery, email concierge@absandamdo.co.uk with the items you want and your address, and our team will arrange a tracked quote.",
      },
      {
        q: "Do you offer personal styling or bridal orders?",
        a: "Yes. Our stylists can help you choose coordinating jallabiyas, sizes and gift sets for weddings, Eid or special occasions. Use the chat widget and select Talk to a person, or email concierge@absandamdo.co.uk.",
      },
    ],
    chatCta: true,
  },
  {
    slug: "contact",
    eyebrow: "Client Care",
    title: "Contact Us",
    intro:
      "Our concierge team is here to help with orders, sizing, gifting and everything in between.",
    sections: [
      {
        heading: "Talk to us",
        bullets: [
          "Live chat — use the chat button at the bottom right of any page. Our assistant answers instantly, and you can ask for a person at any time.",
          "Email — concierge@absandamdo.co.uk. We reply within one working day.",
          "Phone — +44 (0)20 7946 0826, Monday to Saturday, 9:00–18:00 GMT.",
          "Studio — Mayfair, London. Visits are by appointment only.",
        ],
        paragraphs: [
          "For order questions, please have your AMDO- order number ready. For returns, include your order number and a short description of the issue.",
        ],
      },
    ],
    chatCta: true,
  },
  {
    slug: "privacy",
    eyebrow: "Legal",
    title: "Privacy Policy",
    intro:
      "This policy explains what information ABS & AMDO London collects, why we collect it and how we look after it.",
    sections: [
      {
        heading: "Information we collect",
        bullets: [
          "Order details: your name, email, phone number, delivery address, items ordered and order notes.",
          "Chat details: the messages you send to our concierge, plus any name and email you choose to share.",
          "Newsletter sign-up: your email address if you choose to join our list.",
          "Technical data: basic information needed to keep the site secure and working.",
        ],
      },
      {
        heading: "How we use it",
        paragraphs: [
          "We use order details to process payments, prepare and deliver your order, handle returns and answer your questions. Chat messages are used to answer your enquiry and improve our service. Newsletter emails are only sent if you subscribe, and you can unsubscribe at any time.",
          "We do not sell your personal information. Payment card details are handled by Stripe and are never stored on our servers.",
        ],
      },
      {
        heading: "Your rights",
        paragraphs: [
          "You may ask for a copy of the personal information we hold about you, ask us to correct it, or ask us to delete it where we no longer need it. Email concierge@absandamdo.co.uk and we will respond within 30 days.",
        ],
      },
    ],
  },
  {
    slug: "terms",
    eyebrow: "Legal",
    title: "Terms & Conditions",
    intro:
      "By placing an order with ABS & AMDO London you agree to these terms.",
    sections: [
      {
        heading: "Orders and pricing",
        paragraphs: [
          "All prices are shown in pounds sterling (GBP) and include UK VAT where applicable. Delivery is charged separately and is shown before you pay. We try to display products and colours accurately, but screens vary and small differences are possible.",
          "Once you place an order you will see a confirmation screen with your order number. This confirms we have received your order. If an item becomes unavailable or a pricing error occurs, we will contact you and offer a full refund or an alternative.",
        ],
      },
      {
        heading: "Payment",
        paragraphs: [
          "Payments are processed securely by Stripe or, when test mode is shown, by our built-in demonstration gateway. With test mode, no real money is taken. Production orders are only dispatched after payment is approved.",
        ],
      },
      {
        heading: "Delivery and returns",
        paragraphs: [
          "Delivery timescales are estimates and are not guaranteed. Risk passes to you on delivery. Returns are accepted under our Returns & Exchanges policy, which forms part of these terms.",
        ],
      },
      {
        heading: "Intellectual property and contact",
        paragraphs: [
          "The ABS & AMDO name, logo, product photography, copy and site design belong to ABS & AMDO London and may not be reproduced without permission. These terms are governed by the laws of England and Wales. Questions can be sent to concierge@absandamdo.co.uk.",
        ],
      },
    ],
  },
];

export function getInfoPage(slug: string): InfoPage | undefined {
  return INFO_PAGES.find((p) => p.slug === slug);
}
