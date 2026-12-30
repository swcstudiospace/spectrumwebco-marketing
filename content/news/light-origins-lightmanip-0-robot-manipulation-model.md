---
title: "Light Origins unveils LightManip-0, a model that plans in language before moving a robot arm"
seo_title: "Light Origins unveils LightManip-0 robot model"
summary: "Light Origins has announced LightManip-0, a robotic manipulation foundation model that writes a plan in natural language before low-level control, and has opened a public API beta."
date: 2026-12-25T11:00:00+11:00
category: Tech
tags: ["Robotics", "Light Origins", "Foundation Models", "Manipulation", "Physical AI"]
sources:
  - title: "Light Origins Unveils LightManip-0 (Light Origins, PR Newswire)"
    url: https://www.prnewswire.com/news-releases/light-origins-unveils-lightmanip-0-a-general-purpose-foundation-model-for-zero-shot-manipulation-across-robots-environments-and-tasks-302974753.html
faq:
  - q: "What is LightManip-0?"
    a: "A general-purpose foundation model for robotic manipulation that takes natural language instructions and live camera feeds, plans, then controls the robot."
  - q: "Can developers try it?"
    a: "The company says a public API beta is open, with applications through its project page. New hardware still needs interface setup, controller integration and calibration."
  - q: "Are there independent results?"
    a: "The announcement reports the company's own evaluations and does not cite independent testing."
---

**Light Origins** has unveiled **LightManip-0**, a foundation model for robotic manipulation, and opened a public beta of its API. The model takes natural language instructions and live camera feeds, then plans and carries out multi-step tasks such as two-arm coordination, rearranging objects and using tools[[1]](https://www.prnewswire.com/news-releases/light-origins-unveils-lightmanip-0-a-general-purpose-foundation-model-for-zero-shot-manipulation-across-robots-environments-and-tasks-302974753.html).

## Plan first, then move

The company calls its approach the "Hourglass of Intelligence". The model first chooses a manipulation strategy in natural language, which narrows the range of actions the low-level controller has to consider. Instructions, images, plans and action tokens sit in one sequence, so a single plan can guide several control steps, with replanning when the subgoal or a physical constraint changes[[1]](https://www.prnewswire.com/news-releases/light-origins-unveils-lightmanip-0-a-general-purpose-foundation-model-for-zero-shot-manipulation-across-robots-environments-and-tasks-302974753.html).

## What the company claims

Light Origins says that in evaluations on unseen robot platforms, environments and task combinations, the same model carried over without extra fine-tuning. These are the company's own evaluations[[1]](https://www.prnewswire.com/news-releases/light-origins-unveils-lightmanip-0-a-general-purpose-foundation-model-for-zero-shot-manipulation-across-robots-environments-and-tasks-302974753.html).

## Trying it

Developers and robot makers can apply for the beta and stream instructions and camera frames through the API. The company notes that new hardware still needs interface configuration, controller integration and calibration. It also plans live demonstrations at CES 2027[[1]](https://www.prnewswire.com/news-releases/light-origins-unveils-lightmanip-0-a-general-purpose-foundation-model-for-zero-shot-manipulation-across-robots-environments-and-tasks-302974753.html).
