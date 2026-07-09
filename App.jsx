import { useState } from "react";
import { Wine, Martini, Beer, Coffee, MapPin, ShoppingCart, CalendarCheck, Share2 } from "lucide-react";

// ============================================================
// AFFILIATE CONFIG — put your real IDs here once you have them.
// Leaving these blank still produces working (non-monetized) links.
// ============================================================
const AFFILIATE_CONFIG = {
  boozebudTag: "",
  openTablePartnerId: "",
};

function toProductQuery(name) {
  const matches = [...name.matchAll(/\b[A-Z][a-zA-Z']*(?:\s+(?:of\s+)?(?:[A-Z][a-zA-Z0-9']*|\d+))*/g)];
  const candidates = matches
    .map((m) => m[0])
    .filter((w) => !/^(Whatever|Something|Bartender|Given)$/i.test(w));
  if (!candidates.length) return null;
  return candidates.sort((a, b) => b.length - a.length)[0];
}

// Per-country drink retailers (search URLs) and booking domains.
// Each retailer is a real chain in that market; paste affiliate tags per
// program as you get approved — the links work (unmonetized) without them.
const RETAILERS = {
  Australia: { name: "BoozeBud", search: (q) => `https://www.boozebud.com/search?q=${q}`, home: "https://www.boozebud.com/collections/all" },
  "New Zealand": { name: "Glengarry", search: (q) => `https://www.glengarrywines.co.nz/search?q=${q}`, home: "https://www.glengarrywines.co.nz" },
  "United States": { name: "Total Wine", search: (q) => `https://www.totalwine.com/search/all?text=${q}`, home: "https://www.totalwine.com" },
  "United Kingdom": { name: "Majestic", search: (q) => `https://www.majestic.co.uk/search?q=${q}`, home: "https://www.majestic.co.uk" },
  Canada: { name: "LCBO", search: (q) => `https://www.lcbo.com/en/catalogsearch/result/?q=${q}`, home: "https://www.lcbo.com" },
};

const OPENTABLE_DOMAINS = {
  Australia: "https://www.opentable.com.au",
  "New Zealand": "https://www.opentable.com.au",
  "United States": "https://www.opentable.com",
  "United Kingdom": "https://www.opentable.co.uk",
  Canada: "https://www.opentable.ca",
};

function buildDrinkLink(drinkName, country) {
  const retailer = RETAILERS[country] || RETAILERS.Australia;
  const query = toProductQuery(drinkName);
  const base = query ? retailer.search(encodeURIComponent(query)) : retailer.home;
  const params = new URLSearchParams({ utm_source: "roundstrology", utm_medium: "affiliate" });
  if (AFFILIATE_CONFIG.boozebudTag && country === "Australia") params.set("afftag", AFFILIATE_CONFIG.boozebudTag);
  return `${base}${base.includes("?") ? "&" : "?"}${params.toString()}`;
}

function buildOpenTableLink(term, lat, lng, country) {
  const domain = OPENTABLE_DOMAINS[country] || OPENTABLE_DOMAINS.Australia;
  const params = new URLSearchParams({ term, latitude: lat, longitude: lng });
  if (AFFILIATE_CONFIG.openTablePartnerId) params.set("ref", AFFILIATE_CONFIG.openTablePartnerId);
  return `${domain}/s?${params.toString()}`;
}

// ============================================================
// COUNTRY / SEASON / WEEK — real date drives everything below.
// ============================================================
const COUNTRIES = {
  Australia: "south",
  "New Zealand": "south",
  "United Kingdom": "north",
  "United States": "north",
  Canada: "north",
};

function seasonForHemisphere(hemisphere, month) {
  const southMap = { 12: "Summer", 1: "Summer", 2: "Summer", 3: "Autumn", 4: "Autumn", 5: "Autumn", 6: "Winter", 7: "Winter", 8: "Winter", 9: "Spring", 10: "Spring", 11: "Spring" };
  const northMap = { 12: "Winter", 1: "Winter", 2: "Winter", 3: "Spring", 4: "Spring", 5: "Spring", 6: "Summer", 7: "Summer", 8: "Summer", 9: "Autumn", 10: "Autumn", 11: "Autumn" };
  return hemisphere === "south" ? southMap[month] : northMap[month];
}

function getISOWeek(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}

// ============================================================
// LOCALIZATION — one source of truth (Australian voice), translated
// for other markets via slang/brand substitution rather than a fully
// separate content set. New Zealand shares enough AU slang to skip.
// ============================================================
const SLANG_DICTIONARY = {
  Australia: {},
  "New Zealand": {},
  "United States": {
    "Backyard cricket": "Backyard football or cornhole",
    "kick of the footy": "game of touch football",
    "Indoor five-a-side footy": "Indoor five-a-side soccer",
    "bottle-o": "liquor store",
    "servo": "gas station",
    "tinnie": "can",
    "parma": "chicken parm",
    "schnitty": "chicken cutlet",
    "jugs": "pitchers",
    "esky": "cooler",
    "footy": "football",
    "State of Origin": "the playoffs",
    "Melbourne Cup": "the Kentucky Derby",
    "grand final": "the Super Bowl",
    "spring racing carnival": "Derby season",
    "Dry July": "Dry January",
    "daylight saving": "daylight saving time",
    "Bundaberg Rum": "Bacardi",
    "Bundy": "Bacardi",
    "Woodstock bourbon": "Jim Beam",
    "Great Northern": "Coors Light",
    "Carlton Dry": "Miller Lite",
    "Carlton Draught": "Budweiser",
    "VB": "Budweiser",
    "Passion Pop": "André sparkling wine",
    "Passiona": "cream soda",
    "Yellowglen": "Cook's",
    "Jacob's Creek": "Barefoot",
    "Squealing Pig": "Kim Crawford",
    "Adelaide Hills": "Willamette Valley",
    "Yarra Valley": "Sonoma County",
    "Margaret River": "Napa Valley",
    "Coopers Extra Stout": "Guinness",
    "goon bag of": "box of",
    "goon bag": "box of wine",
    "goon": "box wine",
  },
  "United Kingdom": {
    "bottle-o": "off-licence",
    "servo": "petrol station",
    "tinnie": "can",
    "parma": "chicken parmigiana",
    "schnitty": "chicken schnitzel",
    "jugs": "pitchers",
    "esky": "cool box",
    "footy": "football",
    "State of Origin": "the Six Nations",
    "Melbourne Cup": "the Grand National",
    "grand final": "the FA Cup final",
    "spring racing carnival": "Royal Ascot",
    "Dry July": "Dry January",
    "daylight saving": "the clocks changing",
    "Bundaberg Rum": "Lamb's Navy Rum",
    "Bundy": "Lamb's Navy Rum",
    "Woodstock bourbon": "Jim Beam",
    "Great Northern": "Fosters",
    "Carlton Dry": "Carling",
    "Carlton Draught": "John Smith's",
    "VB": "Carling",
    "Passion Pop": "Lambrini",
    "Passiona": "cream soda",
    "Yellowglen": "Freixenet",
    "Jacob's Creek": "Hardys",
    "Squealing Pig": "Oyster Bay",
    "Adelaide Hills": "Kent",
    "Yarra Valley": "Sussex",
    "Margaret River": "the Cotswolds",
    "Coopers Extra Stout": "Guinness",
    "goon bag of": "box of",
    "goon bag": "box of wine",
    "goon": "box wine",
  },
  Canada: {
    "Backyard cricket": "A game of road hockey",
    "kick of the footy": "game of shinny",
    "Indoor five-a-side footy": "Indoor five-a-side soccer",
    "bottle-o": "liquor store",
    "servo": "gas station",
    "tinnie": "can",
    "parma": "chicken parm",
    "schnitty": "chicken cutlet",
    "jugs": "pitchers",
    "esky": "cooler",
    "footy": "football",
    "State of Origin": "the playoffs",
    "Melbourne Cup": "the Queen's Plate",
    "grand final": "the Grey Cup",
    "spring racing carnival": "Queen's Plate season",
    "Dry July": "Dry January",
    "daylight saving": "daylight saving time",
    "Bundaberg Rum": "Lamb's Rum",
    "Bundy": "Lamb's Rum",
    "Woodstock bourbon": "Canadian Club",
    "Great Northern": "Molson Canadian",
    "Carlton Dry": "Labatt Blue",
    "Carlton Draught": "Molson Canadian",
    "VB": "Labatt Blue",
    "Passion Pop": "Baby Duck",
    "Passiona": "cream soda",
    "Yellowglen": "Baby Duck",
    "Jacob's Creek": "Naked Grape",
    "Squealing Pig": "Kim Crawford",
    "Adelaide Hills": "Niagara Peninsula",
    "Yarra Valley": "Okanagan Valley",
    "Margaret River": "Prince Edward County",
    "Coopers Extra Stout": "Guinness",
    "goon bag of": "box of",
    "goon bag": "box of wine",
    "goon": "box wine",
  },
};

function localize(text, country) {
  if (!text) return text;
  const dict = SLANG_DICTIONARY[country] || {};
  let result = text;
  const keys = Object.keys(dict).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`\\b${escaped}\\b`, "gi");
    result = result.replace(re, (match) => {
      const replacement = dict[key];
      if (match[0] === match[0].toUpperCase() && match[0] !== match[0].toLowerCase()) {
        return replacement.charAt(0).toUpperCase() + replacement.slice(1);
      }
      return replacement;
    });
  }
  return result;
}

