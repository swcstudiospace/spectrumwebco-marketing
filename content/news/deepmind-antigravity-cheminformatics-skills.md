---
title: "Google DeepMind gives its Antigravity agent cheminformatics skills, turning days of drug-design work into about an hour"
seo_title: "DeepMind adds cheminformatics skills to Antigravity"
summary: "Google DeepMind has released Cheminformatics Skills for Google Antigravity. Built on the open-source RDKit toolkit with ChEMBL and PubChem connectors, they let an agent mine the literature for compounds, run matched molecular pair analysis, train potency models and propose new macrocycles with synthesis routes. DeepMind is also offering 10,000 scientists its top Antigravity usage tier free for six months."
date: 2026-11-04T11:30:00+11:00
category: SI
tags: ["Google DeepMind", "Antigravity", "Agents", "Drug discovery", "Chemistry", "RDKit", "AI for science"]
image:
  src: /news/deepmind-antigravity-cheminformatics-skills.jpg
  alt: "Google DeepMind graphic reading Workflows: Agentic cheminformatics with Google Antigravity"
  credit: "Google DeepMind, announcement image, used with attribution"
sources:
  - title: "Agentic cheminformatics with Google Antigravity (Google DeepMind)"
    url: https://deepmind.google/blog/agentic-cheminformatics-with-google-antigravity/
  - title: "google-deepmind/science-skills (GitHub)"
    url: https://github.com/google-deepmind/science-skills
faq:
  - q: "What did Google DeepMind release?"
    a: "On November 3, 2026, Google DeepMind released Cheminformatics Skills for Google Antigravity, a set of agent skills for drug-discovery work. They are available today through the Science plugin in the Antigravity app, and for Enterprise users who sign in with a Google Cloud business account."
  - q: "What can the agent actually do with them?"
    a: "In DeepMind's walkthrough, the agent searched the literature for lung cancer drugs and their analogues, extracted and curated thousands of compounds, ran matched molecular pair analysis, trained and validated potency models, and proposed new rigidified macrocycles with synthesis routes and electron-pushing diagrams. Results can be exported to standard chemistry software."
  - q: "How does it avoid the model making up chemistry?"
    a: "DeepMind splits the work. The language model handles orchestration, database navigation and reasoning, while deterministic tools do the molecular calculations. The skills are grounded in RDKit, the long-running open-source cheminformatics toolkit, and connect to curated data from ChEMBL and PubChem."
  - q: "Is the one-hour figure independently verified?"
    a: "No. The comparison of about an hour versus multiple days per design iteration comes from DeepMind's own post. DeepMind also says sparse data and assay noise limit model precision, that its designs are testable hypotheses rather than finished drugs, and that every proposed design must be synthesized and validated experimentally."
  - q: "Can scientists use it without Antigravity?"
    a: "The skills are published in DeepMind's open science-skills repository on GitHub, which also covers genomics, structural biology and literature search. DeepMind recommends using them in Antigravity with the Science plugin, but the bundle can also be installed with npx."
---
Google DeepMind has released a suite of Cheminformatics Skills for Google Antigravity, its agentic development app, pitching it as a "collaborative science workbench" for medicinal chemists. In a worked example, DeepMind says an agent went from a literature search to proposed new drug-like molecules with synthesis routes in about an hour, a single design iteration that it says typically takes multiple days[[1]](https://deepmind.google/blog/agentic-cheminformatics-with-google-antigravity/).

## Language model for reasoning, deterministic tools for chemistry

The design choice that matters most is the division of labour. The language model orchestrates the workflow, navigates databases and reasons about the science, while deterministic chemistry tools handle the molecular calculations. The skills are grounded in RDKit, the open-source cheminformatics toolkit built over two decades by a global community, with connectors to curated data from ChEMBL and PubChem[[1]](https://deepmind.google/blog/agentic-cheminformatics-with-google-antigravity/).

DeepMind explains why that matters: the same molecule can show up as an IUPAC name in a paper, a Markush structure in a patent or a structure-data file in a vendor catalog, and changing a single atom or bond describes a different compound altogether[[1]](https://deepmind.google/blog/agentic-cheminformatics-with-google-antigravity/).

## The demo: rigidifying a lung cancer drug

The walkthrough uses a textbook medicinal chemistry move, rigidification. Crizotinib, a first-generation kinase inhibitor for certain non-small cell lung cancers, has five major rotatable bonds. Lorlatinib, a third-generation successor, is cyclized so that its effective number of rotatable bonds drops to zero, which boosts potency[[1]](https://deepmind.google/blog/agentic-cheminformatics-with-google-antigravity/).

Asked to search the literature for these drugs and their analogues, the agent retrieved thousands of compounds within minutes, filtered out irrelevant molecules such as buffers and solvents, and documented its sources in a report. It flagged that the macrocycles were largely predicted to be brain-penetrant, which matters because this cancer often spreads to the brain. An interactive viewer let scientists plot potency against rotatable bonds and inspect individual molecules[[1]](https://deepmind.google/blog/agentic-cheminformatics-with-google-antigravity/).

The agent then ran matched molecular pair analysis, which it had also suggested on its own, confirming that cyclization generally reduces rotatable bonds and increases potency. It trained and benchmarked a range of potency models, using chronological or scaffold splits to better test how well they generalize. Finally, it designed new macrocycles, proposed reactions and synthesis routes with electron-pushing diagrams, and scored each design with the models it had just trained. Designs can be passed on to AlphaFold or molecular dynamics, and results exported to standard chemistry software[[1]](https://deepmind.google/blog/agentic-cheminformatics-with-google-antigravity/).

## Availability and the free tier

The skills are available now through the Science plugin in the Antigravity app, and Enterprise users can sign in with Google Cloud credentials. DeepMind is offering 10,000 scientists the highest Antigravity usage tier free for six months, subject to eligibility, capacity and selection[[1]](https://deepmind.google/blog/agentic-cheminformatics-with-google-antigravity/). The skills live in DeepMind's open science-skills repository, which also covers genomics, structural biology and literature search, draws on AlphaGenome, the AlphaFold database, UniProt and more than 30 other databases and tools, and can be installed outside Antigravity with npx[[2]](https://github.com/google-deepmind/science-skills).

## Why it matters

Science is becoming a key battleground for agent platforms, and DeepMind's bet is that grounding an agent in trusted, deterministic tools beats asking a model to do chemistry in its head. The caveats are DeepMind's own: sparse data, assay noise between labs and narrow dynamic ranges limit even the best models, and the designs are hypotheses, not drugs. Nothing in the post was synthesized or tested in a lab, and the one-hour figure is DeepMind's estimate rather than an independent benchmark[[1]](https://deepmind.google/blog/agentic-cheminformatics-with-google-antigravity/).
