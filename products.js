// price: number in rupees, or null for "Ask for price". from: true shows "From".
// sample: true = private reminder (not shown on the site): stock photo, and any price is an example. Verify before publishing.
// fb: backup picture used if a web photo fails to load.
const px = id => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=700&h=700&fit=crop`;
const P = (id, name, cat, price, img, desc, extra = {}) => ({ id, name, cat, price, img, desc, from: false, sample: false, featured: false, ...extra });
const real = { from: true }, star = { from: true, featured: true };

const PRODUCTS = [
  P("ribbon-bouquet", "Ribbon flower bouquet", "Ribbon Bouquets", 1000, "images/bouquet-crimson.jpg", "Shimmering crimson ribbon roses in a black and gold wrap with a butterfly.", star),
  P("pink-heart", "Pink heart ribbon bouquet", "Ribbon Bouquets", null, "images/bouquet-pink-heart.jpg", "Blush ribbon roses ringed in hot pink, with pearls, butterflies and a bow."),
  P("orchid-ribbon", "Orchid ribbon bouquet", "Ribbon Bouquets", null, "images/bouquet-orchid.jpg", "Large purple satin roses in a black wrap with rose-gold edges."),
  P("red-blush-ribbon", "Red and blush ribbon bouquet", "Ribbon Bouquets", null, "images/bouquet-red-blush.jpg", "A blush centre framed by red ribbon roses in a bright magenta wrap."),
  P("violet-ribbon", "Violet sparkle ribbon bouquet", "Ribbon Bouquets", null, "images/bouquet-violet.jpg", "A full dome of sparkling violet roses with a sheer bow and gold-edged wrap."),
  P("black-ribbon", "Midnight black ribbon bouquet", "Ribbon Bouquets", null, "images/bouquet-black.jpg", "Glittering black ribbon roses in a smoky layered wrap."),
  P("beaded-bracelets", "Beaded bracelets", "Bracelets", 350, "images/pearl-bracelets.jpg", "Pearls and flower details, strung by hand in the colours you pick.", star),
  P("daisy-bracelets", "Daisy chain bracelets", "Bracelets", 350, "images/daisy-bracelets.jpg", "Tiny beaded daisies on a fine chain, in sunny or soft shades.", star),
  P("woven-bracelets", "Woven bracelets", "Bracelets", 350, "images/woven-bracelets.jpg", "Woven bead patterns in pink, black, lilac or your own mix.", real),
  P("custom-necklaces", "Custom necklaces", "Jewellery", null, "images/flower-necklaces.jpg", "Gold-tone chains with flower charms, made to your choice.", { featured: true }),
  P("custom-cards", "Customized cards", "Cards & Gifts", 500, "images/birthday-card.jpg", "Handmade cards with her name, your wish or a line in Urdu.", real),
  P("gift-envelopes", "Gift envelopes", "Cards & Gifts", null, "images/congrats-envelope.jpg", "Floral money envelopes for Eid, weddings and congratulations."),
  P("hijab-bouquet", "Hijab bouquet (5 hijabs)", "Bouquets", 3000, "images/hijab-bouquet.jpg", "Five rolled hijabs wrapped like flowers and tied with ribbon.", star),
  P("bow-keychain", "Pearl bow keychain", "Accessories", null, "images/bow-keychain.jpg", "A symmetrical pearl bow for your bag or keys."),

  P("sparkle-bracelet", "Blush sparkle bracelet", "Bracelets", 450, px(12741357), "A shimmering beaded bracelet in soft, dressy tones.", { sample: true }),
  P("pastel-stack", "Pastel bead stack", "Bracelets", 900, px(31576814), "A set of pastel bracelets to wear together or share with friends.", { sample: true }),
  P("gold-hoops", "Golden hoop earrings", "Jewellery", 550, px(12452944), "Light everyday hoops with a warm golden finish.", { sample: true }),
  P("pink-earrings", "Rose petal earrings", "Jewellery", 650, px(12486678), "Pink statement earrings with gold-tone accents.", { sample: true }),
  P("satin-scrunchie", "Blush satin scrunchie", "Accessories", 200, px(20867843), "Smooth satin that is gentle on hair.", { sample: true }),
  P("scrunchie-set", "Silk-feel scrunchie set", "Accessories", 600, px(6044144), "A set of scrunchies in calm, wearable colours.", { sample: true }),
  P("rainbow-keychain", "Rainbow cord keychain", "Accessories", 400, "images/stock-20688978.jpg", "Wrapped-cord rainbow charm in dusty pinks.", { sample: true }),
  P("dried-bouquet", "Dried flower bouquet", "Bouquets", 1500, px(7664129), "Pale pink dried stems wrapped in paper for a calm, lasting gift.", { sample: true }),
  P("rose-box", "Rose gift box", "Cards & Gifts", 2200, px(1233440), "Pink roses arranged in a round keepsake box.", { sample: true }),
  P("ribbon-box", "Ribbon gift box", "Cards & Gifts", 800, px(34972172), "Gift wrapping with ribbon to finish any order beautifully.", { sample: true }),
  P("favour-set", "Event favours (set of 10)", "Cards & Gifts", 2500, "images/stock-37606032.jpg", "Little ribbon-tied pouches for mehndi, nikah and bridal showers.", { sample: true })
];