const SIGNS = {
  Aries: {
    symbol: "♈",
    element: "Fire",
    vibe: "The Speedrunner",
    drink: {
      Cheap: {
        Summer: { names: ["A Jim Beam and Coke, ice-cold", "A Woodstock bourbon and cola can, esky-cold", "A Canadian Club and dry, ice-cold"], price: "$" },
        Autumn: { names: ["A Jim Beam and Coke", "A Woodstock bourbon and cola can", "A Canadian Club and dry"], price: "$" },
        Winter: { names: ["A Jim Beam and Coke, heavier pour", "A Woodstock bourbon and cola can, no ice necessary", "A Canadian Club and dry, no ice"], price: "$" },
        Spring: { names: ["A Jim Beam and Coke", "A Woodstock bourbon and cola can", "A Canadian Club and dry"], price: "$" },
      },
      Normal: {
        Summer: { names: ["A Bundy and Coke, plenty of ice", "A Jack Daniel's and Coke, ice-cold", "A Jägerbomb, because subtlety was never the plan"], price: "$$" },
        Autumn: { names: ["A Bundy and Coke, the classic", "A Jack Daniel's and Coke", "A Jägerbomb, because subtlety was never the plan"], price: "$$" },
        Winter: { names: ["A Bundy and Coke, heavier pour", "A Jack Daniel's and Coke, neat if they're keen", "A Jägerbomb, because subtlety was never the plan"], price: "$$" },
        Spring: { names: ["A Bundy and Coke, the classic", "A Jack Daniel's and Coke", "A Jägerbomb, because subtlety was never the plan"], price: "$$" },
      },
      "Treat Them": {
        Summer: { names: ["Archie Rose vodka, shot, straight from the freezer", "A Casamigos Blanco shot, chilled", "A Patrón Silver shot, ice-cold"], price: "$$$" },
        Autumn: { names: ["Archie Rose vodka, shot, neat, no chaser", "A Casamigos Blanco shot, neat", "A Patrón Silver shot, neat"], price: "$$$" },
        Winter: { names: ["Archie Rose vodka, shot, neat, no chaser", "A Casamigos Blanco shot, neat", "A Patrón Silver shot, neat"], price: "$$$" },
        Spring: { names: ["Archie Rose vodka, shot, neat, no chaser", "A Casamigos Blanco shot, neat", "A Patrón Silver shot, neat"], price: "$$$" },
      },
    },
    orderStyle: {
      Cheap: ["You'll grab whatever's cheapest and argue it's basically the same thing.", "You'll skip the menu and just point at the tap.", "You'll order for the table without asking anyone what they want."],
      Normal: ["You'll order before you even see a menu.", "You'll order for both of you before they've sat down.", "You'll finish it before everyone else has taken a sip."],
      "Treat Them": ["You'll shout it like it's nothing, then quietly check your bank app later.", "You'll order the most expensive shot on the list without blinking.", "You'll turn the whole thing into a competition somehow."],
    },
    good: "Their latest competitive win or gym PR",
    avoid: "Losing. To anyone. Ever.",
  },
  Taurus: {
    symbol: "♉",
    element: "Earth",
    vibe: "The Snob (affectionately)",
    drink: {
      Cheap: {
        Summer: { names: ["A goon bag of Fruity Lexia, frozen into an ice block, basically a granita at this point", "A glass of Yellowglen Pink Moscato, chilled hard", "A glass of Berri Estates Moscato, chilled hard"], price: "$" },
        Autumn: { names: ["A goon bag of Fruity Lexia, ironically", "A glass of Jacob's Creek Classic Shiraz", "A glass of Berri Estates Cabernet Merlot"], price: "$" },
        Winter: { names: ["A goon bag of Fruity Lexia, ironically, room temp because nobody's chilling it", "A glass of Jacob's Creek Classic Shiraz, room temp", "A glass of Berri Estates Cabernet Merlot, room temp"], price: "$" },
        Spring: { names: ["A goon bag of Fruity Lexia, ironically", "A glass of Jacob's Creek Classic Shiraz", "A glass of Berri Estates Cabernet Merlot"], price: "$" },
      },
      Normal: {
        Summer: { names: ["A bottle of Yalumba Rosé, chilled hard", "A bottle of Oyster Bay Sauvignon Blanc, ice-cold", "A bottle of Squealing Pig Rosé, ice-cold"], price: "$$$" },
        Autumn: { names: ["A bottle of Jacob's Creek Reserve Shiraz", "A bottle of Wolf Blass Grey Label Shiraz", "A bottle of Wolf Blass Yellow Label Merlot"], price: "$$$" },
        Winter: { names: ["A bottle of Jacob's Creek Reserve Shiraz, let it breathe", "A bottle of Wolf Blass Grey Label Shiraz, decanted", "A bottle of Wolf Blass Yellow Label Merlot, decanted"], price: "$$$" },
        Spring: { names: ["A bottle of Jacob's Creek Reserve Shiraz", "A bottle of Wolf Blass Grey Label Shiraz", "A bottle of Wolf Blass Yellow Label Merlot"], price: "$$$" },
      },
      "Treat Them": {
        Summer: { names: ["A bottle of Margaret River Chardonnay, crisp for the heat", "A bottle of Shaw + Smith Sauvignon Blanc, well chilled", "A bottle of Cloudy Bay Sauvignon Blanc, crisp for the heat"], price: "$$$$" },
        Autumn: { names: ["A bottle of Penfolds Bin 389, the one they'd never buy themselves", "A bottle of Wynns Coonawarra Cabernet", "A bottle of Henschke Keyneton Estate"], price: "$$$$" },
        Winter: { names: ["A bottle of Penfolds Bin 389, decanted properly", "A bottle of Wynns Coonawarra Cabernet, decanted", "A bottle of Henschke Keyneton Estate, decanted properly"], price: "$$$$" },
        Spring: { names: ["A bottle of Penfolds Bin 389, the one they'd never buy themselves", "A bottle of Wynns Coonawarra Cabernet", "A bottle of Henschke Keyneton Estate"], price: "$$$$" },
      },
    },
    orderStyle: {
      Cheap: ["You'll feel physically pained buying the cheap stuff, but you'll do it.", "You'll check the label twice before accepting it's fine.", "You'll apologise to the bottle before pouring it into a mismatched glass."],
      Normal: ["You'll read the whole wine list. Twice.", "You'll ask what vintage it is, unprompted.", "You'll swirl it, sniff it, and say 'yep' like you learned something."],
      "Treat Them": ["You'll talk to the sommelier like you're old friends.", "You'll ask for the tasting notes out loud.", "You'll bring up the vintage unprompted, twice."],
    },
    good: "Food opinions, real estate, their skincare routine",
    avoid: "Rushing them into literally any decision",
  },
  Gemini: {
    symbol: "♊",
    element: "Air",
    vibe: "The Plot Twist Machine",
    drink: {
      Cheap: {
        Summer: { names: ["A Vodka Cruiser, ice-cold", "A Smirnoff vodka, lime and soda", "A Bacardi Breezer, whatever's cold"], price: "$" },
        Autumn: { names: ["A Vodka Cruiser, whatever flavour's left", "A Smirnoff vodka, lime and soda", "A Bacardi Breezer, whatever's cold"], price: "$" },
        Winter: { names: ["A hot chocolate with a nip of Baileys, whatever's trending on their FYP this week", "A Smirnoff vodka, lime and soda", "A hot chocolate with a nip of Kahlúa"], price: "$" },
        Spring: { names: ["A Vodka Cruiser, whatever flavour's left", "A Smirnoff vodka, lime and soda", "A Bacardi Breezer, whatever's cold"], price: "$" },
      },
      Normal: {
        Summer: { names: ["A passionfruit vodka soda from the local bottle-o, heavy on the ice", "A vodka, lime and soda, extra ice", "A gin, lime and soda, extra ice"], price: "$$" },
        Autumn: { names: ["A passionfruit vodka soda from the local bottle-o", "A vodka, lime and soda", "A gin, lime and soda"], price: "$$" },
        Winter: { names: ["A spiced rum and ginger ale, whatever's warm and easy this week", "A whisky and ginger ale", "A hot toddy with whatever spirit's open"], price: "$$" },
        Spring: { names: ["A passionfruit vodka soda from the local bottle-o", "A vodka, lime and soda", "A gin, lime and soda"], price: "$$" },
      },
      "Treat Them": {
        Summer: { names: ["An espresso martini made with Mr Black coffee liqueur, extra ice, trending again", "A French martini, ice-cold", "A French 75, ice-cold"], price: "$$$" },
        Autumn: { names: ["An espresso martini made with Mr Black coffee liqueur, because it's trending again", "A French martini", "A French 75"], price: "$$$" },
        Winter: { names: ["An espresso martini made with Mr Black coffee liqueur, because it's trending again", "A French martini", "A French 75"], price: "$$$" },
        Spring: { names: ["An espresso martini made with Mr Black coffee liqueur, because it's trending again", "A French martini", "A French 75"], price: "$$$" },
      },
    },
    orderStyle: {
      Cheap: ["You'll grab whatever's closest and forget what it was called.", "You'll change your order twice before it's made.", "You'll order it, then immediately wonder if you should've got something else."],
      Normal: ["You'll get distracted and order two different things.", "You'll ask what's trending and order that instead.", "You'll ask three follow-up questions about the ingredients."],
      "Treat Them": ["You'll ask the bartender to surprise you, then narrate the whole experience.", "You'll order something you saw online that morning.", "You'll post about it before you've even tasted it."],
    },
    good: "The chaotic thing they saw online four hours ago",
    avoid: "Making them commit to weekend plans right now",
  },
  Cancer: {
    symbol: "♋",
    element: "Water",
    vibe: "The Group Chat Therapist",
    drink: {
      Cheap: {
        Summer: { names: ["A frozen daiquiri from the bottle-o freezer section, still comfort food energy", "A rum and raspberry, extra ice", "A rum and Sunkist, extra ice"], price: "$" },
        Autumn: { names: ["A homemade mulled wine sachet, heated in the microwave, don't tell them", "A hot chocolate with a nip of rum", "A homemade hot chocolate with a nip of Baileys"], price: "$" },
        Winter: { names: ["A homemade mulled wine sachet, heated in the microwave, don't tell them", "A hot chocolate with a nip of rum", "A homemade hot chocolate with a nip of Baileys"], price: "$" },
        Spring: { names: ["A frozen daiquiri from the bottle-o freezer section, still comfort food energy", "A rum and raspberry, extra ice", "A rum and Sunkist, extra ice"], price: "$" },
      },
      Normal: {
        Summer: { names: ["A Bundaberg Rum and lemonade, the same comfort, just cold", "A dark and stormy, extra ice", "A dark rum and pineapple, cold"], price: "$$" },
        Autumn: { names: ["A Bundaberg Rum and dry, the family gathering special", "A dark and stormy", "A spiced rum and apple juice, warmed"], price: "$$" },
        Winter: { names: ["A Bundaberg Rum and dry, the family gathering special", "A dark and stormy, no ice", "A spiced rum and apple juice, warmed"], price: "$$" },
        Spring: { names: ["A Bundaberg Rum and lemonade, the same comfort, just cold", "A dark and stormy, extra ice", "A dark rum and pineapple, cold"], price: "$$" },
      },
      "Treat Them": {
        Summer: { names: ["An iced coffee spiked with Starward whisky, cold comfort for a hot day", "A frozen espresso martini", "An iced Irish coffee, extra cream"], price: "$$$" },
        Autumn: { names: ["A hot toddy made with Starward Australian whisky", "A Baileys hot chocolate, the good version", "A proper Irish coffee, extra cream"], price: "$$$" },
        Winter: { names: ["A hot toddy made with Starward Australian whisky", "A Baileys hot chocolate, the good version", "A proper Irish coffee, extra cream"], price: "$$$" },
        Spring: { names: ["An iced coffee spiked with Starward whisky, cold comfort for a hot day", "A frozen espresso martini", "An iced Irish coffee, extra cream"], price: "$$$" },
      },
    },
    orderStyle: {
      Cheap: ["You'll apologise for the cheap option before they've even tasted it.", "You'll over-explain why you picked this one.", "You'll make sure everyone else has one before you touch yours."],
      Normal: ["You'll ask the bartender if they're okay first.", "You'll double-check they actually wanted this.", "You'll ask if they'd rather have something else, twice."],
      "Treat Them": ["You'll insist on paying and mean it, no arguments allowed.", "You'll order it before they've even sat down.", "You'll well up a little handing it over, no explanation needed."],
    },
    good: "Family stories, nostalgia, comfort shows",
    avoid: "Being cold or dismissive about feelings",
  },
  Leo: {
    symbol: "♌",
    element: "Fire",
    vibe: "The Main Character",
    drink: {
      Cheap: {
        Summer: { names: ["A servo-bought bottle of Passion Pop, popped with maximum drama, ice-cold", "A glass of Yellowglen Sparkling Brut, ice-cold", "A can of Passiona, poured into a champagne flute for the bit"], price: "$" },
        Autumn: { names: ["A servo-bought bottle of Passion Pop, popped with maximum drama", "A glass of Yellowglen Sparkling Brut", "A can of Passiona, poured into a champagne flute for the bit"], price: "$" },
        Winter: { names: ["A servo-bought bottle of Passion Pop, popped with maximum drama", "A glass of Yellowglen Sparkling Brut", "A can of Passiona, poured into a champagne flute for the bit"], price: "$" },
        Spring: { names: ["A servo-bought bottle of Passion Pop, popped with maximum drama", "A glass of Yellowglen Sparkling Brut", "A can of Passiona, poured into a champagne flute for the bit"], price: "$" },
      },
      Normal: {
        Summer: { names: ["A bottle of Chandon Brut, chilled hard, still feels like champagne", "A bottle of Jansz Tasmania Rosé, ice-cold", "A bottle of Seaview Brut, still gets a toast"], price: "$$$" },
        Autumn: { names: ["A bottle of Chandon Brut, because it still feels like champagne", "A bottle of Jansz Tasmania Rosé", "A bottle of Seaview Brut, still gets a toast"], price: "$$$" },
        Winter: { names: ["A bottle of Chandon Brut, because it still feels like champagne", "A bottle of Jansz Tasmania Rosé", "A bottle of Seaview Brut, still gets a toast"], price: "$$$" },
        Spring: { names: ["A bottle of Chandon Brut, because it still feels like champagne", "A bottle of Jansz Tasmania Rosé", "A bottle of Seaview Brut, still gets a toast"], price: "$$$" },
      },
      "Treat Them": {
        Summer: { names: ["A magnum of Moët, because Leo doesn't do small bottles", "A bottle of Veuve Clicquot Yellow Label", "A bottle of Bollinger, because Moët felt too obvious this week"], price: "$$$$" },
        Autumn: { names: ["A magnum of Moët, because Leo doesn't do small bottles", "A bottle of Veuve Clicquot Yellow Label", "A bottle of Bollinger, because Moët felt too obvious this week"], price: "$$$$" },
        Winter: { names: ["A magnum of Moët, because Leo doesn't do small bottles", "A bottle of Veuve Clicquot Yellow Label", "A bottle of Bollinger, because Moët felt too obvious this week"], price: "$$$$" },
        Spring: { names: ["A magnum of Moët, because Leo doesn't do small bottles", "A bottle of Veuve Clicquot Yellow Label", "A bottle of Bollinger, because Moët felt too obvious this week"], price: "$$$$" },
      },
    },
    orderStyle: {
      Cheap: ["You'll still make it a whole production, even with a $10 bottle.", "You'll pop it like it cost ten times as much.", "You'll get a round of applause for a drink that cost $8."],
      Normal: ["You'll make sure everyone at the bar sees you order it.", "You'll ask for the good glasses, obviously.", "You'll make eye contact with a stranger while ordering it."],
      "Treat Them": ["You'll announce the price to absolutely nobody who asked.", "You'll make a toast whether anyone's ready or not.", "You'll ask if they can do anything 'a bit more special.'"],
    },
    good: "Their latest project, glow-up, or W",
    avoid: "Checking your phone mid-story",
  },
  Virgo: {
    symbol: "♍",
    element: "Earth",
    vibe: "Has a Spreadsheet For This",
    drink: {
      Cheap: {
        Summer: { names: ["A tinnie of Great Northern, exactly one, no more", "A tinnie of Carlton Dry, exactly one, no more", "A tinnie of Carlton Dry, exactly one"], price: "$" },
        Autumn: { names: ["A tinnie of Great Northern, exactly one, no more", "A tinnie of Carlton Dry, exactly one, no more", "A tinnie of Carlton Dry, exactly one"], price: "$" },
        Winter: { names: ["A can of Coopers Extra Stout, exactly one, no more", "A can of Mountain Goat Dark Ale, exactly one, no more", "A can of Guinness, exactly one"], price: "$" },
        Spring: { names: ["A tinnie of Great Northern, exactly one, no more", "A tinnie of Carlton Dry, exactly one, no more", "A tinnie of Carlton Dry, exactly one"], price: "$" },
      },
      Normal: {
        Summer: { names: ["A Four Pillars gin and tonic, correct garnish or don't bother", "A Bombay Sapphire and tonic, correct garnish or don't bother", "A vodka soda with a precise single lime wedge, no more no less"], price: "$$" },
        Autumn: { names: ["A Four Pillars gin and tonic, correct garnish or don't bother", "A Bombay Sapphire and tonic, correct garnish or don't bother", "A vodka soda with a precise single lime wedge, no more no less"], price: "$$" },
        Winter: { names: ["A Four Pillars gin, neat, with a twist of orange, tonic on the side if they insist", "A Bombay Sapphire, neat, with a twist of orange", "A vodka soda with a precise single lime wedge, no more no less"], price: "$$" },
        Spring: { names: ["A Four Pillars gin and tonic, correct garnish or don't bother", "A Bombay Sapphire and tonic, correct garnish or don't bother", "A vodka soda with a precise single lime wedge, no more no less"], price: "$$" },
      },
      "Treat Them": {
        Summer: { names: ["A negroni made with Four Pillars Bloody Shiraz Gin, equal parts, don't deviate", "A negroni made with Four Pillars Rare Dry Gin, equal parts", "A Sazerac, made exactly to the classic recipe, don't improvise"], price: "$$$" },
        Autumn: { names: ["A negroni made with Four Pillars Bloody Shiraz Gin, equal parts, don't deviate", "A negroni made with Four Pillars Rare Dry Gin, equal parts", "A Sazerac, made exactly to the classic recipe, don't improvise"], price: "$$$" },
        Winter: { names: ["A negroni made with Four Pillars Bloody Shiraz Gin, equal parts, don't deviate", "A negroni made with Four Pillars Rare Dry Gin, equal parts", "A Sazerac, made exactly to the classic recipe, don't improvise"], price: "$$$" },
        Spring: { names: ["A negroni made with Four Pillars Bloody Shiraz Gin, equal parts, don't deviate", "A negroni made with Four Pillars Rare Dry Gin, equal parts", "A Sazerac, made exactly to the classic recipe, don't improvise"], price: "$$$" },
      },
    },
    orderStyle: {
      Cheap: ["You'll double check there wasn't a better cheap option first.", "You'll compare three options before settling on the first one.", "You'll ask if there's a 'better' cheap option, there rarely is."],
      Normal: ["You'll ask exactly how it's made before agreeing to it.", "You'll correct the bartender's measurements, politely.", "You'll send it back if the garnish is wrong."],
      "Treat Them": ["You'll research the distillery beforehand, obviously.", "You'll ask if it's the same batch as last time.", "You'll quote the exact ratio to the bartender before they've asked."],
    },
    good: "Their system or hack for something",
    avoid: "Messy plans with zero itinerary",
  },
  Libra: {
    symbol: "♎",
    element: "Air",
    vibe: "Can't Pick, So Pick For Them",
    drink: {
      Cheap: {
        Summer: { names: ["A cheap prosecco and lemonade, basically a spritz", "A glass of Yellowglen Sparkling Rosé and lemonade", "A moscato and soda, basically a spritz"], price: "$" },
        Autumn: { names: ["A cheap prosecco and lemonade, basically a spritz", "A glass of Yellowglen Sparkling Rosé and lemonade", "A moscato and soda, basically a spritz"], price: "$" },
        Winter: { names: ["A French martini", "A pornstar martini, whichever's on the cheap list", "An espresso martini, since spritz season's over"], price: "$" },
        Spring: { names: ["A cheap prosecco and lemonade, basically a spritz", "A glass of Yellowglen Sparkling Rosé and lemonade", "A moscato and soda, basically a spritz"], price: "$" },
      },
      Normal: {
        Summer: { names: ["An Aperol spritz with local sparkling, styled for the photo before it's touched", "An Aperol spritz with local sparkling, styled for the photo", "A Campari spritz, equally photogenic"], price: "$$" },
        Autumn: { names: ["An Aperol spritz with local sparkling, styled for the photo before it's touched", "An Aperol spritz with local sparkling, styled for the photo", "A Campari spritz, equally photogenic"], price: "$$" },
        Winter: { names: ["A negroni, since spritz season's over, at least aesthetically", "A Boulevardier, since spritz season's over", "A French 75, since spritz season's over"], price: "$$" },
        Spring: { names: ["An Aperol spritz with local sparkling, styled for the photo before it's touched", "An Aperol spritz with local sparkling, styled for the photo", "A Campari spritz, equally photogenic"], price: "$$" },
      },
      "Treat Them": {
        Summer: { names: ["An Aperol spritz made with Chandon, the good version of their usual order", "An Aperol spritz made with Chandon", "A Hugo spritz made with Chandon, elderflower and all"], price: "$$$" },
        Autumn: { names: ["An Aperol spritz made with Chandon, the good version of their usual order", "An Aperol spritz made with Chandon", "A Hugo spritz made with Chandon, elderflower and all"], price: "$$$" },
        Winter: { names: ["A Boulevardier, still bitter and beautiful, just built for the cold", "A Negroni Sbagliato made with Chandon", "A Sazerac, bitter, built for the cold, still elegant"], price: "$$$" },
        Spring: { names: ["An Aperol spritz made with Chandon, the good version of their usual order", "An Aperol spritz made with Chandon", "A Hugo spritz made with Chandon, elderflower and all"], price: "$$$" },
      },
    },
    orderStyle: {
      Cheap: ["You'll ask if there's a slightly nicer cheap option, there's always a nicer cheap option.", "You'll take the longest to decide on the cheapest drink.", "You'll ask the bartender's opinion, then order the opposite."],
      Normal: ["You'll ask the bartender to just pick for you.", "You'll ask for a taste before you commit.", "You'll change your mind after it's already been made."],
      "Treat Them": ["You'll agonise over two nearly identical options for ten minutes.", "You'll ask which one photographs better.", "You'll ask for a taste of two before deciding on a third."],
    },
    good: "Aesthetic opinions and relationship gossip",
    avoid: "Forcing a fast decision",
  },
  Scorpio: {
    symbol: "♏",
    element: "Water",
    vibe: "Reads the Room and Your Texts",
    drink: {
      Cheap: {
        Summer: { names: ["A goon and Coke, don't ask questions", "A Bundaberg Rum and Coke, heavy ice", "A dark rum and Coke, don't ask questions"], price: "$" },
        Autumn: { names: ["A goon and Coke, don't ask questions", "A Bundaberg Rum and Coke, don't ask questions", "A dark rum and Coke, don't ask questions"], price: "$" },
        Winter: { names: ["A goon and Coke, don't ask questions", "A Bundaberg Rum and Coke, don't ask questions", "A dark rum and Coke, don't ask questions"], price: "$" },
        Spring: { names: ["A goon and Coke, don't ask questions", "A Bundaberg Rum and Coke, heavy ice", "A dark rum and Coke, don't ask questions"], price: "$" },
      },
      Normal: {
        Summer: { names: ["A Starward whisky and dry, heavy on the ice", "A Johnnie Walker Black and dry, heavy ice", "A Johnnie Walker Black and dry, heavy ice"], price: "$$" },
        Autumn: { names: ["A Starward whisky and dry, neat if they're feeling intense", "A Johnnie Walker Black and dry", "A Johnnie Walker Black, neat"], price: "$$" },
        Winter: { names: ["A Starward whisky and dry, neat if they're feeling intense", "A Johnnie Walker Black and dry, neat", "A Johnnie Walker Black, neat"], price: "$$" },
        Spring: { names: ["A Starward whisky and dry, heavy on the ice", "A Johnnie Walker Black and dry, heavy ice", "A Johnnie Walker Black and dry, heavy ice"], price: "$$" },
      },
      "Treat Them": {
        Summer: { names: ["A Starward Nova whisky sour, over ice, still intense, just colder", "A Macallan 12 whisky sour, over ice", "A Talisker 10 whisky sour, over ice"], price: "$$$" },
        Autumn: { names: ["A double pour of Starward Nova, neat, no small talk required", "A double pour of Macallan 12, neat", "A double pour of Talisker 10, neat"], price: "$$$" },
        Winter: { names: ["A double pour of Starward Nova, neat, no small talk required", "A double pour of Macallan 12, neat", "A double pour of Talisker 10, neat"], price: "$$$" },
        Spring: { names: ["A Starward Nova whisky sour, over ice, still intense, just colder", "A Macallan 12 whisky sour, over ice", "A Talisker 10 whisky sour, over ice"], price: "$$$" },
      },
    },
    orderStyle: {
      Cheap: ["You'll get it and say nothing about the price, ever.", "You'll order without looking up from your phone.", "You'll order it without looking at the menu once."],
      Normal: ["You'll order the same thing you always order and stare intensely at it.", "You'll swirl it once before saying anything.", "You'll clock the price and say nothing, as usual."],
      "Treat Them": ["You'll order it like you're not impressed, even though you are.", "You'll ask for it neat, then say nothing else.", "You'll make direct eye contact with the bartender the whole pour."],
    },
    good: "Conspiracy theories and deep, deep secrets",
    avoid: "Shallow small talk",
  },
  Sagittarius: {
    symbol: "♐",
    element: "Fire",
    vibe: "Already Booked a Flight",
    drink: {
      Cheap: {
        Summer: { names: ["Whatever's on special at the bottle-o, they won't mind", "A Corona with lime, whatever's cold", "A cider, whatever's on special"], price: "$" },
        Autumn: { names: ["Whatever's on special at the bottle-o, they won't mind", "A Corona with lime, whatever's cold", "A cider, whatever's on special"], price: "$" },
        Winter: { names: ["Whatever's on special at the bottle-o, they won't mind", "A Corona with lime, whatever's cold", "A cider, whatever's on special"], price: "$" },
        Spring: { names: ["Whatever's on special at the bottle-o, they won't mind", "A Corona with lime, whatever's cold", "A cider, whatever's on special"], price: "$" },
      },
      Normal: {
        Summer: { names: ["A pint of whatever's on rotating tap, bartender's pick", "A pint of whatever's on rotating tap, bartender's pick", "A pale ale, whatever's new on the menu"], price: "$$" },
        Autumn: { names: ["A pint of whatever's on rotating tap, bartender's pick", "A pint of whatever's on rotating tap, bartender's pick", "A pale ale, whatever's new on the menu"], price: "$$" },
        Winter: { names: ["A pint of whatever's on rotating tap, bartender's pick", "A pint of whatever's on rotating tap, bartender's pick", "A pale ale, whatever's new on the menu"], price: "$$" },
        Spring: { names: ["A pint of whatever's on rotating tap, bartender's pick", "A pint of whatever's on rotating tap, bartender's pick", "A pale ale, whatever's new on the menu"], price: "$$" },
      },
      "Treat Them": {
        Summer: { names: ["A cold Four Pillars gin cocktail, bartender's excited pick", "A mezcal margarita, bartender's excited pick", "A frozen mezcal margarita, bartender's pick"], price: "$$$" },
        Autumn: { names: ["Whatever the bartender's excited about this week, Four Pillars if they've got the good stuff", "A mezcal cocktail, bartender's excited pick", "Whatever's new on the menu, bartender's genuinely excited about it"], price: "$$$" },
        Winter: { names: ["Whatever the bartender's excited about this week, something warming if they've got the good stuff", "A hot toddy, bartender's excited pick", "A hot buttered rum, bartender's pick"], price: "$$$" },
        Spring: { names: ["Whatever the bartender's excited about this week, Four Pillars if they've got the good stuff", "A mezcal cocktail, bartender's excited pick", "Whatever's new on the menu, bartender's genuinely excited about it"], price: "$$$" },
      },
    },
    orderStyle: {
      Cheap: ["You'll grab whatever's on special without a second thought.", "You'll ask the bartender to just surprise you.", "You'll ask what's cheapest, then order something else entirely."],
      Normal: ["You'll order something you've never tried, on impulse.", "You'll change your order mid-sentence.", "You'll get talked into a flight you didn't plan on."],
      "Treat Them": ["You'll ask the bartender for their weirdest, most expensive suggestion.", "You'll say 'surprise me' and mean it.", "You'll ask the bartender to just keep them coming."],
    },
    good: "Travel plans and big philosophical tangents",
    avoid: "Rigid schedules",
  },
  Capricorn: {
    symbol: "♑",
    element: "Earth",
    vibe: "Left the Party to Answer Email",
    drink: {
      Cheap: {
        Summer: { names: ["A tinnie of VB, ironically, because they still respect a classic", "A tinnie of VB, ironically, because they still respect a classic", "A tinnie of Carlton Draught, ironically"], price: "$" },
        Autumn: { names: ["A tinnie of VB, ironically, because they still respect a classic", "A tinnie of VB, ironically, because they still respect a classic", "A tinnie of Carlton Draught, ironically"], price: "$" },
        Winter: { names: ["A tinnie of VB, ironically, because they still respect a classic", "A tinnie of VB, ironically, because they still respect a classic", "A tinnie of Carlton Draught, ironically"], price: "$" },
        Spring: { names: ["A tinnie of VB, ironically, because they still respect a classic", "A tinnie of VB, ironically, because they still respect a classic", "A tinnie of Carlton Draught, ironically"], price: "$" },
      },
      Normal: {
        Summer: { names: ["A Woodford Reserve and Coke, no fuss but not cheap either", "A Woodford Reserve and Coke, no fuss but not cheap either", "A Canadian Club and dry, no fuss but not cheap either"], price: "$$" },
        Autumn: { names: ["A Woodford Reserve and Coke, no fuss but not cheap either", "A Woodford Reserve and Coke, no fuss but not cheap either", "A Canadian Club and dry, no fuss but not cheap either"], price: "$$" },
        Winter: { names: ["A Woodford Reserve and Coke, no fuss but not cheap either", "A Woodford Reserve and Coke, no fuss but not cheap either", "A Canadian Club and dry, no fuss but not cheap either"], price: "$$" },
        Spring: { names: ["A Woodford Reserve and Coke, no fuss but not cheap either", "A Woodford Reserve and Coke, no fuss but not cheap either", "A Canadian Club and dry, no fuss but not cheap either"], price: "$$" },
      },
      "Treat Them": {
        Summer: { names: ["A Woodford Reserve on the rocks, still status, just chilled for the heat", "A Glenfiddich 15 on the rocks, chilled for the heat", "A Glenfiddich 15 on the rocks, chilled for the heat"], price: "$$$$" },
        Autumn: { names: ["A pour of Starward Fortis single malt, they'll clock the price and respect it", "A pour of Glenfiddich 15", "A pour of Glenlivet 18"], price: "$$$$" },
        Winter: { names: ["A pour of Starward Fortis single malt, neat, they'll clock the price and respect it", "A pour of Glenfiddich 15, neat", "A pour of Glenlivet 18, neat"], price: "$$$$" },
        Spring: { names: ["A Woodford Reserve on the rocks, still status, just chilled for the heat", "A Glenfiddich 15 on the rocks, chilled for the heat", "A Glenfiddich 15 on the rocks, chilled for the heat"], price: "$$$$" },
      },
    },
    orderStyle: {
      Cheap: ["You'll get the cheap one and calculate the savings out loud.", "You'll mention what it would've cost somewhere else.", "You'll do the maths on how much you're saving, out loud."],
      Normal: ["You'll check the price first, then order it anyway to prove a point.", "You'll ask if there's a loyalty program.", "You'll ask if there's a corporate discount, half-joking."],
      "Treat Them": ["You'll get it, mention the price once, then never bring it up again.", "You'll order it like it's a business expense.", "You'll frame it as a networking expense."],
    },
    good: "Career wins and the 5-year plan",
    avoid: "Mocking their ambition",
  },
  Aquarius: {
    symbol: "♒",
    element: "Air",
    vibe: "Has Opinions About the Concept of Parties",
    drink: {
      Cheap: {
        Summer: { names: ["Whatever cask wine is in the share house fridge", "A glass of Squealing Pig Sauvignon Blanc", "Whatever's cheapest at the bottle-o that nobody's tried"], price: "$" },
        Autumn: { names: ["Whatever cask wine is in the share house fridge", "A glass of Squealing Pig Sauvignon Blanc", "Whatever's cheapest at the bottle-o that nobody's tried"], price: "$" },
        Winter: { names: ["Whatever cask wine is in the share house fridge", "A glass of Squealing Pig Sauvignon Blanc", "Whatever's cheapest at the bottle-o that nobody's tried"], price: "$" },
        Spring: { names: ["Whatever cask wine is in the share house fridge", "A glass of Squealing Pig Sauvignon Blanc", "Whatever's cheapest at the bottle-o that nobody's tried"], price: "$" },
      },
      Normal: {
        Summer: { names: ["A natural wine from a small Adelaide Hills producer nobody's heard of", "A skin-contact wine from a Yarra Valley producer", "A skin-contact wine from a tiny Margaret River producer"], price: "$$" },
        Autumn: { names: ["A natural wine from a small Adelaide Hills producer nobody's heard of", "A skin-contact wine from a Yarra Valley producer", "A skin-contact wine from a tiny Margaret River producer"], price: "$$" },
        Winter: { names: ["A natural wine from a small Adelaide Hills producer nobody's heard of", "A skin-contact wine from a Yarra Valley producer", "A skin-contact wine from a tiny Margaret River producer"], price: "$$" },
        Spring: { names: ["A natural wine from a small Adelaide Hills producer nobody's heard of", "A skin-contact wine from a Yarra Valley producer", "A skin-contact wine from a tiny Margaret River producer"], price: "$$" },
      },
      "Treat Them": {
        Summer: { names: ["An orange wine from a tiny Yarra Valley producer, ask your bottle-o for their weirdest bottle", "A pet-nat from a small Adelaide Hills producer", "A pét-nat from a producer so small it doesn't have a website"], price: "$$$" },
        Autumn: { names: ["An orange wine from a tiny Yarra Valley producer, ask your bottle-o for their weirdest bottle", "A pet-nat from a small Adelaide Hills producer", "A pét-nat from a producer so small it doesn't have a website"], price: "$$$" },
        Winter: { names: ["An orange wine from a tiny Yarra Valley producer, ask your bottle-o for their weirdest bottle", "A pet-nat from a small Adelaide Hills producer", "A pét-nat from a producer so small it doesn't have a website"], price: "$$$" },
        Spring: { names: ["An orange wine from a tiny Yarra Valley producer, ask your bottle-o for their weirdest bottle", "A pet-nat from a small Adelaide Hills producer", "A pét-nat from a producer so small it doesn't have a website"], price: "$$$" },
      },
    },
    orderStyle: {
      Cheap: ["You'll find the weirdest cheap option on principle.", "You'll ask why it's the cheapest one.", "You'll pick the one with the weirdest label."],
      Normal: ["You'll ask if they have anything 'weirder'.", "You'll ask where it's actually from.", "You'll ask if it's biodynamic, unprompted."],
      "Treat Them": ["You'll pick the one nobody's heard of purely to have an opinion on it.", "You'll explain the label's backstory unprompted.", "You'll explain why it's underrated for four minutes."],
    },
    good: "Niche internet subcultures and big ideas",
    avoid: "Peer pressure or conformity asks",
  },
  Pisces: {
    symbol: "♓",
    element: "Water",
    vibe: "Crying at the Bar, Happily",
    drink: {
      Cheap: {
        Summer: { names: ["A Bacardi Breezer, tastes like schoolies", "A vodka, lime and soda", "A lemon, lime and bitters, extra ice"], price: "$" },
        Autumn: { names: ["A Bacardi Breezer, tastes like schoolies", "A vodka, lime and soda", "A lemon, lime and bitters"], price: "$" },
        Winter: { names: ["A Baileys hot chocolate, the emotional-support version of hot Milo", "A spiced rum hot chocolate", "A hot Milo with a nip of Baileys"], price: "$" },
        Spring: { names: ["A Bacardi Breezer, tastes like schoolies", "A vodka, lime and soda", "A lemon, lime and bitters"], price: "$" },
      },
      Normal: {
        Summer: { names: ["A Malibu and pineapple, basically a grown-up show bag", "A piña colada, extra ice", "A frozen daiquiri, strawberry if they've got it"], price: "$$" },
        Autumn: { names: ["A Malibu and pineapple, basically a grown-up show bag", "A piña colada", "A frozen daiquiri, strawberry if they've got it"], price: "$$" },
        Winter: { names: ["A spiced rum hot chocolate, comfort in a mug", "A Baileys hot chocolate", "A spiced rum hot chocolate, extra marshmallows"], price: "$$" },
        Spring: { names: ["A Malibu and pineapple, basically a grown-up show bag", "A piña colada", "A frozen daiquiri, strawberry if they've got it"], price: "$$" },
      },
      "Treat Them": {
        Summer: { names: ["An espresso martini made with Baileys instead of the usual liqueur, indulgent and a bit much", "A French martini made with Chambord", "A French martini made with Chambord, indulgent and a bit much"], price: "$$$" },
        Autumn: { names: ["An espresso martini made with Baileys instead of the usual liqueur, indulgent and a bit much", "A French martini made with Chambord", "A French martini made with Chambord, indulgent and a bit much"], price: "$$$" },
        Winter: { names: ["An espresso martini made with Baileys instead of the usual liqueur, indulgent and a bit much", "A French martini made with Chambord", "A French martini made with Chambord, indulgent and a bit much"], price: "$$$" },
        Spring: { names: ["An espresso martini made with Baileys instead of the usual liqueur, indulgent and a bit much", "A French martini made with Chambord", "A French martini made with Chambord, indulgent and a bit much"], price: "$$$" },
      },
    },
    orderStyle: {
      Cheap: ["You'll forget you already ordered and get a second one.", "You'll order the same thing as whoever's next to you.", "You'll tear up a little for no reason, then blame the onions somewhere."],
      Normal: ["You'll forget what you ordered by the time it arrives.", "You'll ask for a straw for no reason.", "You'll toast to something unrelated to the occasion."],
      "Treat Them": ["You'll get emotional about how nice it is, unprompted.", "You'll take a photo of it before your first sip.", "You'll insist this is 'the one' and mean it emotionally."],
    },
    good: "Dreams, music, emotional check-ins",
    avoid: "Blunt criticism in public",
  },
};

