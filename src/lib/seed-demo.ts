import { supabase } from "@/integrations/supabase/client";

// One-shot client-side seeder. Idempotent: bails out if any rows already exist.
// Whoever opens the page first becomes the owner of the demo publishers, so they
// can demo the publish flow.
export async function seedDemoIfEmpty(currentUserId: string) {
  const [{ count: pubCount }, { count: artCount }, { count: evtCount }] = await Promise.all([
    supabase.from("publishers").select("id", { count: "exact", head: true }),
    supabase.from("news_articles").select("id", { count: "exact", head: true }),
    supabase.from("leisure_events").select("id", { count: "exact", head: true }),
  ]);

  let pubMap: Record<string, string> = {};

  if ((pubCount ?? 0) === 0) {
    const seed = [
      { handle: "cursor", name: "Cursor", type: "newspaper", verified: true,
        bio: "TU/e's independent student newspaper since 1957. News, opinion and culture from the Eindhoven campus." },
      { handle: "gewis", name: "GEWIS", type: "association", verified: true,
        bio: "Study association for Mathematics and Computer Science students at TU/e." },
      { handle: "lab1", name: "LAB-1 Cinema", type: "venue", verified: true,
        bio: "Eindhoven's arthouse cinema. Independent, classic and world cinema in the heart of Strijp-S." },
    ];
    const rows = seed.map((s) => ({ ...s, owner_id: currentUserId }));
    const { data } = await supabase.from("publishers").insert(rows).select("id, handle");
    (data ?? []).forEach((r) => { pubMap[r.handle] = r.id; });
  } else {
    const { data } = await supabase.from("publishers").select("id, handle");
    (data ?? []).forEach((r: any) => { pubMap[r.handle] = r.id; });
  }

  const cursor = pubMap["cursor"];
  const gewis = pubMap["gewis"];
  const lab1 = pubMap["lab1"];

  if ((artCount ?? 0) === 0 && cursor) {
    const day = (n: number) => new Date(Date.now() - n * 864e5).toISOString();
    const articles = [
      { title: "Senate vote on BSA reform delayed by amendments",
        dek: "Student Council pushes back against the executive board's proposal to raise the binding study advice threshold from 45 to 48 ECTS.",
        category: "news",
        hero_image_url: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1600&q=80",
        body: "The university Senate has postponed its vote on the proposed reform of the Binding Study Advice (BSA) after a marathon four-hour session ended without consensus.\n\nThe executive board's plan, which would raise the first-year ECTS threshold from 45 to 48, has drawn unusually sharp criticism from the Student Council. \"This is not just a number,\" said Council chair Maartje van Dijk after the session. \"It changes the deal we make with first-years.\"\n\nFaculty deans remain split. Engineering favours the change; Industrial Design has openly opposed it. A revised proposal is expected before the December meeting.",
        reading_minutes: 4, published_at: day(0) },
      { title: "MetaForum opens 24-hour study floor after exam-period crunch",
        dek: "The third floor will stay open through the night during exam weeks, with quiet zones, group rooms and free coffee.",
        category: "news",
        hero_image_url: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=1600&q=80",
        body: "Following sustained pressure from student associations, MetaForum will operate a 24-hour study floor during exam periods starting this December.\n\nThe third floor — which holds 280 desks, fourteen group rooms and a small kitchen — will be staffed by student supervisors between 23:00 and 07:00. Coffee, tea and one hot meal at 02:00 will be provided free of charge.\n\nLibrary director Pieter Schmidt called it \"an experiment we should have run years ago\". If demand justifies the cost, the policy will become permanent in 2027.",
        reading_minutes: 3, published_at: day(1) },
      { title: "Hack the Future returns: 36 hours, 412 students, one neural net for traffic",
        dek: "GEWIS and Lustrum announced the winners of this year's flagship hackathon at MetaForum on Sunday evening.",
        category: "news",
        hero_image_url: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1600&q=80",
        body: "Team Routelab took home the €5,000 grand prize at Hack the Future this weekend with a real-time neural network that re-routes Eindhoven traffic around incidents using anonymised mobile data.\n\n\"We didn't expect to even finish, honestly,\" said team lead Sam Nguyen. \"We slept in shifts on the floor of Auditorium 4.\"\n\nThe runner-up, Team Brainwave, presented a brain-computer interface for accessibility, and the audience-favourite prize went to a generative-AI tool that explains exam questions in eight languages.",
        reading_minutes: 5, published_at: day(2) },
      { title: "Opinion: We should stop pretending generative AI hasn't already won",
        dek: "Banning ChatGPT in coursework is no longer a credible policy. The faculty needs to rewrite the contract with its students.",
        category: "opinion",
        hero_image_url: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1600&q=80",
        body: "Every assignment I have submitted in the past eighteen months was written with an LLM in the loop. So was every assignment my friends submitted. So was, in all likelihood, the policy document banning the use of LLMs in assignments.\n\nThe pretence that this is not happening — and that pretending hard enough will make it stop — is corrosive. It teaches students that the rules are theatre, that academic integrity is a checkbox, and that the faculty has nothing useful to say about the actual technical reality.\n\nThere is a better contract on offer. Teach us how to use these tools well. Examine us on what we can do without them. Stop fighting a war you have already lost.",
        reading_minutes: 6, published_at: day(3) },
      { title: "Cycling team takes silver at the national university championships",
        dek: "TU/e's road cycling squad finished second behind Wageningen in the team time trial held outside Arnhem on Saturday.",
        category: "sports",
        hero_image_url: "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=1600&q=80",
        body: "Riding into a steady headwind on the closing loop, the four-rider TU/e squad clocked 1:14:32 over the 52-kilometre course — twenty-one seconds behind the Wageningen team that defended its title for the third year running.\n\n\"Silver felt like gold today,\" said captain Lieke de Boer. \"We rode the best race we've ever ridden together.\" The team now turns its attention to the spring classics in March.",
        reading_minutes: 3, published_at: day(4) },
      { title: "New permanent installation by Studio Drift unveiled at Atlas",
        dek: "The kinetic sculpture above the Atlas atrium responds to footfall on the ground floor below, dimming when crowds thin out.",
        category: "culture",
        hero_image_url: "https://images.unsplash.com/photo-1545987796-200677ee1011?w=1600&q=80",
        body: "Eight hundred pendant lights, each independently addressable, now hang in a slowly-rotating cloud above the Atlas atrium. The work — a commission from the executive board — was unveiled on Friday by Studio Drift co-founder Lonneke Gordijn.\n\nThe installation responds in real time to the number of people in the lobby. \"It breathes with the building,\" Gordijn said. \"In the small hours it goes almost dark. At the morning rush it lights up the whole atrium.\"",
        reading_minutes: 4, published_at: day(6) },
      { title: "Faculty of Applied Physics announces new quantum minor",
        dek: "Open to all engineering bachelors from September, the 30-ECTS minor will combine theory with hands-on lab work at QT/e.",
        category: "science",
        hero_image_url: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1600&q=80",
        body: "Starting in September, students from any engineering bachelor at TU/e will be able to take a 30-ECTS minor in quantum technology, the Faculty of Applied Physics announced this week.\n\nThe programme combines a theoretical core (quantum mechanics, information theory, error correction) with a 10-ECTS lab project hosted at QT/e, the joint quantum research centre on the Strijp-S campus. \"We want students to leave the minor having actually run an algorithm on real hardware,\" said programme director Servaas Kokkelmans.",
        reading_minutes: 5, published_at: day(8) },
      { title: "Bookshop De Slegte to close Eindhoven branch after 47 years",
        dek: "The second-hand bookshop on Demer will shut its doors in March, citing rising rents and a steady decline in foot traffic.",
        category: "culture",
        hero_image_url: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1600&q=80",
        body: "Generations of TU/e students hunted for cheap study editions of Stewart's Calculus and Strogatz's Nonlinear Dynamics in the cramped back room of De Slegte on Demer. That hunt ends in March, when the shop's owners say they will close after 47 years on the street.\n\n\"It's the rent and it's the internet,\" said co-owner Wim van Loon. \"There's no third reason.\"",
        reading_minutes: 3, published_at: day(10) },
      { title: "Live blog: Senate session on BSA reform — minute by minute",
        dek: "Coverage from the Auditorium as the executive board defends the proposed threshold raise.",
        category: "news",
        hero_image_url: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=1600&q=80",
        body: "**14:02** — Session opens. Rector Silvia Lenaerts sets out the executive board's case in a fifteen-minute address.\n\n**14:31** — Student Council files three amendments. Procedural argument follows.\n\n**15:10** — First break. Corridor consensus: the vote will not happen today.\n\n**16:45** — Session resumes; deans of Engineering and Industrial Design exchange unusually sharp words.\n\n**17:50** — Vote postponed. Full report tomorrow.",
        reading_minutes: 4, published_at: day(13) },
    ].map((a) => ({ ...a, publisher_id: cursor }));
    await supabase.from("news_articles").insert(articles);
  }

  if ((evtCount ?? 0) === 0 && cursor && gewis && lab1) {
    const at = (days: number, h: number, m = 0) => {
      const d = new Date();
      d.setDate(d.getDate() + days);
      d.setHours(h, m, 0, 0);
      return d.toISOString();
    };
    const events = [
      { publisher_id: gewis, title: "Intro Drinks Q4", description: "Kick off the new quarter with €1 beers, free fries and the entire GEWIS board behind the bar. Bring your study buddies.",
        category: "association", starts_at: at(0, 17), ends_at: at(0, 23), location: "MetaForum, GEWIS room", building_id: "metaforum",
        price_cents: 0, capacity: 200, cover_image_url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&q=80" },
      { publisher_id: lab1, title: "Tarkovsky retrospective: Stalker", description: "70mm restoration of Andrei Tarkovsky's hypnotic 1979 masterpiece. Introduced by film critic Ronald Rovers.",
        category: "cinema", starts_at: at(1, 20, 30), ends_at: at(1, 23, 30), location: "LAB-1, Hall 1", building_id: "lab1",
        price_cents: 950, ticket_url: "https://lab-1.nl", capacity: 220, cover_image_url: "https://images.unsplash.com/photo-1489599843253-c76072d2e1ec?w=1200&q=80" },
      { publisher_id: gewis, title: "Pub Quiz Night", description: "Six rounds, six hundred questions, one trophy. Teams of four. Winning team gets next month's borrel free.",
        category: "association", starts_at: at(2, 20), ends_at: at(2, 23, 30), location: "MetaForum, GEWIS room", building_id: "metaforum",
        price_cents: 300, capacity: 60, cover_image_url: "https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=1200&q=80" },
      { publisher_id: cursor, title: "Spring Festival Luna", description: "Three stages, twelve acts, one night. House on the main floor, indie in the basement, ambient on the roof.",
        category: "party", starts_at: at(3, 21), ends_at: at(4, 4), location: "Luna, all floors", building_id: "luna",
        price_cents: 1500, ticket_url: "https://luna.tue.nl", capacity: 1200, cover_image_url: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200&q=80" },
      { publisher_id: lab1, title: "Lynch night: Mulholland Drive", description: "David Lynch's 2001 puzzle-box, in 35mm. Late screening with a free coffee at the interval.",
        category: "cinema", starts_at: at(4, 22), ends_at: at(5, 1), location: "LAB-1, Hall 2", building_id: "lab1",
        price_cents: 950, ticket_url: "https://lab-1.nl", capacity: 140, cover_image_url: "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1200&q=80" },
      { publisher_id: gewis, title: "Symposium: AI & Society", description: "A full day of talks from researchers, policymakers and practitioners on the social consequences of generative AI. Keynote by Iyad Rahwan.",
        category: "talk", starts_at: at(5, 9, 30), ends_at: at(5, 17), location: "Auditorium, Blauwe Zaal", building_id: "auditorium",
        price_cents: 0, capacity: 600, cover_image_url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80" },
      { publisher_id: cursor, title: "Sports Hall Open Day", description: "Try every sport on offer at Student Sports Centre — climbing, fencing, judo, korfball, badminton, more — in one afternoon.",
        category: "sports", starts_at: at(6, 12), ends_at: at(6, 17), location: "Student Sports Centre", building_id: "ssc",
        price_cents: 0, capacity: 800, cover_image_url: "https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=1200&q=80" },
      { publisher_id: cursor, title: "TEDx Eindhoven", description: "Eight speakers, one stage, ideas worth spreading from the brightest minds in the Brainport region.",
        category: "talk", starts_at: at(7, 13), ends_at: at(7, 18), location: "Natlab", building_id: "natlab",
        price_cents: 1200, ticket_url: "https://tedxeindhoven.nl", capacity: 350, cover_image_url: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1200&q=80" },
      { publisher_id: lab1, title: "Sunday Matinée: Bergman", description: "Wild Strawberries (1957), digitally restored. Coffee and apple cake included with every ticket.",
        category: "cinema", starts_at: at(8, 14), ends_at: at(8, 16, 30), location: "LAB-1, Hall 1", building_id: "lab1",
        price_cents: 850, ticket_url: "https://lab-1.nl", capacity: 220, cover_image_url: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1200&q=80" },
      { publisher_id: gewis, title: "Linux installation party", description: "Bring your laptop, leave with a working dual-boot. Snacks and emotional support provided. All distros welcome (yes, even Arch).",
        category: "association", starts_at: at(9, 18), ends_at: at(9, 22), location: "MetaForum, room 2.158", building_id: "metaforum",
        price_cents: 0, capacity: 40, cover_image_url: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80" },
      { publisher_id: cursor, title: "Open mic at the Hubble", description: "Poetry, stand-up, three-chord bedroom songs. Sign up at the door from 19:30.",
        category: "music", starts_at: at(11, 20), ends_at: at(11, 23), location: "Hubble café, Atlas", building_id: "atlas",
        price_cents: 0, capacity: 80, cover_image_url: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1200&q=80" },
      { publisher_id: lab1, title: "Werner Herzog double bill", description: "Aguirre, the Wrath of God + Fitzcarraldo. Five and a half hours of Klaus Kinski. Bring snacks.",
        category: "cinema", starts_at: at(13, 19), ends_at: at(14, 1), location: "LAB-1, Hall 1", building_id: "lab1",
        price_cents: 1400, ticket_url: "https://lab-1.nl", capacity: 220, cover_image_url: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=1200&q=80" },
    ];
    await supabase.from("leisure_events").insert(events);
  }
}
