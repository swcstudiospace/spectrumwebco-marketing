---
title: "Trajectory raises $45M to let domain experts keep training their own AI models"
seo_title: "Trajectory raises $45M Series A for continual-learning AI"
summary: "Trajectory, an 18-person startup founded by Stanford classmates with Google DeepMind and Apple backgrounds, raised a $45 million Series A at a $300 million valuation led by Sequoia, with Nvidia, Bessemer and Bain Capital Ventures. It is opening its continual-learning platform, which post-trains open models on real production feedback, to the public."
date: 2026-11-04T15:40:00+11:00
category: SI
tags: ["Trajectory", "Funding", "Sequoia", "Nvidia", "Post-training", "Continual learning", "Open models"]
image:
  src: /news/trajectory-45m-series-a-continual-learning.jpg
  alt: "Trajectory banner reading Intelligence in motion, with a paper plane flying through pastel clouds"
  credit: "Trajectory, official share image from trajectory.ai, used with attribution"
sources:
  - title: "Trajectory raises $45M to make AI model training accessible to nontechnical experts (TechCrunch)"
    url: https://techcrunch.com/2026/11/02/trajectory-raises-45m-to-make-ai-model-training-accessible-to-nontechnical-experts/
  - title: "Trajectory: the platform for continual learning (Trajectory)"
    url: https://trajectory.ai/
faq:
  - q: "How much did Trajectory raise?"
    a: "A $45 million Series A at a $300 million valuation, led by Sequoia with participation from Nvidia, Bessemer Venture Partners and Bain Capital Ventures. Trajectory's site lists $60 million raised across its seed and Series A."
  - q: "What does Trajectory do?"
    a: "It runs a continual-learning platform. Companies start from an open-source model, connect the platform to their app so it collects traces, corrections and edits, and Trajectory uses that feedback to retrain the model so it gets better at specialised tasks over time."
  - q: "Who uses it?"
    a: "TechCrunch reports Harvey and Rogo use it to post-train open models for legal and financial work, and that customers also include Decagon, Mercor and Nvidia. The platform is now publicly available."
  - q: "How is this different from recursive self-improvement?"
    a: "Co-founder Michael Elabd told TechCrunch that humans stay in the loop: the experts define what good looks like, and Trajectory says every model update runs through the customer's eval suite and approval workflow before it reaches production."
---
Trajectory, a startup that lets companies keep training AI models on their own production feedback, has raised a $45 million Series A at a $300 million valuation. Sequoia led the round, with Nvidia, Bessemer Venture Partners and Bain Capital Ventures participating[[1]](https://techcrunch.com/2026/11/02/trajectory-raises-45m-to-make-ai-model-training-accessible-to-nontechnical-experts/). The company is also opening its post-training platform to the public[[1]](https://techcrunch.com/2026/11/02/trajectory-raises-45m-to-make-ai-model-training-accessible-to-nontechnical-experts/).

## The problem it is going after

Today's models don't learn from their mistakes without more training. Companies adapting them for fields like law and finance usually fine-tune general models, which means hiring research teams or paying forward-deployed engineers[[1]](https://techcrunch.com/2026/11/02/trajectory-raises-45m-to-make-ai-model-training-accessible-to-nontechnical-experts/). Co-founder Ronak Malde compared a foundation model to "a very smart PhD student who's always starting a new job," adding that "what the economy values is someone who worked on the job for 30 years"[[1]](https://techcrunch.com/2026/11/02/trajectory-raises-45m-to-make-ai-model-training-accessible-to-nontechnical-experts/).

## How the platform works

Customers start with an open-source model and connect Trajectory to their application. The platform collects signals such as traces, corrections, edits and re-prompts, and Trajectory says it works with any agent harness and takes two code changes to set up[[2]](https://trajectory.ai/). Domain experts bring examples of good work, run training, compare the result against frontier models and push updates live[[2]](https://trajectory.ai/). Every update runs through the customer's own eval suite and approval workflow before it touches production, and each training run is auditable[[2]](https://trajectory.ai/).

Harvey and Rogo already use the platform to post-train open models so they behave more like experienced lawyers or financial analysts. Other customers include Decagon, Mercor and Nvidia[[1]](https://techcrunch.com/2026/11/02/trajectory-raises-45m-to-make-ai-model-training-accessible-to-nontechnical-experts/). Trajectory's site quotes Nvidia CEO Jensen Huang at GTC pointing to Trajectory and Harvey post-training Nemotron[[2]](https://trajectory.ai/).

## The team and the competition

Trajectory has 18 people and was founded about a year ago by three Stanford classmates. Malde was one of the researchers Google DeepMind acqui-hired from Windsurf, Michael Elabd also worked at DeepMind, and Arjun Karanam worked on generative foundation models at Apple[[1]](https://techcrunch.com/2026/11/02/trajectory-raises-45m-to-make-ai-model-training-accessible-to-nontechnical-experts/). Elabd argues that keeping humans in the training loop makes the approach safer than fully autonomous self-improvement[[1]](https://techcrunch.com/2026/11/02/trajectory-raises-45m-to-make-ai-model-training-accessible-to-nontechnical-experts/).

It is entering a crowded field. TechCrunch names Thinking Machines Lab and its Tinker fine-tuning platform, Applied Compute, valued at $3.25 billion last month, and Prime Intellect as rivals automating post-training[[1]](https://techcrunch.com/2026/11/02/trajectory-raises-45m-to-make-ai-model-training-accessible-to-nontechnical-experts/).

## Why it matters

If specialists can tune open models on their own work without a research team, the edge shifts from whoever has the biggest general model to whoever owns the best feedback from real use. Trajectory is betting that legal, finance and support teams will want to own that loop themselves.