// ============================================================
// NON-ALCOHOLIC — one option per sign per budget tier. Real brands
// (Lyre's, Seedlip, etc. are genuine zero-proof spirit companies).
// ============================================================
const MOCKTAILS = {
  Aries: {
    Cheap: {
      warm: ["A can of soda water with a squeeze of lime, skulled like a shot", "A lemon, lime and bitters, downed fast", "An icy cold ginger beer, treated like a trophy"],
      cold: ["A hot lemon and ginger, downed like it's a challenge", "A lemon, lime and bitters, no ice needed", "A strong black coffee, because they're not slowing down"],
    },
    Normal: {
      warm: ["A virgin Bundy and Coke — cola and a splash of bitters for the kick", "A zero-alc ginger beer with fresh lime, over ice", "A Heaps Normal non-alc pale ale, ice-cold"],
      cold: ["A virgin dark and stormy, warm ginger bite intact", "A Heaps Normal non-alc pale ale", "A spicy virgin mule, extra ginger"],
    },
    "Treat Them": {
      warm: ["A zero-proof spiced ginger shot, served ice-cold, still competitive energy", "A Lyre's dark and spicy, over ice", "A premium zero-proof margarita, salt rim and all"],
      cold: ["A zero-proof spiced ginger shot, still competitive energy", "A Lyre's dark and spicy, no ice", "A premium zero-proof old fashioned"],
    },
  },
  Taurus: {
    Cheap: {
      warm: ["A non-alcoholic sparkling grape juice, served like it's Moët", "A chilled apple and elderflower sparkling", "A fancy lemonade in the good glass, presentation matters"],
      cold: ["A warm spiced apple juice, served in the good mug", "A non-alcoholic sparkling grape juice, served like it's Moët", "A rich hot chocolate, the proper kind"],
    },
    Normal: {
      warm: ["A glass of Lyre's non-alcoholic rosé-style, chilled properly", "An Edenvale alcohol-free Chardonnay, chilled hard", "A sparkling elderflower with fresh mint, styled"],
      cold: ["A glass of Lyre's non-alcoholic Shiraz-style red, the classy substitute", "An Edenvale alcohol-free Shiraz", "A rich alcohol-free mulled 'wine', simmered properly"],
    },
    "Treat Them": {
      warm: ["A bottle of premium alcohol-free sparkling (Lyre's Cuvée or similar), in the good glasses", "A bottle of NON7 or similar premium zero-proof, properly chilled", "A zero-proof sparkling rosé, the expensive-looking one"],
      cold: ["A bottle of premium alcohol-free sparkling, decanted like it matters", "A Lyre's American Malt hot toddy, the good version", "A premium zero-proof red, opened early to breathe, obviously"],
    },
  },
  Gemini: {
    Cheap: {
      warm: ["A virgin Vodka Cruiser — soda and whatever cordial's in the fridge", "A soda with three different cordials, chaos in a glass", "Whatever fizzy thing's trending on their FYP, virgin version"],
      cold: ["A hot chocolate with extra marshmallows, obviously", "A chai latte, extra cinnamon", "Whatever warm thing's trending on their FYP this week"],
    },
    Normal: {
      warm: ["A non-alcoholic espresso martini (cold brew, sugar syrup, a dash of vanilla)", "A virgin passionfruit mojito, extra mint", "A kombucha spritz, whatever flavour's newest"],
      cold: ["A non-alcoholic espresso martini, still trending", "A warm spiced chai with oat milk, very shareable", "A virgin hot buttered rum, don't ask, just try it"],
    },
    "Treat Them": {
      warm: ["A proper zero-proof espresso martini — Mr Black do a non-alcoholic version now", "A Lyre's amalfi spritz, extremely photogenic", "A premium zero-proof passionfruit martini"],
      cold: ["A proper zero-proof espresso martini, still the moment", "A Lyre's espresso martini set, made properly", "A premium zero-proof negroni, for the plot"],
    },
  },
  Cancer: {
    Cheap: {
      warm: ["A frozen lemonade, nostalgic on purpose", "A creaming soda, tastes like childhood", "A homemade iced Milo, extra Milo"],
      cold: ["A hot chocolate, obviously", "A hot Milo, made the proper way", "A warm honey and lemon, the comfort classic"],
    },
    Normal: {
      warm: ["A virgin piña colada, holiday in a glass", "An iced chocolate with cream, pure comfort", "A frozen berry smoothie, secretly their favourite"],
      cold: ["A warm spiced apple cider, no rum needed", "A proper hot chocolate with cream and marshmallows", "A golden turmeric latte, cosy on purpose"],
    },
    "Treat Them": {
      warm: ["A premium virgin colada with real coconut cream", "A zero-proof amaretto sour, comforting and fancy", "An affogato with zero-proof coffee liqueur"],
      cold: ["A non-alcoholic mulled 'wine' (Lyre's or similar), simmered properly", "A premium zero-proof Irish-style cream hot chocolate", "A Lyre's coffee 'liqueur' affogato, warm and a bit much"],
    },
  },
  Leo: {
    Cheap: {
      warm: ["A non-alcoholic sparkling grape juice, popped with the same theatrics", "A fancy lemonade with a paper umbrella, the works", "A bright blue soda, purely for the visual"],
      cold: ["A non-alcoholic sparkling grape juice, popped with the same theatrics", "A hot chocolate with gold sprinkles if you can find them", "A dramatic red berry punch, served warm"],
    },
    Normal: {
      warm: ["A bottle of Edenvale non-alcoholic sparkling, chilled hard", "A zero-alc sparkling rosé, poured with ceremony", "A virgin strawberry daiquiri, garnished to the nines"],
      cold: ["A bottle of Edenvale non-alcoholic sparkling, still gets a toast", "A zero-alc sparkling rosé, poured with ceremony", "A flaming-adjacent virgin mocktail — ask for the theatrical one"],
    },
    "Treat Them": {
      warm: ["A premium zero-alcohol sparkling (Lyre's Blanc de Blancs or similar), still gets a toast", "A magnum-energy bottle of the best zero-proof bubbles in the shop", "A zero-proof French 75, in the proper flute"],
      cold: ["A premium zero-alcohol sparkling, still gets a toast", "The best zero-proof bubbles in the shop, no compromise", "A zero-proof champagne cocktail, gold leaf optional but encouraged"],
    },
  },
  Virgo: {
    Cheap: {
      warm: ["A soda water with bitters and lime, exactly measured", "A precisely brewed iced tea, no sugar, correct", "A sparkling water, specific brand, room for lime"],
      cold: ["A precisely brewed tea, correct steeping time, obviously", "A soda water with bitters, exactly measured", "A filter coffee, single origin if they've got it"],
    },
    Normal: {
      warm: ["A non-alcoholic gin and tonic (Seedlip or Lyre's), correct garnish or don't bother", "A Seedlip Garden and tonic, cucumber not lime, that matters", "A kombucha, checked the label first, obviously"],
      cold: ["A non-alcoholic gin, neat-style with a twist, tonic on the side", "A Seedlip Spice with warm apple, measured exactly", "A precisely made chai, spices counted"],
    },
    "Treat Them": {
      warm: ["A zero-proof negroni made with Lyre's Italian Spritz and Aperitif Rosso, equal parts", "A premium Seedlip martini, stirred the correct number of times", "A zero-proof gimlet, fresh lime only, non-negotiable"],
      cold: ["A zero-proof negroni, equal parts, don't deviate", "A premium Seedlip martini, stirred correctly", "A zero-proof boulevardier, made to spec"],
    },
  },
  Libra: {
    Cheap: {
      warm: ["A soda and cordial, styled like a spritz", "A pink lemonade, chosen entirely for the colour", "A sparkling elderflower, very aesthetic"],
      cold: ["A pretty pink hot chocolate, chosen for the photo", "A chai latte with latte art, obviously", "A rosy berry tea, aesthetic first"],
    },
    Normal: {
      warm: ["A non-alcoholic Aperol-style spritz (Crodino or Lyre's), styled for the photo", "A Crodino over ice with orange, extremely Italian summer", "A virgin Hugo spritz, elderflower and mint"],
      cold: ["A zero-proof negroni, since spritz season's over, aesthetically", "A warm spiced cranberry punch, very photogenic", "A zero-proof espresso martini, for the look"],
    },
    "Treat Them": {
      warm: ["A proper zero-proof spritz made with Lyre's Italian Spritz, the good version", "A premium virgin bellini with real peach", "A zero-proof French spritz, the fancy glass"],
      cold: ["A premium zero-proof boulevardier, still beautiful", "A zero-proof sbagliato, very of-the-moment", "A premium zero-proof cosmopolitan, in the proper coupe"],
    },
  },
  Scorpio: {
    Cheap: {
      warm: ["A Coke, neat, no explanation given", "A black iced coffee, no sugar, no comment", "A soda water, lime, silence"],
      cold: ["A Coke, neat, no explanation given", "A long black, no sugar, no comment", "A black tea, strong, that's it"],
    },
    Normal: {
      warm: ["A non-alcoholic whisky-style drink and dry (Lyre's American Malt)", "A cold brew, black, intense on purpose", "A smoky zero-proof mezcal-style with lime"],
      cold: ["A non-alcoholic whisky-style and dry, no small talk", "A Lyre's American Malt, neat, staring intensifies", "A smoky lapsang souchong tea, on brand"],
    },
    "Treat Them": {
      warm: ["A double pour of Lyre's American Malt, over one large cube", "A premium zero-proof whisky sour", "A smoked zero-proof old fashioned, theatrical smoke included"],
      cold: ["A double pour of Lyre's American Malt, neat, no small talk required", "A premium zero-proof old fashioned, no garnish games", "A smoked zero-proof old fashioned, obviously"],
    },
  },
  Sagittarius: {
    Cheap: {
      warm: ["Whatever soft drink's cold, they won't mind", "A random international soda from the world foods aisle", "Whatever the newest flavour in the fridge is"],
      cold: ["Whatever's warm, they're not fussy", "A random international tea from the world foods aisle", "Whatever the newest thing in the hot drinks line is"],
    },
    Normal: {
      warm: ["A ginger beer, bartender's non-alcoholic pick", "A kombucha they've never tried, on impulse", "A yuzu soda or whatever's most interesting on the list"],
      cold: ["A chai they've never tried before, on impulse", "A ginger beer, warmed with honey, trust the process", "Whatever warm thing the barista's excited about"],
    },
    "Treat Them": {
      warm: ["Whatever zero-proof cocktail the bartender's excited about this week", "The weirdest premium zero-proof thing on the list", "A zero-proof cocktail flight, all of them, why not"],
      cold: ["Whatever warm zero-proof thing the bartender's excited about", "The weirdest premium zero-proof thing on the list", "A zero-proof hot buttered rum, adventure in a mug"],
    },
  },
  Capricorn: {
    Cheap: {
      warm: ["A Coke, ironically, because they still respect a classic", "A black iced coffee, efficient", "A soda water, it does the job"],
      cold: ["A Coke, ironically, because they still respect a classic", "A long black, efficient", "A builder's tea, no nonsense"],
    },
    Normal: {
      warm: ["A non-alcoholic whisky and cola (Lyre's or Ritual Zero Proof)", "A cold brew, black, billed to focus", "A zero-alc craft beer, the sensible premium one"],
      cold: ["A non-alcoholic whisky and dry, no fuss", "A double-shot flat white, it's still a work night", "A zero-alc dark ale, the sensible premium one"],
    },
    "Treat Them": {
      warm: ["A pour of Lyre's American Malt over one large cube, they'll clock the effort", "A premium zero-proof whisky highball", "A top-shelf zero-proof old fashioned, worth the line item"],
      cold: ["A pour of Lyre's American Malt, neat, they'll clock the effort and respect it", "A premium zero-proof hot toddy, efficient comfort", "A top-shelf zero-proof old fashioned, worth the line item"],
    },
  },
  Aquarius: {
    Cheap: {
      warm: ["Whatever kombucha's in the share house fridge", "A homemade switchel, they'll explain what that is", "The weirdest soda in the international aisle"],
      cold: ["Whatever kombucha's in the share house fridge, cold is fine", "A homemade golden milk, they'll explain the turmeric", "The weirdest tea in the cupboard, steeped with conviction"],
    },
    Normal: {
      warm: ["A small-batch non-alcoholic 'natural wine' — there are a few decent ones now", "A craft shrub soda from a producer nobody's heard of", "A CBD seltzer or whatever's legally interesting this year"],
      cold: ["A small-batch non-alcoholic 'natural wine', room temp, they insist", "A craft drinking vinegar, warmed, hear them out", "An obscure herbal tisane from a tiny producer"],
    },
    "Treat Them": {
      warm: ["A zero-proof orange 'wine' from one of the newer alcohol-free producers", "A rare fermented soda from a producer with no website", "A premium zero-proof aperitivo nobody's heard of yet"],
      cold: ["A zero-proof orange 'wine', served at the temperature they specify", "A rare fermented tonic from a producer with no website", "A premium zero-proof amaro, for the discourse"],
    },
  },
  Pisces: {
    Cheap: {
      warm: ["A lemon, lime and bitters", "A creaming soda with a straw, nostalgic", "A frozen slushie, colour chosen emotionally"],
      cold: ["A hot Milo, the emotional-support classic", "A hot chocolate with extra marshmallows", "A warm vanilla milk, don't judge"],
    },
    Normal: {
      warm: ["A virgin piña colada, extra ice", "A virgin strawberry daiquiri, very dreamy", "A lychee and rose soda, chosen by vibes"],
      cold: ["A spiced hot chocolate, comfort in a mug", "A white hot chocolate, extra whipped cream", "A rose and cardamom latte, chosen by vibes"],
    },
    "Treat Them": {
      warm: ["A non-alcoholic espresso martini made with a zero-proof cream liqueur, still a bit much", "A premium virgin colada with toasted coconut", "A zero-proof pornstar martini, passionfruit and all"],
      cold: ["A non-alcoholic espresso martini with zero-proof cream liqueur, still a bit much", "A premium zero-proof Irish cream hot chocolate", "A zero-proof amaretto affogato, emotional in the best way"],
    },
  },
};

