---
title: "Panasonic's T-Rex robot AI feels with its fingertips to screw in bulbs and turn pages"
seo_title: "Panasonic T-Rex: tactile AI for dexterous robot hands"
summary: "Panasonic and researchers from UC Berkeley, NVIDIA and Stanford have built T-Rex, a vision-language-action model that corrects a two-handed robot's grip 20 times a second from fingertip touch. It averaged 65% success on 12 contact-heavy tasks, against 35% for the best previous method."
date: 2026-11-05T15:20:00+11:00
category: SI
tags: ["Panasonic", "Robotics", "VLA", "Tactile sensing", "NVIDIA", "CoRL 2026"]
sources:
  - title: "Panasonic HD Co-Develops a Robot Manipulation AI That Performs Dexterous Bimanual Tasks by Reacting Instantly to Fingertip Touch (Panasonic Newsroom)"
    url: https://news.panasonic.com/global/press/en261105-2
  - title: "T-Rex: Tactile-Reactive Dexterous Manipulation (arXiv)"
    url: https://arxiv.org/abs/2606.17055
  - title: "T-Rex project website"
    url: https://tactile-reactive-dexterous.github.io/
faq:
  - q: "What is T-Rex?"
    a: "Tactile-Reactive Dexterous Manipulation, a robot manipulation AI from Panasonic Holdings and Panasonic R&D Company of America with researchers from UC Berkeley, NVIDIA, Stanford, Sapienza University of Rome and ItalAI. It adds fingertip touch to a vision-language-action model so a two-handed robot can adjust as contact changes."
  - q: "How does it react so quickly?"
    a: "The vision-and-language part plans the overall motion about 5 times a second, while a separate tactile module reads the fingertips about 20 times a second and corrects the action, so the robot doesn't have to rerun slow image processing every time something slips."
  - q: "How well does it work?"
    a: "Across 12 real-world tasks such as turning pages, moving eggs, applying toothpaste, unlocking with a key, pulling out a card and screwing in a light bulb, it averaged 65% success. The best previous method managed 35%, and T-Rex without touch input fell to 42%."
  - q: "Where will it be presented?"
    a: "At the Conference on Robot Learning (CoRL) in Austin, Texas, from 9 to 12 November 2026."
---
Panasonic Holdings and Panasonic R&D Company of America, working with researchers from UC Berkeley, NVIDIA, Stanford University, Sapienza University of Rome and ItalAI, have built T-Rex, a robot AI that handles delicate two-handed tasks by reacting to what its fingertips feel[[1]](https://news.panasonic.com/global/press/en261105-2). The work will be presented at the Conference on Robot Learning in Austin from 9 to 12 November[[1]](https://news.panasonic.com/global/press/en261105-2), and the paper is on arXiv[[2]](https://arxiv.org/abs/2606.17055).

## Why touch matters

People pull out a thin card or turn a key by feeling force, slip and give through their fingers, not just by looking. Vision-language-action (VLA) models, which turn camera images and instructions into robot motion, mostly rely on cameras, and when they do use touch they tend to treat it as a static input[[1]](https://news.panasonic.com/global/press/en261105-2). Panasonic also points to two practical gaps: there is little large-scale training data that includes touch, and vision-language models update too slowly for quick tactile reactions[[1]](https://news.panasonic.com/global/press/en261105-2).

## Two speeds in one model

T-Rex splits the job. The vision-and-language part plans the overall motion at about 5 Hz, while a tactile module reads contact at about 20 Hz and makes fine corrections, so the robot can respond to slipping or pressing too hard without rerunning slow image recognition[[1]](https://news.panasonic.com/global/press/en261105-2).

Training happened in three stages. The model first learned general visual and motion knowledge from 22,889 hours of first-person human video, then learned contact-heavy robot behaviour from more than 7,700 episodes, about 100 hours, of two-handed manipulation covering over 200 everyday objects and 22 basic actions[[1]](https://news.panasonic.com/global/press/en261105-2). Each episode records head and wrist camera video, the robot's states and actions, force and deformation data from tactile sensors on 10 fingertips, and a natural-language instruction. Finally, it was fine-tuned on roughly 100 demonstrations per task[[1]](https://news.panasonic.com/global/press/en261105-2).

## The results

On 12 real-world tasks, including turning pages, transferring eggs, applying toothpaste, unlocking with a key, pulling out a card and screwing in a light bulb, T-Rex averaged a 65% success rate, against 35% for the best previous method[[1]](https://news.panasonic.com/global/press/en261105-2). With touch input removed it dropped to 42%, which the team says confirms that the tactile sensing and fast reactions are doing real work[[1]](https://news.panasonic.com/global/press/en261105-2). Videos of the tasks are on the project site[[3]](https://tactile-reactive-dexterous.github.io/).

## Why it matters

Panasonic wants to use the approach for jobs that need fine force control, such as inserting, removing and screwing components in manufacturing and handling soft or fragile items in logistics, to ease labour shortages on the front line[[1]](https://news.panasonic.com/global/press/en261105-2). A 65% average is still far from factory-ready, but almost doubling the previous best on contact-heavy tasks shows how much robot hands gain from feeling what they grip.
