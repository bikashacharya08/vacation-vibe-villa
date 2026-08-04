export type GuideSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type Guide = {
  slug: string;
  title: string;
  description: string;
  category: string;
  datePublished: string;
  dateModified: string;
  sections: GuideSection[];
  ctaNote: string;
};

export const guides: Guide[] = [
  {
    slug: "top-activities-chitwan-sauraha",
    title: "Top Activities in Chitwan and Sauraha",
    description:
      "Jeep safari, canoe rides, jungle walks, Tharu culture, and bird watching — the best things to do near Chitwan National Park.",
    category: "Activities",
    datePublished: "2026-03-01",
    dateModified: "2026-08-04",
    ctaNote:
      "Stay at Vacation Vibe Villa in Sauraha — 5 minutes from the park — and we can help arrange ethical safaris and transfers.",
    sections: [
      {
        heading: "Why Sauraha is the gateway to Chitwan",
        paragraphs: [
          "Sauraha is the main tourist hub on the edge of Chitwan National Park, a UNESCO World Heritage Site. From here you can join jeep safaris, canoe trips, jungle walks, and cultural evenings with local guides.",
          "Vacation Vibe Villa sits on Bacchauli Road in Sauraha, about five minutes from the park entrance area, so you spend less time commuting and more time in nature.",
        ],
      },
      {
        heading: "1. Jeep safari in Chitwan National Park",
        paragraphs: [
          "A jeep safari is the most popular way to explore deeper sectors of the park. Half-day and full-day options are available. Early morning and late afternoon drives often offer the best wildlife activity.",
        ],
        bullets: [
          "One-horned rhinoceros (common highlight)",
          "Spotted deer, sambar, and wild boar",
          "Chance of Bengal tiger, sloth bear, and wild elephant",
          "Birds along riverine forest and grassland edges",
        ],
      },
      {
        heading: "2. Canoeing on the Rapti River",
        paragraphs: [
          "A dugout canoe ride on the Rapti is quieter than a jeep and excellent for crocodiles and waterbirds. Mugger and gharial crocodiles often bask on sandbanks while kingfishers and herons hunt along the edges.",
        ],
      },
      {
        heading: "3. Guided jungle walk",
        paragraphs: [
          "Walking with an experienced local guide is one of the best ways to notice tracks, plants, and smaller wildlife. It is more intimate than a vehicle safari and should always be done with licensed guides who know park rules and safety.",
        ],
      },
      {
        heading: "4. Tharu cultural experience",
        paragraphs: [
          "The indigenous Tharu community has deep roots in the Chitwan plains. Village visits and evening stick-dance performances give visitors a respectful window into local life beyond the park gates.",
        ],
      },
      {
        heading: "5. Bird watching",
        paragraphs: [
          "Chitwan is one of Nepal’s top birding destinations, with hundreds of species recorded in and around the park. Wetlands, riverbanks, and forest edges near Sauraha are productive year-round.",
          "Browse our free Bird Book of Chitwan for English, scientific, and Nepali names of many local species.",
        ],
      },
      {
        heading: "Suggested 2–3 day pace",
        paragraphs: [
          "Day 1: Arrive, settle in, sunset by the Rapti. Day 2: Jeep safari plus optional evening canoe. Day 3: Easy morning and onward travel — tourist coaches often stop near local homes in Sauraha.",
        ],
      },
    ],
  },
  {
    slug: "wildlife-safari-chitwan",
    title: "Wildlife Safari in Chitwan: Animals You Can See",
    description:
      "Rhinos, tigers, elephants, gharials, deer, and 500+ bird species — what to expect on a Chitwan National Park safari from Sauraha.",
    category: "Wildlife",
    datePublished: "2026-03-01",
    dateModified: "2026-08-04",
    ctaNote:
      "Book a Sauraha stay at Vacation Vibe Villa and plan safaris with local guides who put animal welfare first.",
    sections: [
      {
        heading: "Chitwan’s big wildlife story",
        paragraphs: [
          "Chitwan National Park protects terai grasslands, sal forest, and river systems that support some of South Asia’s most iconic animals. Sightings are never guaranteed, but rhinos and deer are regularly seen on jeep routes from the Sauraha side.",
        ],
      },
      {
        heading: "Greater one-horned rhinoceros",
        paragraphs: [
          "The greater one-horned rhino is Chitwan’s signature mammal. Look for them in tall grass near water, wallows, and open meadows, especially in cooler morning and evening hours.",
        ],
      },
      {
        heading: "Bengal tiger",
        paragraphs: [
          "Tigers live in the park but are elusive. Tracks, scrapes, and alarm calls from deer or monkeys are more common than a clear sighting. Full-day safaris and quieter sectors improve odds, still without promises.",
        ],
      },
      {
        heading: "Elephants, bears, and deer",
        paragraphs: [
          "Wild Asian elephants move through forest corridors. Sloth bears are occasionally seen. Spotted deer (chital), sambar, hog deer, and wild boar form much of the prey base and are frequent safari companions.",
        ],
      },
      {
        heading: "Crocodiles and river life",
        paragraphs: [
          "The Rapti and Narayani systems host mugger crocodiles and the critically endangered gharial. Canoe rides are often the best way to watch them without rushing.",
        ],
      },
      {
        heading: "Birds — Chitwan’s quiet superpower",
        paragraphs: [
          "With hundreds of species, Chitwan rewards anyone with binoculars: hornbills, eagles, storks, kingfishers, bee-eaters, and winter visitors from the north. Pair a safari with early riverside walks for the richest bird list.",
        ],
      },
      {
        heading: "Ethical safari tips",
        paragraphs: [
          "Choose operators who follow park rules, keep distance from animals, and avoid harassment for photos. Prefer jeep and canoe experiences over activities that stress wildlife. Ask your host at Vacation Vibe Villa for trusted local partners.",
        ],
      },
    ],
  },
  {
    slug: "best-time-to-visit-chitwan",
    title: "Best Time to Visit Chitwan and Sauraha",
    description:
      "Season-by-season guide to weather, wildlife viewing, crowds, and what to pack for a trip to Chitwan National Park from Sauraha.",
    category: "Planning",
    datePublished: "2026-03-01",
    dateModified: "2026-08-04",
    ctaNote:
      "Whenever you visit, Vacation Vibe Villa offers a calm private base in Sauraha with kitchen, WiFi, and easy park access.",
    sections: [
      {
        heading: "Quick answer",
        paragraphs: [
          "The most popular window is October to March: clearer skies, cooler evenings, and generally comfortable safari weather. April–May are hotter but can still deliver wildlife sightings. June–September bring monsoon rains, lush scenery, and fewer crowds — with more weather-related disruptions.",
        ],
      },
      {
        heading: "Autumn and winter (October–February)",
        paragraphs: [
          "Peak season for most travelers. Mornings can be misty and cool; middays are pleasant. Grass is often shorter later in the dry season, which can help open visibility on some routes. Book stays and safaris earlier around major holidays.",
        ],
        bullets: [
          "Best overall comfort for first-time visitors",
          "Good mix of jeep, canoe, and walking options",
          "Cooler nights — bring a light layer",
        ],
      },
      {
        heading: "Spring (March–May)",
        paragraphs: [
          "Temperatures rise, especially in April and May. Wildlife still concentrates near water. Bird activity can be excellent before the heaviest heat. Plan early starts, sun protection, and plenty of water.",
        ],
      },
      {
        heading: "Monsoon (June–September)",
        paragraphs: [
          "The landscape turns deep green. Some forest tracks may be limited after heavy rain, and humidity is high. You may get lower rates and a quieter Sauraha. Build flexible plans and confirm safari availability day-of if storms roll through.",
        ],
      },
      {
        heading: "How many nights to stay",
        paragraphs: [
          "Two nights (three days) suits most first visits: arrival and sunset, a full safari day, then morning departure. Birders and photographers often stay longer to cover different habitats and light.",
        ],
      },
      {
        heading: "Getting to Sauraha",
        paragraphs: [
          "Many guests arrive via Bharatpur (airport or road) and continue by local transfer to Sauraha. Tourist buses from Kathmandu and Pokhara are common. Vacation Vibe Villa can help with airport pickup options when arranged in advance.",
        ],
      },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}

export function getAllGuideSlugs(): string[] {
  return guides.map((g) => g.slug);
}