const MOCKTAIL_PRICES = { Cheap: "$", Normal: "$$", "Treat Them": "$$$" };
const WARM_SEASONS = { Summer: "warm", Spring: "warm", Autumn: "cold", Winter: "cold" };

const BUDGETS = ["Cheap", "Normal", "Treat Them"];

// Your element shapes your role in the night — 3 rotating lines each.
const ELEMENT_DYNAMIC = {
  Fire: ["You're the accelerant tonight — pace yourself accordingly.", "You'll suggest the next stop before this one's finished.", "Tonight's energy source: you. Don't burn out by nine."],
  Earth: ["You're the designated adult tonight, whether you like it or not.", "You booked this. You'll also be the one who remembers it properly.", "Someone has to keep the receipts. It's you. It's always you."],
  Air: ["You're the social glue tonight — introduce people, then vanish mid-conversation.", "You'll start three conversations and finish none. All will be great.", "Tonight's agenda is whatever you say it is, and it'll change twice."],
  Water: ["You're the emotional barometer tonight — read the room, then say the thing.", "Someone will open up to you tonight. You already know who.", "You'll feel the vibe shift before anyone else notices. Act accordingly."],
};

// Direction-aware reads: [buyer element]-[receiver element]. Flipping who's
// buying genuinely changes the reading, as it should.
const ORDERED_PAIR_READ = {
  "Fire-Fire": "Two main characters, one plot. Iconic or combustible, no in-between.",
  "Fire-Earth": "You're the spark, they're the fireplace. Bring the chaos to their comfort zone.",
  "Earth-Fire": "You ground their chaos. Tonight, let them drag you somewhere you secretly wanted to go.",
  "Fire-Air": "You light it, they fan it. Nobody's driving, but everyone's having fun.",
  "Air-Fire": "You talk them into it, they commit harder than you meant. Buckle up.",
  "Fire-Water": "You bring the spark, they bring the tears — the good kind, probably.",
  "Water-Fire": "You read the room, they set it on fire. Someone has to hold the drinks.",
  "Earth-Earth": "Mutual appreciation for a cheese plate and a five-year plan.",
  "Earth-Air": "You're booking the Uber. They forgot where you're going. It works.",
  "Air-Earth": "You bring the ideas, they bring the actual plan. Rare and functional.",
  "Earth-Water": "Cozy, low-drama, suspiciously functional. You're the structure, they're the soul.",
  "Water-Earth": "They keep you steady, you keep them feeling. A quietly great pairing.",
  "Air-Air": "Great conversation, terrible follow-through on plans. Iconic anyway.",
  "Air-Water": "They'll overshare. You'll ask great follow-up questions.",
  "Water-Air": "You feel it, they say it. Between you, one complete emotional sentence.",
  "Water-Water": "Emotional support squad. Bring tissues and a good bottle.",
};

