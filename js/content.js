/* ============================================================================
   CONTENT.JS — edit this file to update the site.
   Everything you read on the page comes from here. No build step needed:
   change a value, save, commit, push — GitHub Pages updates in ~1 minute.
   ========================================================================== */

window.SITE = {
  profile: {
    name: "Aditya",
    surname: "Puntambekar",
    handle: "aditya.ai",
    tagline: "neural profile",
    status: "Open to GenAI / ML internships & research collaborations",
    roles: [
      "Generative AI Engineer",
      "RAG & LLM Systems Builder",
      "Neuromorphic ML Researcher",
      "Data Science Undergrad @ MIT-WPU",
    ],
    // The italic line in the hero. Words in `verbs` are coloured + animated.
    lineStart: "I build systems that",
    verbs: ["retrieve", "perceive", "route", "protect"],
    intro:
      "Agentic RAG over financial filings, spiking neural networks that read LiDAR at 261 FPS, V2X simulators that clear roads for ambulances, and federated learning that keeps patient data inside the hospital.",
    location: "Pune, India",
    timezone: "Asia/Kolkata",
    email: "aditya23703@gmail.com",
    github: "https://github.com/Adityapuntambekar",
    githubUser: "Adityapuntambekar",
    linkedin: "https://www.linkedin.com/in/aditya-puntambekar-60a779322/",
    resume: "assets/Aditya_Puntambekar_Resume.pdf",
    photo: "assets/aditya.jpg",
  },

  // Hero visual modes. Switching a mode re-tunes the accent colour of the site.
  modes: [
    { id: "rag",        label: "Gen AI",     icon: "spark", caption: "FinRAG · embedding space · self-correcting retrieval" },
    { id: "perception", label: "Perception", icon: "scan",  caption: "AVRLM · LiDAR point cloud · spiking inference" },
    { id: "v2x",        label: "Mobility",   icon: "route", caption: "HELIX · geofenced preemption · V2X messaging" },
    { id: "privacy",    label: "Privacy",    icon: "lock",  caption: "FedRare · 4 hospitals · CKKS-encrypted updates" },
  ],

  marquee: [
    "Python", "PyTorch", "LangGraph", "LangChain", "FAISS", "Gemini", "FastAPI",
    "Streamlit", "Docker", "Flower", "TenSEAL", "scikit-learn", "RAGAS",
    "Langfuse", "Plotly", "Semantic KITTI", "Gradio", "Java", "R",
  ],

  about: {
    paragraphs: [
      "I'm a Data Science undergraduate at MIT World Peace University in Pune and a Generative AI engineer. Most of my work is about one question: <em>how do you make a model's answer something you can trust?</em>",
      "For language models that means retrieval with evidence attached: hybrid search, reranking, and a loop that grades its own context before answering. For perception it means spiking neural networks that process LiDAR and radar in real time. For sensitive data it means learning across hospitals without the records ever leaving them.",
      "I presented a paper at ICCUBEA 2026, my team's HELIX proposal took 3rd place at the IEEE Smart City Ideathon 2026, and I like shipping things end to end: data loaders, evaluation harnesses, dashboards, tests and all.",
    ],
    quote: "A demo answers the question. A system shows you why you should believe the answer.",
    capabilities: [
      { icon: "spark",  title: "Generative AI & RAG",       text: "Agentic, self-correcting RAG with LangGraph, hybrid retrieval, reranking and RAGAS evaluation." },
      { icon: "pulse",  title: "Neuromorphic perception",   text: "Spiking neural networks for LiDAR–radar fusion and event-driven sensing on the edge." },
      { icon: "lock",   title: "Privacy-preserving ML",     text: "Federated learning with Flower and homomorphic encryption (CKKS via TenSEAL)." },
      { icon: "chart",  title: "Data science & analytics",  text: "EDA, classical ML, clustering, forecasting and dashboards that people actually read." },
    ],
    now: [
      ["building", "AVRLM: spiking nets for LiDAR + radar fusion"],
      ["research", "event-driven acoustic sensing on the edge"],
      ["learning", "how to evaluate agentic RAG honestly"],
      ["shipped",  "FinRAG · HELIX · FedRare (open source)"],
    ],
    education: {
      school: "MIT World Peace University",
      place: "Pune",
      degree: "BSc (Hons) Data Science & Big Data Analytics",
      years: "2024 – 2027",
      score: "CGPA 8.67",
    },
  },

  // Vertical timeline. Dates are based on repo activity: correct them freely.
  journey: [
    { when: "2024",     title: "Started at MIT-WPU",            text: "Began a BSc (Hons) in Data Science & Big Data Analytics in Pune." },
    { when: "2025",     title: "First ML systems",              text: "YOLOv8 traffic monitoring, a demand-forecasting app, and a C bootcamp to learn the fundamentals." },
    { when: "Jan 2026", title: "IIT Kharagpur DS Hackathon",    text: "Took part in KDSH 2026 and studied the Baby Dragon Hatchling (BDH) brain-inspired architecture." },
    { when: "2026",     title: "Hackathon season",              text: "Finalist at the AWS Hackathon. Also took part in HackMIT and Smart India Hackathon." },

    { when: "2026",     title: "Paper at ICCUBEA 2026",         text: "Presented HELIX, an emergency-response framework for connected intersections." },
    { when: "Aug 2026", title: "Deep learning sprint",          text: "CNNs on CIFAR-10, RNN sentiment analysis, T5 summarisation, and supervised + unsupervised ML pipelines." },
    { when: "Sep 2026", title: "Shipped three systems",         text: "Open-sourced FinRAG, HELIX and FedRare: RAG, V2X and privacy-preserving ML, all end to end." },
    { when: "Oct 2026", title: "Nasscom AI & ML: Gold",         text: "Cleared the FutureSkills Prime Certificate Program in AI & ML with 95%." },
    { when: "Nov 2026", title: "3rd place · IEEE Smart City Ideathon", text: "Team HELIX placed third at the IEEE Smart City Research & Innovation Ideathon and Workathon 2026 with a V2V emergency-vehicle assistance system." },
    { when: "Now",      title: "Spiking nets & the edge",       text: "Building AVRLM and researching event-driven acoustic sensing with SNNs.", now: true },
  ],

  research: [
    {
      venue: "ICCUBEA 2026",
      status: "Presented",
      title: "Emergency response at connected intersections",
      text: "HELIX brings intelligent transportation systems and real-time biotelemetry into one emergency-response framework: SAE J2735 messaging, geofenced signal preemption and Kalman-filter sensor fusion.",
      link: "https://github.com/Adityapuntambekar/helix-v2x-simulator",
      linkLabel: "Code",
    },
    {
      venue: "In preparation",
      status: "Writing",
      title: "Spiking point models for real-time LiDAR perception",
      text: "An SNN point model for radar–LiDAR fusion that reaches 261 FPS on point-cloud inference, validated on Semantic KITTI driving scenes up to 100 m.",
      link: "https://github.com/Adityapuntambekar/avrlm_dekstop_app",
      linkLabel: "Code",
    },
    {
      venue: "Ongoing",
      status: "Exploring",
      title: "Listening at the edge",
      text: "Event-driven acoustic sensing with spiking neural networks, from chainsaw detection in forests to monitoring industrial machines.",
      link: "",
      linkLabel: "",
    },
  ],

  // Featured case studies. `viz` picks the live visual: pipeline | pointcloud | v2x | federated
  projects: [
    {
      id: "finrag",
      viz: "pipeline",
      mode: "rag",
      category: "Generative AI · RAG",
      title: "FinRAG",
      kicker: "Financial filings, with the evidence attached.",
      text: "A self-correcting agentic RAG system over Apple and Microsoft SEC 10-K filings. It's built around the two places RAG actually fails, wrong passages and over-reaching answers, and proves each fix with numbers.",
      bullets: [
        "Hybrid retrieval: BGE embeddings + FAISS (dense) fused with BM25 (sparse) via RRF",
        "Cross-encoder reranking narrows 40 candidates to the best 6",
        "LangGraph corrective loop grades context, rewrites the query and re-retrieves on low confidence",
        "Prompt-injection guards, semantic caching, Langfuse tracing and a RAGAS evaluation harness",
      ],
      metrics: [["4", "ablation stages"], ["40→6", "rerank funnel"], ["RAGAS", "evaluated"]],
      tags: ["Python", "LangGraph", "Gemini", "FAISS", "BM25", "Streamlit"],
      repo: "https://github.com/Adityapuntambekar/FinRAG",
      status: "Open source",
    },
    {
      id: "avrlm",
      viz: "pointcloud",
      mode: "perception",
      category: "Neuromorphic · Perception",
      title: "AVRLM",
      kicker: "Reading a street in a cloud of points.",
      text: "A spiking neural network point model for radar–LiDAR sensor fusion, aimed at real-time perception under defence-grade reliability requirements, with a desktop app to watch it think.",
      bullets: [
        "SNN point model reaching 261 FPS on point-cloud inference",
        "Validated on Semantic KITTI: 21 sequences, calibration + timestamps, scenes up to 100 m",
        "Synthetic LiDAR / radar generation and a KITTI data-loading pipeline",
        "Real-time GUI for spiking inference and 3D reconstruction; research paper in progress",
      ],
      metrics: [["261", "FPS inference"], ["100 m", "scene range"], ["21", "KITTI sequences"]],
      tags: ["Python", "PyTorch", "SNNs", "Semantic KITTI", "PyQt6"],
      repo: "https://github.com/Adityapuntambekar/avrlm_dekstop_app",
      status: "In active development",
    },
    {
      id: "helix",
      viz: "v2x",
      mode: "v2x",
      category: "V2X · Mobility",
      title: "HELIX",
      kicker: "Clearing a path for emergency vehicles.",
      text: "The messaging layer of a vehicle-to-infrastructure emergency system: an ambulance announces itself, a roadside unit checks the geofence, and the signal turns green before it arrives.",
      bullets: [
        "SAE J2735-style BSM / SRM message construction",
        "Geofenced signal-preemption logic with a mock Roadside Unit (RSU)",
        "5-state Extended Kalman Filter for sensor fusion + synthetic route generator",
        "Streamlit + Plotly live dashboard, backed by 119 passing tests",
      ],
      metrics: [["119", "passing tests"], ["5-state", "EKF fusion"], ["J2735", "message spec"]],
      tags: ["Python", "Streamlit", "Plotly", "SAE J2735", "EKF"],
      repo: "https://github.com/Adityapuntambekar/helix-v2x-simulator",
      status: "Paper · ICCUBEA 2026",
      award: "3rd place · IEEE Smart City Ideathon 2026",
      awardLink: "https://www.linkedin.com/posts/aditya-puntambekar-60a779322_ieee-smartcities-smartmobility-ugcPost-7529782215036076032-tTVj/",
    },
    {
      id: "fedrare",
      viz: "federated",
      mode: "privacy",
      category: "Privacy · Healthcare",
      title: "FedRare",
      kicker: "Training across hospitals while records stay home.",
      text: "Federated learning for rare-disease diagnosis: four simulated hospitals train a shared model on the UCI Cirrhosis dataset, and the server only ever sees encrypted updates.",
      bullets: [
        "Diagnostic MLP trained across 4 Dockerised hospital nodes with Flower",
        "Custom HomomorphicFedAvg aggregates CKKS-encrypted updates via TenSEAL",
        "Benchmarked encrypted vs. plaintext aggregation: comparable accuracy",
        "Quantifies the privacy–performance trade-off end to end",
      ],
      metrics: [["4", "hospital nodes"], ["~89–92%", "accuracy"], ["CKKS", "encrypted agg."]],
      tags: ["Python", "PyTorch", "Flower", "TenSEAL", "Docker"],
      repo: "https://github.com/Adityapuntambekar/fedrare-privacy-preserving-fl",
      status: "Open source",
    },
  ],

  // Smaller builds shown in the "more builds" grid.
  builds: [
    { title: "LifeOS",                  text: "Local-first study planner with interactive companions and a shared Study Garden.", tags: ["TypeScript"], repo: "https://github.com/Adityapuntambekar/lifeos" },
    { title: "Text Summarisation · T5", text: "Abstractive summarisation by fine-tuning a T5 transformer.",                       tags: ["NLP", "Transformers"], repo: "https://github.com/Adityapuntambekar/Text-Summarization-T5" },
    { title: "IMDB Sentiment · RNN",    text: "Recurrent network for movie-review sentiment classification.",                     tags: ["NLP", "RNN"], repo: "https://github.com/Adityapuntambekar/RNN_IMDB_Sentiment_Analysis" },
    { title: "CIFAR-10 · CNN",          text: "Convolutional image classifier trained on CIFAR-10.",                                tags: ["Vision", "CNN"], repo: "https://github.com/Adityapuntambekar/CNN_for_CIFAR10" },
    { title: "SmartCart",               text: "Customer segmentation from shopping behaviour with K-Means clustering.",           tags: ["Unsupervised"], repo: "https://github.com/Adityapuntambekar/SmartCart-Clustering-System" },
    { title: "CreditWise",              text: "Loan-approval prediction with KNN, logistic regression and Naive Bayes.",          tags: ["Classification"], repo: "https://github.com/Adityapuntambekar/CreditWise-Loan-Approval-System" },
  ],

  approach: [
    { title: "Frame the question",   text: "Decide what a good answer looks like before writing code: who uses it, what failure costs, and which number would prove it works.", example: "FinRAG started from 'cited answers a finance analyst could check', not 'a chatbot over PDFs'." },
    { title: "Collect the data",     text: "Real data first, synthetic data to fill the gaps. Loaders, calibration and splits are part of the system, not an afterthought.", example: "AVRLM pairs Semantic KITTI sequences with generated LiDAR/radar to cover edge cases." },
    { title: "Retrieve & model",     text: "Start with the simplest baseline, then add one component at a time so every gain can be attributed.", example: "naive RAG → hybrid → rerank → self-correction, each behind a single flag." },
    { title: "Evaluate honestly",    text: "Measure what matters: faithfulness, latency, privacy cost. Then publish the numbers, including the unflattering ones.", example: "FedRare reports encrypted vs. plaintext accuracy side by side." },
    { title: "Ship it",              text: "Tests, a dashboard and a README someone else can run. If it isn't usable, it isn't done.", example: "HELIX ships with 119 passing tests and a live Streamlit dashboard." },
  ],

  // level: 3 = core, 2 = proficient, 1 = familiar (adjust to taste)
  skills: [
    { group: "GenAI & LLMs", icon: "spark", items: [["LangGraph", 3], ["LangChain", 3], ["Corrective / agentic RAG", 3], ["Gemini API", 3], ["OpenAI API", 2], ["Prompt-injection guards", 2]] },
    { group: "Retrieval & evaluation", icon: "search", items: [["FAISS", 3], ["BM25 / hybrid search", 3], ["BGE embeddings", 2], ["Cross-encoder reranking", 2], ["RAGAS", 2], ["Langfuse", 2]] },
    { group: "Deep learning & perception", icon: "pulse", items: [["PyTorch", 3], ["Spiking neural nets", 3], ["LiDAR · Semantic KITTI", 2], ["Kalman filters", 2], ["TensorFlow", 1], ["YOLOv8", 1]] },
    { group: "Privacy & distributed ML", icon: "lock", items: [["Federated learning", 2], ["Flower", 2], ["TenSEAL · CKKS", 2], ["Docker multi-node sims", 2]] },
    { group: "Data science", icon: "chart", items: [["scikit-learn", 3], ["Pandas · NumPy", 3], ["EDA & feature eng.", 3], ["Plotly", 2], ["R", 2], ["Clustering & forecasting", 2]] },
    { group: "Engineering", icon: "code", items: [["Python", 3], ["Streamlit", 3], ["FastAPI", 2], ["Git · GitHub", 3], ["Gradio", 2], ["Java", 2], ["AWS", 1], ["TypeScript", 1]] },
  ],

  recognition: {
    // Shown as a wide card above the others. Delete this block to remove it.
    featured: {
      badge: "3rd Place",
      rank: "3rd",
      title: "IEEE Smart City Research & Innovation Ideathon and Workathon 2026",
      text: "Team HELIX placed third with an emergency-vehicle assistance system: Vehicle-to-Vehicle (V2V) alerts to drivers in an ambulance's path, AI-driven traffic management, and routing prioritised by medical urgency.",
      meta: "Organised by the IEEE Student Branch, MIT-WPU · for IEEE Smart Cities Day",
      team: "with Eshaan Sonawane, Parag Bhat & Nishtha M.",
      link: "https://www.linkedin.com/posts/aditya-puntambekar-60a779322_ieee-smartcities-smartmobility-ugcPost-7529782215036076032-tTVj/",
      linkLabel: "Read the LinkedIn post",
    },
    stats: [
      { value: 5,    label: "hackathons & ideathons", suffix: "" },
      { value: 1,    label: "paper presented", suffix: "" },
      { value: 8.67, label: "CGPA", suffix: "", decimals: 2 },
      { value: 95,   label: "Nasscom AI/ML score", suffix: "%" },
    ],
    items: [
      { badge: "Finalist",     title: "AWS Hackathon",                          text: "Reached the final round.", highlight: true },
      { badge: "Gold · 95%",   title: "Nasscom FutureSkills Prime: AI & ML",    text: "Certificate Program in AI & ML, Gold category. Oct 2026.", highlight: true },
      { badge: "Participant",  title: "HackMIT",                                text: "MIT's flagship student hackathon." },
      { badge: "Participant",  title: "IIT Kharagpur Data Science Hackathon",   text: "KDSH 2026." },
      { badge: "Participant",  title: "Smart India Hackathon",                  text: "National-level government innovation hackathon." },
      { badge: "Presented",    title: "ICCUBEA 2026",                           text: "Research paper on HELIX." },
    ],
  },

  contact: {
    heading: "Let's build something that",
    headingEm: "thinks.",
    text: "Internships, research collaborations, hackathon teams, or just a good conversation about RAG and spiking nets. My inbox is open.",
  },

  footer: {
    note: "Hand-built with vanilla JS, canvas and a few thousand simulated spikes.",
  },
};