// Modality is what separates same-element signs (Aries vs Leo vs Sagittarius).
// [buyer modality]-[receiver modality], 9 ordered combos.
const MODALITIES = {
  Aries: "Cardinal", Cancer: "Cardinal", Libra: "Cardinal", Capricorn: "Cardinal",
  Taurus: "Fixed", Leo: "Fixed", Scorpio: "Fixed", Aquarius: "Fixed",
  Gemini: "Mutable", Virgo: "Mutable", Sagittarius: "Mutable", Pisces: "Mutable",
};

const MODALITY_READ = {
  "Cardinal-Cardinal": "Two initiators, zero followers. Whoever texts first wins.",
  "Cardinal-Fixed": "You start it, they see it through. You'll leave first, they'll close the tab.",
  "Cardinal-Mutable": "You make the plan, they improve it mid-execution. Roll with it.",
  "Fixed-Cardinal": "They'll pitch five ideas. You'll approve one. That's the system.",
  "Fixed-Fixed": "Neither of you is changing venues. Pick the first one carefully.",
  "Fixed-Mutable": "You anchor the night, they orbit it. Someone needs to do both.",
  "Mutable-Cardinal": "They decide, you adapt. Honestly the smoothest possible arrangement.",
  "Mutable-Fixed": "You'll suggest a change of plans. They will not change plans. Accept this now.",
  "Mutable-Mutable": "No plan survives contact with either of you. That's the fun part.",
};

const ELEMENT_PAIR_READ = {
  "Fire-Fire": "Two main characters, one plot. Iconic or combustible, no in-between.",
  "Earth-Fire": "They ground your chaos. You drag them somewhere they secretly wanted to go.",
  "Air-Fire": "Pure kinetic energy. Nobody's driving, but everyone's having fun.",
  "Fire-Water": "You bring the spark, they bring the tears — the good kind, probably.",
  "Earth-Earth": "Mutual appreciation for a cheese plate and a five-year plan.",
  "Air-Earth": "One of you is booking the Uber. The other forgot where you're going. It works.",
  "Earth-Water": "Cozy, low-drama, suspiciously functional.",
  "Air-Air": "Great conversation, terrible follow-through on plans. Iconic anyway.",
  "Air-Water": "They'll overshare. You'll ask great follow-up questions.",
  "Water-Water": "Emotional support squad. Bring tissues and a good bottle.",
};

const ELEMENT_ACTIVITY = {
  "Fire-Fire": {
    Cheap: {
      Summer: { type: "Activity", specifics: ["Backyard cricket at the local park, loser buys snacks", "A kick of the footy at the local park, loser buys snacks", "A kick-to-kick at the park, first one to drop it buys snacks"], venue: "local park" },
      Spring: { type: "Activity", specifics: ["Backyard cricket at the local park, loser buys snacks", "A kick of the footy at the local park, loser buys snacks", "A kick-to-kick at the park, first one to drop it buys snacks"], venue: "local park" },
      Autumn: { type: "Activity", specifics: ["Indoor five-a-side footy at the local courts, loser buys snacks", "Indoor basketball at the local courts, loser buys snacks", "Indoor rock climbing, loser buys snacks"], venue: "indoor sports centre" },
      Winter: { type: "Activity", specifics: ["Indoor five-a-side footy at the local courts, loser buys snacks", "Indoor basketball at the local courts, loser buys snacks", "Indoor rock climbing, loser buys snacks"], venue: "indoor sports centre" },
    },
    Normal: {
      Summer: { type: "Activity", specifics: ["Ten-pin bowling, loser buys the next jug", "A pool comp at the pub, loser buys the next jug", "A game of pool at the pub, best of three, loser buys the jug"], venue: "bowling alley" },
      Autumn: { type: "Activity", specifics: ["Ten-pin bowling, loser buys the next jug", "A pool comp at the pub, loser buys the next jug", "A game of pool at the pub, best of three, loser buys the jug"], venue: "bowling alley" },
      Winter: { type: "Activity", specifics: ["Ten-pin bowling, loser buys the next jug", "A pool comp at the pub, loser buys the next jug", "A game of pool at the pub, best of three, loser buys the jug"], venue: "bowling alley" },
      Spring: { type: "Activity", specifics: ["Ten-pin bowling, loser buys the next jug", "A pool comp at the pub, loser buys the next jug", "A game of pool at the pub, best of three, loser buys the jug"], venue: "bowling alley" },
    },
    "Treat Them": {
      Summer: { type: "Activity", specifics: ["Go-karting, then drinks after, whoever's fastest picks the bar", "Axe throwing, then drinks after, whoever's fastest picks the bar", "Paintball, then drinks after, whoever's least covered in paint picks the bar"], venue: "indoor go-kart track" },
      Autumn: { type: "Activity", specifics: ["Go-karting, then drinks after, whoever's fastest picks the bar", "Axe throwing, then drinks after, whoever's fastest picks the bar", "Paintball, then drinks after, whoever's least covered in paint picks the bar"], venue: "indoor go-kart track" },
      Winter: { type: "Activity", specifics: ["Go-karting, then drinks after, whoever's fastest picks the bar", "Axe throwing, then drinks after, whoever's fastest picks the bar", "Paintball, then drinks after, whoever's least covered in paint picks the bar"], venue: "indoor go-kart track" },
      Spring: { type: "Activity", specifics: ["Go-karting, then drinks after, whoever's fastest picks the bar", "Axe throwing, then drinks after, whoever's fastest picks the bar", "Paintball, then drinks after, whoever's least covered in paint picks the bar"], venue: "indoor go-kart track" },
    },
  },
  "Earth-Fire": {
    Cheap: {
      Summer: { type: "Dinner", specifics: ["Parma and pints at the local pub", "Schnitty and pints at the local pub", "Fish and chips at the pub, extra chips to share"], venue: "pub with parmas" },
      Autumn: { type: "Dinner", specifics: ["Parma and pints at the local pub", "Schnitty and pints at the local pub", "Fish and chips at the pub, extra chips to share"], venue: "pub with parmas" },
      Winter: { type: "Dinner", specifics: ["Parma and pints at the local pub", "Schnitty and pints at the local pub", "Fish and chips at the pub, extra chips to share"], venue: "pub with parmas" },
      Spring: { type: "Dinner", specifics: ["Parma and pints at the local pub", "Schnitty and pints at the local pub", "Fish and chips at the pub, extra chips to share"], venue: "pub with parmas" },
    },
    Normal: {
      Summer: { type: "Dinner", specifics: ["Argentinian steakhouse, order the biggest cut on the menu", "A proper steakhouse, order the biggest cut", "A proper Italian steakhouse, order the bistecca and share it"], venue: "Argentinian steakhouse" },
      Autumn: { type: "Dinner", specifics: ["Argentinian steakhouse, order the biggest cut on the menu", "A proper steakhouse, order the biggest cut", "A proper Italian steakhouse, order the bistecca and share it"], venue: "Argentinian steakhouse" },
      Winter: { type: "Dinner", specifics: ["Argentinian steakhouse, order the biggest cut on the menu", "A proper steakhouse, order the biggest cut", "A proper Italian steakhouse, order the bistecca and share it"], venue: "Argentinian steakhouse" },
      Spring: { type: "Dinner", specifics: ["Argentinian steakhouse, order the biggest cut on the menu", "A proper steakhouse, order the biggest cut", "A proper Italian steakhouse, order the bistecca and share it"], venue: "Argentinian steakhouse" },
    },
    "Treat Them": {
      Summer: { type: "Dinner", specifics: ["Wagyu tasting menu, no substitutions", "A dry-aged steak tasting menu, no substitutions", "A tomahawk steak for the table, no substitutions, ever"], venue: "wagyu steak restaurant" },
      Autumn: { type: "Dinner", specifics: ["Wagyu tasting menu, no substitutions", "A dry-aged steak tasting menu, no substitutions", "A tomahawk steak for the table, no substitutions, ever"], venue: "wagyu steak restaurant" },
      Winter: { type: "Dinner", specifics: ["Wagyu tasting menu, no substitutions", "A dry-aged steak tasting menu, no substitutions", "A tomahawk steak for the table, no substitutions, ever"], venue: "wagyu steak restaurant" },
      Spring: { type: "Dinner", specifics: ["Wagyu tasting menu, no substitutions", "A dry-aged steak tasting menu, no substitutions", "A tomahawk steak for the table, no substitutions, ever"], venue: "wagyu steak restaurant" },
    },
  },
  "Air-Fire": {
    Cheap: {
      Summer: { type: "Drinks", specifics: ["Pub crawl through whatever's walking distance", "A few pints at whichever pub's closest", "A backyard barbecue with whoever's around, BYO"], venue: "pub" },
      Autumn: { type: "Drinks", specifics: ["Pub crawl through whatever's walking distance", "A few pints at whichever pub's closest", "A backyard barbecue with whoever's around, BYO"], venue: "pub" },
      Winter: { type: "Drinks", specifics: ["Pub crawl through whatever's walking distance", "A few pints at whichever pub's closest", "A backyard barbecue with whoever's around, BYO"], venue: "pub" },
      Spring: { type: "Drinks", specifics: ["Pub crawl through whatever's walking distance", "A few pints at whichever pub's closest", "A backyard barbecue with whoever's around, BYO"], venue: "pub" },
    },
    Normal: {
      Summer: { type: "Drinks", specifics: ["Rooftop bar, then wherever the night decides", "A rooftop bar with a view, then wherever the night decides", "A beer garden with live music, then wherever the night decides"], venue: "rooftop bar" },
      Spring: { type: "Drinks", specifics: ["Rooftop bar, then wherever the night decides", "A rooftop bar with a view, then wherever the night decides", "A beer garden with live music, then wherever the night decides"], venue: "rooftop bar" },
      Autumn: { type: "Drinks", specifics: ["A cosy pub with a fireplace, then wherever the night decides", "A whisky bar with good heating, then wherever the night decides", "A whisky bar with a good jukebox, then wherever the night decides"], venue: "pub with a fireplace" },
      Winter: { type: "Drinks", specifics: ["A cosy pub with a fireplace, then wherever the night decides", "A whisky bar with good heating, then wherever the night decides", "A whisky bar with a good jukebox, then wherever the night decides"], venue: "pub with a fireplace" },
    },
    "Treat Them": {
      Summer: { type: "Drinks", specifics: ["Cocktail bar with a tasting flight, splurge on the good list", "A speakeasy-style cocktail bar, splurge on the good list", "A late-night jazz bar with proper cocktails, no rush to leave"], venue: "cocktail bar" },
      Autumn: { type: "Drinks", specifics: ["Cocktail bar with a tasting flight, splurge on the good list", "A speakeasy-style cocktail bar, splurge on the good list", "A late-night jazz bar with proper cocktails, no rush to leave"], venue: "cocktail bar" },
      Winter: { type: "Drinks", specifics: ["Cocktail bar with a tasting flight, splurge on the good list", "A speakeasy-style cocktail bar, splurge on the good list", "A late-night jazz bar with proper cocktails, no rush to leave"], venue: "cocktail bar" },
      Spring: { type: "Drinks", specifics: ["Cocktail bar with a tasting flight, splurge on the good list", "A speakeasy-style cocktail bar, splurge on the good list", "A late-night jazz bar with proper cocktails, no rush to leave"], venue: "cocktail bar" },
    },
  },
  "Fire-Water": {
    Cheap: {
      Summer: { type: "Activity", specifics: ["Outdoor mini golf, then chips on the way home", "A game of frisbee golf, then chips on the way home", "A go at the local skate park or basketball court, then ice creams"], venue: "outdoor mini golf" },
      Spring: { type: "Activity", specifics: ["Outdoor mini golf, then chips on the way home", "A game of frisbee golf, then chips on the way home", "A go at the local skate park or basketball court, then ice creams"], venue: "outdoor mini golf" },
      Autumn: { type: "Activity", specifics: ["Indoor mini golf, then chips on the way home", "A trampoline park, then chips on the way home", "An arcade session, then chips on the way home"], venue: "indoor mini golf" },
      Winter: { type: "Activity", specifics: ["Indoor mini golf, then chips on the way home", "A trampoline park, then chips on the way home", "An arcade session, then chips on the way home"], venue: "indoor mini golf" },
    },
    Normal: {
      Summer: { type: "Activity", specifics: ["Laser tag, then straight to someone's couch for a debrief", "Paintball, then straight to someone's couch for a debrief", "Karaoke, loser has to sing the ballad"], venue: "laser tag arena" },
      Autumn: { type: "Activity", specifics: ["Laser tag, then straight to someone's couch for a debrief", "Paintball, then straight to someone's couch for a debrief", "Karaoke, loser has to sing the ballad"], venue: "laser tag arena" },
      Winter: { type: "Activity", specifics: ["Laser tag, then straight to someone's couch for a debrief", "Paintball, then straight to someone's couch for a debrief", "Karaoke, loser has to sing the ballad"], venue: "laser tag arena" },
      Spring: { type: "Activity", specifics: ["Laser tag, then straight to someone's couch for a debrief", "Paintball, then straight to someone's couch for a debrief", "Karaoke, loser has to sing the ballad"], venue: "laser tag arena" },
    },
    "Treat Them": {
      Summer: { type: "Activity", specifics: ["Indoor skydiving, then a quiet dinner to come back down", "A helicopter joy flight, then a quiet dinner to come back down", "A hot air balloon ride at sunrise, then a big breakfast after"], venue: "indoor skydiving" },
      Autumn: { type: "Activity", specifics: ["Indoor skydiving, then a quiet dinner to come back down", "A helicopter joy flight, then a quiet dinner to come back down", "A hot air balloon ride at sunrise, then a big breakfast after"], venue: "indoor skydiving" },
      Winter: { type: "Activity", specifics: ["Indoor skydiving, then a quiet dinner to come back down", "A helicopter joy flight, then a quiet dinner to come back down", "A hot air balloon ride at sunrise, then a big breakfast after"], venue: "indoor skydiving" },
      Spring: { type: "Activity", specifics: ["Indoor skydiving, then a quiet dinner to come back down", "A helicopter joy flight, then a quiet dinner to come back down", "A hot air balloon ride at sunrise, then a big breakfast after"], venue: "indoor skydiving" },
    },
  },
  "Earth-Earth": {
    Cheap: {
      Summer: { type: "Dinner", specifics: ["BYO Italian, share a couple of pizzas and a cheap red", "BYO Italian, share pasta and a cheap red", "A cheese and charcuterie board at home, cheap wine, no fuss"], venue: "BYO Italian restaurant" },
      Autumn: { type: "Dinner", specifics: ["BYO Italian, share a couple of pizzas and a cheap red", "BYO Italian, share pasta and a cheap red", "A cheese and charcuterie board at home, cheap wine, no fuss"], venue: "BYO Italian restaurant" },
      Winter: { type: "Dinner", specifics: ["BYO Italian, share a couple of pizzas and a cheap red", "BYO Italian, share pasta and a cheap red", "A cheese and charcuterie board at home, cheap wine, no fuss"], venue: "BYO Italian restaurant" },
      Spring: { type: "Dinner", specifics: ["BYO Italian, share a couple of pizzas and a cheap red", "BYO Italian, share pasta and a cheap red", "A cheese and charcuterie board at home, cheap wine, no fuss"], venue: "BYO Italian restaurant" },
    },
    Normal: {
      Summer: { type: "Dinner", specifics: ["Italian, share every entree on the table, get the good red", "Italian, order family-style, get the good red", "A proper French bistro, order too much bread"], venue: "Italian restaurant" },
      Autumn: { type: "Dinner", specifics: ["Italian, share every entree on the table, get the good red", "Italian, order family-style, get the good red", "A proper French bistro, order too much bread"], venue: "Italian restaurant" },
      Winter: { type: "Dinner", specifics: ["Italian, share every entree on the table, get the good red", "Italian, order family-style, get the good red", "A proper French bistro, order too much bread"], venue: "Italian restaurant" },
      Spring: { type: "Dinner", specifics: ["Italian, share every entree on the table, get the good red", "Italian, order family-style, get the good red", "A proper French bistro, order too much bread"], venue: "Italian restaurant" },
    },
    "Treat Them": {
      Summer: { type: "Dinner", specifics: ["Degustation menu, wine pairing included", "Chef's tasting menu, wine pairing included", "A long lunch degustation, no phones at the table, that's the rule"], venue: "degustation restaurant" },
      Autumn: { type: "Dinner", specifics: ["Degustation menu, wine pairing included", "Chef's tasting menu, wine pairing included", "A long lunch degustation, no phones at the table, that's the rule"], venue: "degustation restaurant" },
      Winter: { type: "Dinner", specifics: ["Degustation menu, wine pairing included", "Chef's tasting menu, wine pairing included", "A long lunch degustation, no phones at the table, that's the rule"], venue: "degustation restaurant" },
      Spring: { type: "Dinner", specifics: ["Degustation menu, wine pairing included", "Chef's tasting menu, wine pairing included", "A long lunch degustation, no phones at the table, that's the rule"], venue: "degustation restaurant" },
    },
  },
  "Air-Earth": {
    Cheap: {
      Summer: { type: "Activity", specifics: ["Trivia night at the local pub, free entry, cheap jugs", "Trivia night at the local pub, cheap jugs, no shame in losing", "Board games at home with snacks, loser does the dishes"], venue: "pub trivia night" },
      Autumn: { type: "Activity", specifics: ["Trivia night at the local pub, free entry, cheap jugs", "Trivia night at the local pub, cheap jugs, no shame in losing", "Board games at home with snacks, loser does the dishes"], venue: "pub trivia night" },
      Winter: { type: "Activity", specifics: ["Trivia night at the local pub, free entry, cheap jugs", "Trivia night at the local pub, cheap jugs, no shame in losing", "Board games at home with snacks, loser does the dishes"], venue: "pub trivia night" },
      Spring: { type: "Activity", specifics: ["Trivia night at the local pub, free entry, cheap jugs", "Trivia night at the local pub, cheap jugs, no shame in losing", "Board games at home with snacks, loser does the dishes"], venue: "pub trivia night" },
    },
    Normal: {
      Summer: { type: "Activity", specifics: ["Trivia night at a proper trivia bar, sports vs pop culture round", "Trivia night at a proper trivia bar, general knowledge showdown", "A pub quiz league night, take it far too seriously"], venue: "trivia bar" },
      Autumn: { type: "Activity", specifics: ["Trivia night at a proper trivia bar, sports vs pop culture round", "Trivia night at a proper trivia bar, general knowledge showdown", "A pub quiz league night, take it far too seriously"], venue: "trivia bar" },
      Winter: { type: "Activity", specifics: ["Trivia night at a proper trivia bar, sports vs pop culture round", "Trivia night at a proper trivia bar, general knowledge showdown", "A pub quiz league night, take it far too seriously"], venue: "trivia bar" },
      Spring: { type: "Activity", specifics: ["Trivia night at a proper trivia bar, sports vs pop culture round", "Trivia night at a proper trivia bar, general knowledge showdown", "A pub quiz league night, take it far too seriously"], venue: "trivia bar" },
    },
    "Treat Them": {
      Summer: { type: "Activity", specifics: ["Book out a private escape room for the group", "Book a private murder mystery night for the group", "A private cooking class for the group, competitive by the second course"], venue: "escape room" },
      Autumn: { type: "Activity", specifics: ["Book out a private escape room for the group", "Book a private murder mystery night for the group", "A private cooking class for the group, competitive by the second course"], venue: "escape room" },
      Winter: { type: "Activity", specifics: ["Book out a private escape room for the group", "Book a private murder mystery night for the group", "A private cooking class for the group, competitive by the second course"], venue: "escape room" },
      Spring: { type: "Activity", specifics: ["Book out a private escape room for the group", "Book a private murder mystery night for the group", "A private cooking class for the group, competitive by the second course"], venue: "escape room" },
    },
  },
  "Earth-Water": {
    Cheap: {
      Summer: { type: "Activity", specifics: ["Throw something cheap on the BBQ, cheapest bottle from the servo", "A quick pasta salad at home, cheapest bottle from the servo", "A picnic in the park, cheap wine, no plans"], venue: "supermarket" },
      Spring: { type: "Activity", specifics: ["Throw something cheap on the BBQ, cheapest bottle from the servo", "A quick pasta salad at home, cheapest bottle from the servo", "A picnic in the park, cheap wine, no plans"], venue: "supermarket" },
      Autumn: { type: "Activity", specifics: ["Cook a simple pasta at home, cheapest bottle from the servo", "A simple stir fry at home, cheapest bottle from the servo", "A slow-cooked stew at home, cheap wine, no plans"], venue: "supermarket" },
      Winter: { type: "Activity", specifics: ["Cook a simple pasta at home, cheapest bottle from the servo", "A simple stir fry at home, cheapest bottle from the servo", "A slow-cooked stew at home, cheap wine, no plans"], venue: "supermarket" },
    },
    Normal: {
      Summer: { type: "Activity", specifics: ["Fire up the BBQ together, low stakes, high comfort", "A backyard seafood boil, low stakes, high comfort", "Fish on the barbecue, a decent white to match"], venue: "butcher" },
      Spring: { type: "Activity", specifics: ["Fire up the BBQ together, low stakes, high comfort", "A backyard seafood boil, low stakes, high comfort", "Fish on the barbecue, a decent white to match"], venue: "butcher" },
      Autumn: { type: "Activity", specifics: ["Cook a Sunday roast together, low stakes, high comfort", "A slow-cooked casserole together, low stakes, high comfort", "A braise in the oven all afternoon, a decent red to match"], venue: "butcher" },
      Winter: { type: "Activity", specifics: ["Cook a Sunday roast together, low stakes, high comfort", "A slow-cooked casserole together, low stakes, high comfort", "A braise in the oven all afternoon, a decent red to match"], venue: "butcher" },
    },
    "Treat Them": {
      Summer: { type: "Activity", specifics: ["Cook a proper seafood spread from a good providore", "A proper prawn and oyster spread from a good providore", "A proper seafood platter from the fish market, the good champagne"], venue: "providore" },
      Spring: { type: "Activity", specifics: ["Cook a proper seafood spread from a good providore", "A proper prawn and oyster spread from a good providore", "A proper seafood platter from the fish market, the good champagne"], venue: "providore" },
      Autumn: { type: "Activity", specifics: ["Cook a proper roast from a good providore", "A slow-braised lamb shoulder from a good providore", "A slow-roasted lamb shoulder, the good red"], venue: "providore" },
      Winter: { type: "Activity", specifics: ["Cook a proper roast from a good providore", "A slow-braised lamb shoulder from a good providore", "A slow-roasted lamb shoulder, the good red"], venue: "providore" },
    },
  },
  "Air-Air": {
    Cheap: {
      Summer: { type: "Drinks", specifics: ["Backyard drinks, BYO, whoever's got the biggest esky hosts", "A picnic in the park, BYO, whoever's got the biggest esky hosts", "A share house barbecue, everyone brings something"], venue: "bottle shop" },
      Spring: { type: "Drinks", specifics: ["Backyard drinks, BYO, whoever's got the biggest esky hosts", "A picnic in the park, BYO, whoever's got the biggest esky hosts", "A share house barbecue, everyone brings something"], venue: "bottle shop" },
      Autumn: { type: "Drinks", specifics: ["Drinks at someone's place, BYO, whoever's got the best heater hosts", "A games night at someone's place, BYO", "A games night at someone's place, everyone brings something"], venue: "bottle shop" },
      Winter: { type: "Drinks", specifics: ["Drinks at someone's place, BYO, whoever's got the best heater hosts", "A games night at someone's place, BYO", "A games night at someone's place, everyone brings something"], venue: "bottle shop" },
    },
    Normal: {
      Summer: { type: "Drinks", specifics: ["Beer garden with the whole group, more chaos", "A pub crawl with the whole group, more chaos", "A festival or outdoor gig with the group"], venue: "beer garden" },
      Spring: { type: "Drinks", specifics: ["Beer garden with the whole group, more chaos", "A pub crawl with the whole group, more chaos", "A festival or outdoor gig with the group"], venue: "beer garden" },
      Autumn: { type: "Drinks", specifics: ["A pub with a solid beer list and proper heating, whole group", "A wine bar with the whole group, proper heating", "A comedy show with the group, drinks after"], venue: "pub with indoor seating" },
      Winter: { type: "Drinks", specifics: ["A pub with a solid beer list and proper heating, whole group", "A wine bar with the whole group, proper heating", "A comedy show with the group, drinks after"], venue: "pub with indoor seating" },
    },
    "Treat Them": {
      Summer: { type: "Drinks", specifics: ["Book a private booth at a proper bar, shout the group a round", "Book a rooftop function space, shout the group a round", "A private karaoke room booked for the whole group"], venue: "bar with private booths" },
      Autumn: { type: "Drinks", specifics: ["Book a private booth at a proper bar, shout the group a round", "Book a rooftop function space, shout the group a round", "A private karaoke room booked for the whole group"], venue: "bar with private booths" },
      Winter: { type: "Drinks", specifics: ["Book a private booth at a proper bar, shout the group a round", "Book a rooftop function space, shout the group a round", "A private karaoke room booked for the whole group"], venue: "bar with private booths" },
      Spring: { type: "Drinks", specifics: ["Book a private booth at a proper bar, shout the group a round", "Book a rooftop function space, shout the group a round", "A private karaoke room booked for the whole group"], venue: "bar with private booths" },
    },
  },
  "Air-Water": {
    Cheap: {
      Summer: { type: "Activity", specifics: ["Free beach walk, servo ice creams after", "A free walk along the river, servo ice creams after", "A swim at the local pool, servo snacks after"], venue: "beach" },
      Spring: { type: "Activity", specifics: ["Free beach walk, servo ice creams after", "A free walk along the river, servo ice creams after", "A swim at the local pool, servo snacks after"], venue: "beach" },
      Autumn: { type: "Activity", specifics: ["A free walk somewhere scenic, servo hot chips after", "A free walk through the botanic gardens, servo hot chips after", "A visit to a local gallery, coffee after"], venue: "scenic walking track" },
      Winter: { type: "Activity", specifics: ["A free walk somewhere scenic, servo hot chips after", "A free walk through the botanic gardens, servo hot chips after", "A visit to a local gallery, coffee after"], venue: "scenic walking track" },
    },
    Normal: {
      Summer: { type: "Activity", specifics: ["Long beach walk into three hours at a wine bar", "A coastal walk into three hours at a wine bar", "A ferry ride somewhere scenic, drinks at the other end"], venue: "wine bar" },
      Spring: { type: "Activity", specifics: ["Long beach walk into three hours at a wine bar", "A coastal walk into three hours at a wine bar", "A ferry ride somewhere scenic, drinks at the other end"], venue: "wine bar" },
      Autumn: { type: "Activity", specifics: ["A long scenic walk into three hours at a cosy wine bar", "A walk through the gardens into three hours at a cosy wine bar", "A day trip somewhere scenic, drinks at the other end"], venue: "wine bar" },
      Winter: { type: "Activity", specifics: ["A long scenic walk into three hours at a cosy wine bar", "A walk through the gardens into three hours at a cosy wine bar", "A day trip somewhere scenic, drinks at the other end"], venue: "wine bar" },
    },
    "Treat Them": {
      Summer: { type: "Activity", specifics: ["Coastal walk booked around a long lazy lunch", "A harbourside walk booked around a long lazy lunch", "A sunset cruise, drinks included, take it slow"], venue: "waterfront restaurant" },
      Spring: { type: "Activity", specifics: ["Coastal walk booked around a long lazy lunch", "A harbourside walk booked around a long lazy lunch", "A sunset cruise, drinks included, take it slow"], venue: "waterfront restaurant" },
      Autumn: { type: "Activity", specifics: ["A scenic walk booked around a long lazy lunch with a fireplace", "A gardens walk booked around a long lazy lunch with a fireplace", "A sunset cruise, drinks included, take it slow"], venue: "restaurant with a fireplace" },
      Winter: { type: "Activity", specifics: ["A scenic walk booked around a long lazy lunch with a fireplace", "A gardens walk booked around a long lazy lunch with a fireplace", "A sunset cruise, drinks included, take it slow"], venue: "restaurant with a fireplace" },
    },
  },
  "Water-Water": {
    Cheap: {
      Summer: { type: "Drinks", specifics: ["Cheap bottle of wine on the couch, low-key, no plans", "A cheap six-pack on the couch, low-key, no plans", "A movie night at home, cheap drinks, blankets required"], venue: "bottle shop" },
      Autumn: { type: "Drinks", specifics: ["Cheap bottle of wine on the couch, low-key, no plans", "A cheap six-pack on the couch, low-key, no plans", "A movie night at home, cheap drinks, blankets required"], venue: "bottle shop" },
      Winter: { type: "Drinks", specifics: ["Cheap bottle of wine on the couch, low-key, no plans", "A cheap six-pack on the couch, low-key, no plans", "A movie night at home, cheap drinks, blankets required"], venue: "bottle shop" },
      Spring: { type: "Drinks", specifics: ["Cheap bottle of wine on the couch, low-key, no plans", "A cheap six-pack on the couch, low-key, no plans", "A movie night at home, cheap drinks, blankets required"], venue: "bottle shop" },
    },
    Normal: {
      Summer: { type: "Drinks", specifics: ["Low-key wine night, one bottle, no plans past 'let's see how we feel'", "Low-key movie night, one bottle, no plans past 'let's see how we feel'", "A board game and a bottle of something, low-key, no plans"], venue: "cozy wine bar" },
      Autumn: { type: "Drinks", specifics: ["Low-key wine night, one bottle, no plans past 'let's see how we feel'", "Low-key movie night, one bottle, no plans past 'let's see how we feel'", "A board game and a bottle of something, low-key, no plans"], venue: "cozy wine bar" },
      Winter: { type: "Drinks", specifics: ["Low-key wine night, one bottle, no plans past 'let's see how we feel'", "Low-key movie night, one bottle, no plans past 'let's see how we feel'", "A board game and a bottle of something, low-key, no plans"], venue: "cozy wine bar" },
      Spring: { type: "Drinks", specifics: ["Low-key wine night, one bottle, no plans past 'let's see how we feel'", "Low-key movie night, one bottle, no plans past 'let's see how we feel'", "A board game and a bottle of something, low-key, no plans"], venue: "cozy wine bar" },
    },
    "Treat Them": {
      Summer: { type: "Drinks", specifics: ["Wine bar with a proper by-the-glass list, take your time", "A whisky bar with a proper tasting list, take your time", "A day spa followed by a quiet dinner, fully unplugged"], venue: "wine bar with tasting flights" },
      Autumn: { type: "Drinks", specifics: ["Wine bar with a proper by-the-glass list, take your time", "A whisky bar with a proper tasting list, take your time", "A day spa followed by a quiet dinner, fully unplugged"], venue: "wine bar with tasting flights" },
      Winter: { type: "Drinks", specifics: ["Wine bar with a proper by-the-glass list, take your time", "A whisky bar with a proper tasting list, take your time", "A day spa followed by a quiet dinner, fully unplugged"], venue: "wine bar with tasting flights" },
      Spring: { type: "Drinks", specifics: ["Wine bar with a proper by-the-glass list, take your time", "A whisky bar with a proper tasting list, take your time", "A day spa followed by a quiet dinner, fully unplugged"], venue: "wine bar with tasting flights" },
    },
  },
};

const SEASON_TOPICS = {
  Australia: {
    Summer: {
      bring: ["Christmas plans, the cricket, or New Year's plans", "Beach plans or where everyone's going for the long weekend", "summer holiday plans, wherever people are heading"],
      avoid: ["complaining about the heat, everyone's already over it", "asking if they've started their Christmas shopping yet", "sunburn stories, everyone's got one and they're all the same"],
    },
    Autumn: {
      bring: ["how their footy team's season is shaping up", "footy tipping competition banter", "footy finals tipping, everyone's got an opinion"],
      avoid: ["daylight saving, nobody's over the time change yet", "asking about their end-of-financial-year admin", "the end of daylight saving, it's still a sore subject"],
    },
    Winter: {
      bring: ["State of Origin or the footy finals race", "snow trip plans if anyone's going", "footy finals build-up or a good winter getaway idea"],
      avoid: ["the cold, or asking why they haven't left the house", "asking about their Dry July progress", "flu season complaints, nobody wants the details"],
    },
    Spring: {
      bring: ["Melbourne Cup sweeps or grand final plans", "spring racing carnival outfits", "footy grand final plans or Melbourne Cup outfits"],
      avoid: ["hay fever complaints, they've heard enough of their own", "asking if they're 'summer body ready' yet", "New Year's resolutions nobody kept"],
    },
  },
  "New Zealand": {
    Summer: {
      bring: ["Christmas plans, the cricket, or New Year's plans", "beach plans or where everyone's heading for the long weekend", "summer holiday plans, wherever people are heading"],
      avoid: ["complaining about the heat, everyone's already over it", "asking if they've started their Christmas shopping yet", "sunburn stories, everyone's got one and they're all the same"],
    },
    Autumn: {
      bring: ["how the Super Rugby season's shaping up", "Rugby Championship banter", "Bledisloe Cup tipping, everyone's got an opinion"],
      avoid: ["daylight saving, nobody's over the time change yet", "asking about their end-of-financial-year admin", "the end of daylight saving, it's still a sore subject"],
    },
    Winter: {
      bring: ["All Blacks test matches or a good winter getaway idea", "ski season plans if anyone's heading to Queenstown", "rugby test match tipping"],
      avoid: ["the cold, or asking why they haven't left the house", "asking about their Dry July progress", "flu season complaints, nobody wants the details"],
    },
    Spring: {
      bring: ["Bledisloe Cup rematch banter", "grand final plans if their footy code's still in it", "Melbourne Cup sweeps, plenty of Kiwis still watch it"],
      avoid: ["hay fever complaints, they've heard enough of their own", "asking if they're 'summer body ready' yet", "New Year's resolutions nobody kept"],
    },
  },
  "United States": {
    Summer: {
      bring: ["Fourth of July plans or the latest blockbuster everyone's seeing", "baseball season and who's leading their division", "summer road trip plans"],
      avoid: ["complaining about the heat, everyone's already over it", "asking if they've started back-to-school shopping yet", "sunburn stories, everyone's got one and they're all the same"],
    },
    Autumn: {
      bring: ["how their NFL team's season is shaping up", "fantasy football league drama", "World Series predictions"],
      avoid: ["daylight saving, nobody's over the time change yet", "asking about their Halloween costume plans before they've decided", "pumpkin spice discourse, it's been done to death"],
    },
    Winter: {
      bring: ["the NFL playoff picture or who's making the Super Bowl", "Thanksgiving leftovers stories", "Super Bowl squares and snack plans"],
      avoid: ["the cold, or asking why they haven't left the house", "New Year's resolutions, give it a week", "asking about their holiday shopping stress"],
    },
    Spring: {
      bring: ["March Madness brackets or who they've got winning it all", "baseball season starting back up", "the Masters if they're into golf"],
      avoid: ["allergy season complaints, they've heard enough of their own", "asking if they've filed their taxes yet", "tax day stress in general"],
    },
  },
  "United Kingdom": {
    Summer: {
      bring: ["Wimbledon or who they reckon's winning it", "the Ashes if it's on this year", "summer holiday plans, wherever people are heading"],
      avoid: ["complaining about the heat, it's still not that hot", "asking if the trains are running properly (they're not)", "sunburn stories, everyone's got one and they're all the same"],
    },
    Autumn: {
      bring: ["how their Premier League team's season is shaping up", "Rugby World Cup or Six Nations build-up chat", "Bonfire Night plans"],
      avoid: ["the clocks changing, nobody's over it", "asking about their energy bill this winter", "asking if they've started Christmas shopping already"],
    },
    Winter: {
      bring: ["Christmas panto plans or what they're watching over the break", "Six Nations kicking off", "January transfer window gossip"],
      avoid: ["the cold and the dark at 4pm, everyone knows", "New Year's resolutions, give it a week", "Dry January progress, nobody wants updates"],
    },
    Spring: {
      bring: ["Six Nations run-in or the Grand National", "the FA Cup run if their team's still in it", "Royal Ascot outfit planning"],
      avoid: ["hay fever complaints, they've heard enough of their own", "asking if they've done their self-assessment tax return", "complaining the weather still hasn't turned"],
    },
  },
  Canada: {
    Summer: {
      bring: ["Canada Day plans or cottage weekend plans", "the Blue Jays' season", "long weekend plans, there's always one coming up"],
      avoid: ["complaining about the heat, everyone's already over it", "asking if they've started back-to-school shopping yet", "mosquito stories, everyone's got one"],
    },
    Autumn: {
      bring: ["how their hockey team's preseason is looking", "Thanksgiving plans, it's in October up here", "CFL playoff picture"],
      avoid: ["daylight saving, nobody's over the time change yet", "asking about their Halloween costume plans before they've decided", "asking if winter tires are on yet, it's early"],
    },
    Winter: {
      bring: ["the Grey Cup or hockey playoffs shaping up", "holiday travel plans, everyone's got a story", "early Stanley Cup contender talk"],
      avoid: ["the cold, or asking why they haven't left the house", "New Year's resolutions, give it a week", "asking about their heating bill"],
    },
    Spring: {
      bring: ["playoff hockey, it's the best time of year for it", "Victoria Day long weekend plans", "who's making the Stanley Cup final"],
      avoid: ["allergy season complaints, they've heard enough of their own", "asking if they've filed taxes yet", "complaining that it's still cold in April"],
    },
  },
};

const RELATIONSHIPS = {
  Friend: { tag: "FRIEND TAB", caution: null },
  Date: { tag: "FIRST DATE PROTOCOL", caution: "This isn't the night for anything on the avoid list. Not one word." },
  Coworker: { tag: "OFFICE HOURS", caution: "Keep it professional-adjacent — the avoid list applies double tonight." },
  Family: { tag: "FAMILY FUNCTION", caution: "You've heard this rant before. Bring snacks anyway." },
};

// Real, distinct guidance per relationship — not just a warning label.
const CONTEXT_MODS = {
  Friend: {
    drinkNote: "No pressure — grab whatever's easiest.",
    activityNote: "Keep it loose, nobody's checking the time.",
  },
  Date: {
    drinkNote: "Order it before they arrive — small effort, big signal.",
    activityNote: "Pick something that gives you an easy excuse to talk, not perform.",
  },
  Coworker: {
    drinkNote: "One's plenty — you've still got a 9am tomorrow.",
    activityNote: "Keep an eye on the clock; this isn't a big night out.",
  },
  Family: {
    drinkNote: "Get enough for the table — someone's always short a glass.",
    activityNote: "Make sure there's something for everyone, not just the two of you.",
  },
};

const CONTEXT_TOPICS = {
  Friend: {
    bring: "whatever chaotic thing happened in the group chat this week",
    avoid: "nothing, really — it's just a friend",
  },
  Date: {
    bring: "something that shows you were actually listening last time",
    avoid: "your ex, their ex, or exes in general",
  },
  Coworker: {
    bring: "the industry gossip, not the actual deadline",
    avoid: "salaries, performance reviews, or anything HR would flag",
  },
  Family: {
    bring: "something that'll get a laugh out of everyone at once",
    avoid: "politics, money, or reopening old arguments",
  },
};

// Offsets pick between the three variants — chosen so all four relationship
// types land on a genuinely different (drink, activity) pairing for any
// given week, without needing separate content per context.
const CONTEXT_DRINK_OFFSET = { Friend: 0, Date: 1, Coworker: 2, Family: 1 };
const CONTEXT_ACTIVITY_OFFSET = { Friend: 0, Date: 2, Coworker: 1, Family: 0 };

const SIGN_DATE_RANGES = [
  { sign: "Capricorn", start: [12, 22], end: [1, 19] },
  { sign: "Aquarius", start: [1, 20], end: [2, 18] },
  { sign: "Pisces", start: [2, 19], end: [3, 20] },
  { sign: "Aries", start: [3, 21], end: [4, 19] },
  { sign: "Taurus", start: [4, 20], end: [5, 20] },
  { sign: "Gemini", start: [5, 21], end: [6, 20] },
  { sign: "Cancer", start: [6, 21], end: [7, 22] },
  { sign: "Leo", start: [7, 23], end: [8, 22] },
  { sign: "Virgo", start: [8, 23], end: [9, 22] },
  { sign: "Libra", start: [9, 23], end: [10, 22] },
  { sign: "Scorpio", start: [10, 23], end: [11, 21] },
  { sign: "Sagittarius", start: [11, 22], end: [12, 21] },
];

function signFromDate(dateStr) {
  if (!dateStr) return null;
  const [, m, d] = dateStr.split("-").map(Number);
  for (const { sign, start, end } of SIGN_DATE_RANGES) {
    const [sm, sd] = start;
    const [em, ed] = end;
    if (sm > em) {
      if ((m === sm && d >= sd) || (m === em && d <= ed)) return sign;
    } else {
      if ((m === sm && d >= sd) || (m === em && d <= ed) || (m > sm && m < em)) return sign;
    }
  }
  return null;
}

function pairKey(elA, elB) {
  const direct = `${elA}-${elB}`;
  if (ELEMENT_PAIR_READ[direct]) return direct;
  const reverse = `${elB}-${elA}`;
  if (ELEMENT_PAIR_READ[reverse]) return reverse;
  return `${elA}-${elA}`;
}

const DRINK_ICONS = [Wine, Martini, Beer, Coffee];

function PersonInput({ label, mode, setMode, sign, setSign, date, setDate, names }) {
  const resolved = mode === "date" ? signFromDate(date) : sign;
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="font-ticket text-[10px] tracking-[0.2em] text-[#5E7A86]">{label}</label>
        <div className="flex gap-1 text-[9px] font-ticket">
          <button
            onClick={() => setMode("sign")}
            className={`px-2 py-0.5 rounded-sm border ${mode === "sign" ? "border-[#E3A23C] text-[#E3A23C]" : "border-[#3A4A3E] text-[#EDE9DE]/40"}`}
          >
            SIGN
          </button>
          <button
            onClick={() => setMode("date")}
            className={`px-2 py-0.5 rounded-sm border ${mode === "date" ? "border-[#E3A23C] text-[#E3A23C]" : "border-[#3A4A3E] text-[#EDE9DE]/40"}`}
          >
            BIRTHDAY
          </button>
        </div>
      </div>
      {mode === "sign" ? (
        <select
          value={sign}
          onChange={(e) => setSign(e.target.value)}
          className="w-full bg-[#16211C] border border-[#3A4A3E] rounded px-3 py-2 font-body text-sm text-[#EDE9DE] focus:outline-none focus:border-[#E3A23C]"
        >
          {names.map((n) => (
            <option key={n} value={n}>
              {SIGNS[n].symbol} {n}
            </option>
          ))}
        </select>
      ) : (
        <div>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-[#16211C] border border-[#3A4A3E] rounded px-3 py-2 font-body text-sm text-[#EDE9DE] focus:outline-none focus:border-[#E3A23C]"
          />
          <p className="font-ticket text-[10px] text-[#E3A23C] mt-1 h-3">
            {resolved ? `→ ${SIGNS[resolved].symbol} ${resolved}` : ""}
          </p>
        </div>
      )}
    </div>
  );
}

export default function Roundstrology() {
  const names = Object.keys(SIGNS);

  const [modeA, setModeA] = useState("sign");
  const [signSelectA, setSignSelectA] = useState("Leo");
  const [dateA, setDateA] = useState("1996-08-05");

  const [modeB, setModeB] = useState("sign");
  const [signSelectB, setSignSelectB] = useState("Taurus");
  const [dateB, setDateB] = useState("1997-05-10");

  const [relationship, setRelationship] = useState("Friend");
  const [budget, setBudget] = useState("Normal");
  const [country, setCountry] = useState("Australia");
  const [alcoholFree, setAlcoholFree] = useState(false);

  const [ticketNo] = useState(() => Math.floor(1000 + Math.random() * 8999));
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState(null);
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState(null);
  const [shareStatus, setShareStatus] = useState(null);

  const signA = modeA === "date" ? signFromDate(dateA) || "Leo" : signSelectA;
  const signB = modeB === "date" ? signFromDate(dateB) || "Taurus" : signSelectB;

  const today = new Date();
  const hemisphere = COUNTRIES[country];
  const season = seasonForHemisphere(hemisphere, today.getMonth() + 1);
  const weekSeed = getISOWeek(today);

  // YOUR sign now shifts every rotating line — different multipliers per line
  // mean two different "you" signs produce a visibly different full ticket,
  // not just a different one-liner.
  const signAIdx = names.indexOf(signA);
  const idxA = (weekSeed + CONTEXT_DRINK_OFFSET[relationship] + signAIdx) % 3;
  const idxB = (weekSeed + 1 + CONTEXT_ACTIVITY_OFFSET[relationship] + 2 * signAIdx) % 3;
  const idxC = (weekSeed + 2 + signAIdx * 2 + CONTEXT_DRINK_OFFSET[relationship]) % 3;
  const idxDyn = (weekSeed + signAIdx) % 3;

  const a = SIGNS[signA];
  const b = SIGNS[signB];
  const key = pairKey(a.element, b.element);
  const read = localize(ORDERED_PAIR_READ[`${a.element}-${b.element}`], country);
  const modalityRead = MODALITY_READ[`${MODALITIES[signA]}-${MODALITIES[signB]}`];
  const yourDynamic = ELEMENT_DYNAMIC[a.element][idxDyn];
  const activityCell = ELEMENT_ACTIVITY[key][budget][season];
  const activitySpecific = localize(activityCell.specifics[idxB], country);

  const mocktailCell = MOCKTAILS[signB][budget][WARM_SEASONS[season]];
  const drinkName = alcoholFree
    ? localize(mocktailCell[idxA], country)
    : localize(b.drink[budget][season].names[idxA], country);
  const drinkPrice = alcoholFree ? MOCKTAIL_PRICES[budget] : b.drink[budget][season].price;

  // Birthday mode: if "them" is entered by birthdate and it's within a week
  // of today, the whole tab shifts into celebration protocol.
  const birthdayMode = (() => {
    if (modeB !== "date" || !dateB) return false;
    const [, bm, bd] = dateB.split("-").map(Number);
    const now = new Date();
    const thisYear = now.getFullYear();
    for (const yr of [thisYear - 1, thisYear, thisYear + 1]) {
      const bday = new Date(yr, bm - 1, bd);
      const diff = Math.abs(bday - now) / 86400000;
      if (diff <= 7) return true;
    }
    return false;
  })();

  const Icon = DRINK_ICONS[(signB.length + signA.length) % DRINK_ICONS.length];
  const rel = RELATIONSHIPS[relationship];
  const seasonTopic = SEASON_TOPICS[country][season];
  const bringTopic = localize(seasonTopic.bring[idxC], country);
  const avoidTopic = localize(seasonTopic.avoid[(idxC + 1) % 3], country);
  const signGood = localize(b.good, country);
  const signAvoid = localize(b.avoid, country);
  const contextDrinkNote = localize(CONTEXT_MODS[relationship].drinkNote, country);
  const contextActivityNote = localize(CONTEXT_MODS[relationship].activityNote, country);
  const contextBring = localize(CONTEXT_TOPICS[relationship].bring, country);
  const contextAvoid = localize(CONTEXT_TOPICS[relationship].avoid, country);
  const orderStyleText = localize(a.orderStyle[budget][idxA], country);

  const mirror = signA === signB;
  const sameElement = !mirror && a.element === b.element;

  const bonusLine = mirror
    ? `Buying for your zodiac twin. Whatever you'd want, get that — times two.`
    : sameElement
    ? `Same element, different flavor of chaos. You'll understand each other more than you'd like to admit.`
    : null;

  function flipTab() {
    const oldModeA = modeA, oldSignA = signSelectA, oldDateA = dateA;
    setModeA(modeB);
    setSignSelectA(signSelectB);
    setDateA(dateB);
    setModeB(oldModeA);
    setSignSelectB(oldSignA);
    setDateB(oldDateA);
  }

  function findRealSpot() {
    setLocationError(null);
    if (!navigator.geolocation) {
      setLocationError("Your browser won't share location — try searching manually.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const { latitude, longitude } = pos.coords;
        const query = encodeURIComponent(`${activityCell.venue} near ${latitude},${longitude}`);
        window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, "_blank");
      },
      () => {
        setLocating(false);
        setLocationError("Location access denied — you can still search manually on Maps.");
      }
    );
  }

  function bookTable() {
    setBookingError(null);
    if (!navigator.geolocation) {
      setBookingError("Your browser won't share location — try OpenTable directly.");
      return;
    }
    setBooking(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setBooking(false);
        const { latitude, longitude } = pos.coords;
        window.open(buildOpenTableLink(activityCell.venue, latitude, longitude, country), "_blank");
      },
      () => {
        setBooking(false);
        setBookingError("Location access denied — you can still search OpenTable directly.");
      }
    );
  }

  async function handleShare() {
    const text = `${signA} × ${signB} tab (${budget}, ${season} in ${country}):\n\nDrink: ${drinkName}\nPlay: ${activitySpecific}\nTalk: ${signGood}\n\n— Roundstrology`;
    if (navigator.share) {
      try {
        await navigator.share({ text, title: "Roundstrology" });
      } catch {
        // user cancelled share sheet — no error needed
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setShareStatus("Copied!");
      setTimeout(() => setShareStatus(null), 2000);
    } catch {
      setShareStatus("Couldn't copy — try manually");
      setTimeout(() => setShareStatus(null), 2500);
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#16211C] flex flex-col items-center py-10 px-4 font-body text-[#EDE9DE]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&family=Space+Mono:wght@400;700&family=Inter:wght@400;500;600&display=swap');
        .font-display { font-family: 'Oswald', sans-serif; letter-spacing: 0.02em; }
        .font-ticket { font-family: 'Space Mono', monospace; }
        .font-body { font-family: 'Inter', sans-serif; }
        .chalk-shadow { text-shadow: 0 0 18px rgba(237,233,222,0.15); }
        .perf-top {
          background-image: radial-gradient(circle at 10px 0px, #16211C 9px, transparent 10px);
          background-size: 24px 20px;
          background-position: top;
          background-repeat: repeat-x;
          height: 12px;
        }
      `}</style>

      <div className="w-full max-w-md flex flex-col items-center mb-8">
        <p className="font-ticket text-xs tracking-[0.3em] text-[#E3A23C] mb-2">
          ASTROLOGY, BUT USEFUL
        </p>
        <h1 className="font-display chalk-shadow text-6xl font-bold uppercase text-center leading-[0.9]">
          Round<span className="text-[#B24C3B]">stro</span>logy
        </h1>
        <p className="font-body text-sm text-[#EDE9DE]/60 mt-3 text-center max-w-xs">
          The stars said nothing useful, so we added drinks. Same zodiac data as your
          horoscope app — minus the vague affirmations, plus an actual shopping list.
          Recalculated as the stars realign, whether that's convenient for us or not.
        </p>
      </div>

      <div className="w-full max-w-md bg-[#1D2A22] border border-[#3A4A3E] rounded-lg p-5 mb-4">
        <div className="grid grid-cols-2 gap-4 mb-5">
          <PersonInput
            label="YOU"
            mode={modeA}
            setMode={setModeA}
            sign={signSelectA}
            setSign={setSignSelectA}
            date={dateA}
            setDate={setDateA}
            names={names}
          />
          <PersonInput
            label="THEM"
            mode={modeB}
            setMode={setModeB}
            sign={signSelectB}
            setSign={setSignSelectB}
            date={dateB}
            setDate={setDateB}
            names={names}
          />
        </div>

        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#3A4A3E] mb-3">
          <div>
            <label className="font-ticket text-[10px] tracking-[0.15em] text-[#5E7A86] block mb-2">
              CONTEXT
            </label>
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="w-full min-h-[44px] bg-[#16211C] border border-[#3A4A3E] rounded px-2 py-2.5 font-body text-sm text-[#EDE9DE] focus:outline-none focus:border-[#E3A23C]"
            >
              {Object.keys(RELATIONSHIPS).map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-ticket text-[10px] tracking-[0.15em] text-[#5E7A86] block mb-2">
              BUDGET
            </label>
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full min-h-[44px] bg-[#16211C] border border-[#3A4A3E] rounded px-2 py-2.5 font-body text-sm text-[#EDE9DE] focus:outline-none focus:border-[#E3A23C]"
            >
              {BUDGETS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-ticket text-[10px] tracking-[0.15em] text-[#5E7A86] block mb-2">
              COUNTRY
            </label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full min-h-[44px] bg-[#16211C] border border-[#3A4A3E] rounded px-2 py-2.5 font-body text-sm text-[#EDE9DE] focus:outline-none focus:border-[#E3A23C]"
            >
              {Object.keys(COUNTRIES).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2.5 min-h-[40px] px-1 cursor-pointer">
          <input
            type="checkbox"
            checked={alcoholFree}
            onChange={(e) => setAlcoholFree(e.target.checked)}
            className="w-5 h-5 accent-[#E3A23C]"
          />
          <span className="font-ticket text-xs text-[#EDE9DE]/70">Non-alcoholic</span>
        </label>

        <button
          onClick={flipTab}
          className="mt-2 w-full flex items-center justify-center gap-1.5 border border-[#3A4A3E] rounded py-2.5 text-xs font-ticket text-[#EDE9DE]/60 hover:border-[#E3A23C] hover:text-[#E3A23C] transition-colors"
        >
          ⇄ Flip the tab — see what they owe YOU
        </button>
      </div>

      <div className="w-full max-w-md">
        <div className="perf-top" />
        <div className="bg-[#EDE9DE] text-[#16211C] rounded-b-sm shadow-2xl px-6 pt-6 pb-8 relative overflow-hidden">
          <div className={`absolute -right-6 top-8 rotate-[18deg] border-2 font-display font-bold text-xs tracking-widest px-3 py-1 opacity-70 ${birthdayMode ? "border-[#E3A23C] text-[#E3A23C]" : "border-[#B24C3B] text-[#B24C3B]"}`}>
            {birthdayMode ? "IT'S THEIR SEASON" : "APPROVED"}
          </div>

          <p className="font-ticket text-[9px] tracking-[0.35em] text-center text-[#16211C]/40 mb-3">
            ROUNDSTROLOGY · COSMIC BAR TAB
          </p>

          <div className="flex justify-between items-start font-ticket text-[11px] text-[#16211C]/60 mb-4 border-b border-dashed border-[#16211C]/20 pb-3">
            <span>TAB #{ticketNo} · CYCLE {weekSeed}</span>
            <span>{birthdayMode ? "BIRTHDAY PROTOCOL" : rel.tag}</span>
          </div>

          <div className="flex items-center gap-2 mb-1">
            <span className="text-2xl">{a.symbol}</span>
            <span className="font-display font-bold text-lg uppercase">{signA}</span>
            <span className="text-[#16211C]/40 font-ticket text-sm">×</span>
            <span className="text-2xl">{b.symbol}</span>
            <span className="font-display font-bold text-lg uppercase">{signB}</span>
          </div>
          <p className="font-ticket text-[10px] text-[#16211C]/40 mb-2">
            {season} · {country} · {today.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })} · {MODALITIES[signA]} buying for {MODALITIES[signB]}
          </p>

          {birthdayMode && (
            <p className="font-body text-xs text-[#E3A23C] bg-[#16211C] rounded px-3 py-2 mb-3 leading-snug">
              ✶ Their birthday is this week. The stars say you're paying, and the stars don't negotiate. Consider everything below one tier fancier.
            </p>
          )}

          <p className="font-body text-sm italic text-[#16211C]/70 mb-1.5 leading-snug">
            "{read}"
          </p>
          <p className="font-body text-xs text-[#16211C]/55 mb-1.5 leading-snug">
            ✧ {modalityRead}
          </p>
          <p className="font-body text-xs text-[#16211C]/55 mb-2 leading-snug">
            ↳ {yourDynamic}
          </p>
          {bonusLine && (
            <p className="font-body text-xs text-[#B24C3B] mb-2 leading-snug">✦ {bonusLine}</p>
          )}
          {rel.caution && (
            <p className="font-ticket text-[11px] text-[#B24C3B]/80 mb-4">⚠ {rel.caution}</p>
          )}
          {!rel.caution && <div className="mb-4" />}

          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Icon size={15} strokeWidth={2} />
                <p className="font-ticket text-[10px] tracking-[0.2em] text-[#16211C]/50">
                  THE ORDER — for {signB} ({b.vibe})
                </p>
              </div>
              <p className="font-display text-base leading-tight">{drinkName}</p>
              <p className="font-ticket text-xs text-[#B24C3B] mt-0.5">{drinkPrice}</p>
              <a
                href={buildDrinkLink(drinkName, country)}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="mt-2 flex items-center gap-1.5 text-xs font-ticket text-[#5E7A86] hover:text-[#B24C3B] transition-colors w-fit"
              >
                <ShoppingCart size={13} strokeWidth={2} />
                Grab this bottle
              </a>
              <p className="font-body text-xs text-[#16211C]/50 mt-2">
                Your move, {signA}: {orderStyleText}
              </p>
              <p className="font-body text-xs text-[#5E7A86] mt-1 italic">
                {relationship} move: {contextDrinkNote}
              </p>
            </div>

            <div>
              <p className="font-ticket text-[10px] tracking-[0.2em] text-[#16211C]/50 mb-1">
                THE PLAY — {activityCell.type.toUpperCase()}
              </p>
              <p className="font-display text-base leading-tight">{activitySpecific}</p>
              <p className="font-body text-xs text-[#5E7A86] mt-1 italic">
                {relationship} move: {contextActivityNote}
              </p>
              <button
                onClick={findRealSpot}
                disabled={locating}
                className="mt-2.5 flex items-center gap-1.5 text-sm font-ticket text-[#5E7A86] hover:text-[#B24C3B] transition-colors disabled:opacity-50 min-h-[36px] py-1"
              >
                <MapPin size={14} strokeWidth={2} />
                {locating ? "Finding your location…" : `Find a real ${activityCell.venue} near me`}
              </button>
              <p className="font-body text-[10px] text-[#16211C]/40 -mt-1 mb-1">
                Uses your browser location just to search Maps — nothing is saved.
              </p>
              {locationError && (
                <p className="font-body text-xs text-[#B24C3B] mt-1">{locationError}</p>
              )}
              {activityCell.type === "Dinner" && (
                <>
                  <button
                    onClick={bookTable}
                    disabled={booking}
                    className="mt-1 flex items-center gap-1.5 text-sm font-ticket text-[#5E7A86] hover:text-[#B24C3B] transition-colors disabled:opacity-50 min-h-[36px] py-1"
                  >
                    <CalendarCheck size={14} strokeWidth={2} />
                    {booking ? "Finding your location…" : "Book a table"}
                  </button>
                  <p className="font-body text-[10px] text-[#16211C]/40 -mt-1">
                    Same deal — location's only used to load OpenTable nearby.
                  </p>
                  {bookingError && (
                    <p className="font-body text-xs text-[#B24C3B] mt-1">{bookingError}</p>
                  )}
                </>
              )}
            </div>

            <div>
              <p className="font-ticket text-[10px] tracking-[0.2em] text-[#16211C]/50 mb-1">
                THE TALK
              </p>
              <p className="font-body text-sm leading-snug">
                <span className="text-[#16211C]">Bring up:</span> {signGood}, or {bringTopic}
              </p>
              <p className="font-body text-sm leading-snug mt-1">
                <span className="text-[#B24C3B]">Steer clear:</span> {signAvoid}. Also, {avoidTopic}.
              </p>
              <p className="font-body text-xs text-[#5E7A86] mt-2 italic">
                Given it's a {relationship.toLowerCase()}: bring up {contextBring}, not {contextAvoid}.
              </p>
            </div>
          </div>

          <button
            onClick={handleShare}
            className="mt-5 w-full flex items-center justify-center gap-1.5 border border-[#16211C]/20 rounded py-2.5 text-sm font-ticket text-[#16211C]/70 hover:border-[#B24C3B] hover:text-[#B24C3B] transition-colors"
          >
            <Share2 size={14} strokeWidth={2} />
            {shareStatus || "Share this tab"}
          </button>

          <div className="mt-4 pt-3 border-t border-dashed border-[#16211C]/20">
            <p className="font-body text-[9px] text-[#16211C]/40 leading-snug mb-1.5">
              Your birthdate and location stay in your browser — nothing is stored or sent to a server.
            </p>
            <p className="font-body text-[9px] text-[#16211C]/40 leading-snug mb-2">
              Some links on this ticket are affiliate links — if you buy through them, Roundstrology may earn a small commission at no extra cost to you.
            </p>
            <p className="font-body text-[9px] text-[#16211C]/40 leading-snug mb-2">
              Water between rounds. No judgment either way.
            </p>
            <div className="flex justify-between font-ticket text-[10px] text-[#16211C]/40">
              <span>NO REFUNDS ON VIBES</span>
              <span>THANK YOU, COME AGAIN</span>
            </div>
            <div className="mt-3 flex flex-col items-center">
              <div
                className="h-8 w-48"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, #16211C 0 2px, transparent 2px 4px, #16211C 4px 5px, transparent 5px 9px, #16211C 9px 12px, transparent 12px 14px)",
                  opacity: 0.55,
                }}
              />
              <p className="font-ticket text-[9px] tracking-[0.3em] text-[#16211C]/40 mt-1">
                ROUNDSTROLOGY · CYCLE {weekSeed} · {signA.slice(0, 3).toUpperCase()}×{signB.slice(0, 3).toUpperCase()}
              </p>
            </div>
          </div>
        </div>
        <div className="perf-top rotate-180" />
      </div>
    </div>
  );
}
