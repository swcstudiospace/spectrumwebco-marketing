---
title: "Baidu's Apollo World simulates 100,000 km of robotaxi driving a day"
seo_title: "Baidu Apollo World: a world model for robotaxis"
summary: "Baidu has unveiled Apollo World, an agent-driven world model that builds virtual cities where cars and pedestrians react to a self-driving car in real time. Baidu says it can generate up to 100,000 km of simulated driving a day and is already used to test and validate Apollo Go's robotaxis worldwide."
date: 2026-11-04T18:25:00+11:00
category: SI
tags: ["Baidu", "Apollo Go", "World models", "Robotaxis", "Autonomous driving", "Physical AI", "China AI"]
sources:
  - title: "China's Baidu launches AI model simulating road environment for robotaxis (Reuters via Mint)"
    url: https://www.livemint.com/technology/chinas-baidu-launches-ai-model-simulating-road-environment-for-robotaxis-11793709678345.html
  - title: "Baidu discloses Apollo World world model for the first time (China Securities Journal)"
    url: https://www.cs.com.cn/ssgs/01/2026/11/04/detail_2026110410049653.html
  - title: "Baidu Apollo releases Apollo World and its '2+3' standard (Gasgoo)"
    url: https://www.gasgoo.com/robot/news/70476819-%E7%99%BE%E5%BA%A6apollo%E5%8F%91%E5%B8%83apollo/
faq:
  - q: "What is Apollo World?"
    a: "Apollo World is Baidu Apollo's agent-driven, full-modal world model for physical AI, unveiled at Baidu AI Day's Apollo session in Shenzhen on November 3. It builds virtual cities where vehicles and pedestrians are AI agents that react to a self-driving car, and streams camera and lidar data so the driving system can train and be tested in a closed loop."
  - q: "How much driving can it simulate?"
    a: "Baidu says up to 100,000 km of simulated driving a day, which Reuters reports is roughly three years of real-world testing by a safety-driver-equipped autonomous vehicle."
  - q: "Is it in use yet?"
    a: "Yes. Baidu says Apollo World is already used for global testing and validation of Apollo Go, its robotaxi service, which it says operates in 28 cities and has passed 350 million km of autonomous driving, more than 240 million km of it fully driverless."
  - q: "What is the '2+3' standard?"
    a: "Baidu's proposed test for a useful world model. The '2' are baseline requirements of causality and interactivity, meaning time runs one way and the world responds to interventions. The '3' are physical accuracy, persistence over long runs, and real-time, low-latency inference."
---
Baidu has unveiled Apollo World, an AI system that simulates road environments for training and testing robotaxis, and says it can generate up to 100,000 km of simulated driving a day[[1]](https://www.livemint.com/technology/chinas-baidu-launches-ai-model-simulating-road-environment-for-robotaxis-11793709678345.html). Reuters reports that is about three years of real-world testing for a safety-driver-equipped autonomous vehicle[[1]](https://www.livemint.com/technology/chinas-baidu-launches-ai-model-simulating-road-environment-for-robotaxis-11793709678345.html). Baidu Apollo showed it at Baidu AI Day's Apollo session in Shenzhen on November 3[[2]](https://www.cs.com.cn/ssgs/01/2026/11/04/detail_2026110410049653.html).

## A city that reacts back

In Apollo World's virtual cities, cars and pedestrians aren't scripted props. Each is an AI agent that makes decisions and reacts to traffic, so if the robotaxi slows, changes lanes or yields, the agents around it respond differently[[2]](https://www.cs.com.cn/ssgs/01/2026/11/04/detail_2026110410049653.html). The model generates camera images and lidar point clouds in real time, the driving system decides to steer, accelerate or brake, and the world updates to produce the next observation, closing the loop end to end[[3]](https://www.gasgoo.com/robot/news/70476819-%E7%99%BE%E5%BA%A6apollo%E5%8F%91%E5%B8%83apollo/). Vehicles can run complete trips in the simulation, from pickup to drop-off[[3]](https://www.gasgoo.com/robot/news/70476819-%E7%99%BE%E5%BA%A6apollo%E5%8F%91%E5%B8%83apollo/).

Wang Liang, chief architect of Baidu's Intelligent Driving Group, put it this way: a world model shouldn't just be "a painter generating cool videos", it should be the examiner that verifies a driverless car is safe[[2]](https://www.cs.com.cn/ssgs/01/2026/11/04/detail_2026110410049653.html).

## Already training Apollo Go

Baidu says Apollo World is already used for global testing and validation of Apollo Go, its robotaxi service[[1]](https://www.livemint.com/technology/chinas-baidu-launches-ai-model-simulating-road-environment-for-robotaxis-11793709678345.html)[[2]](https://www.cs.com.cn/ssgs/01/2026/11/04/detail_2026110410049653.html). The system pulls high-value scenarios from real operations, turns them into repeatable virtual tests, and feeds results back into the driving system before it returns to real roads[[3]](https://www.gasgoo.com/robot/news/70476819-%E7%99%BE%E5%BA%A6apollo%E5%8F%91%E5%B8%83apollo/). Baidu says Apollo Go now runs in 28 cities, has completed more than 23 million rides, and has passed 350 million km of autonomous driving, over 240 million km of it fully driverless[[2]](https://www.cs.com.cn/ssgs/01/2026/11/04/detail_2026110410049653.html).

## Baidu's '2+3' test for world models

Alongside the model, Baidu proposed a "2+3" standard for judging world models[[3]](https://www.gasgoo.com/robot/news/70476819-%E7%99%BE%E5%BA%A6apollo%E5%8F%91%E5%B8%83apollo/):

- **The 2 baseline requirements.** Causality, meaning time only runs forward, and interactivity, meaning the world responds to outside interventions.
- **The 3 advanced measures.** Physical accuracy, persistence so long runs stay stable, and real-time, low-latency inference.

## Why it matters

Reuters notes autonomous-driving companies are embracing world models to cut development costs, and Baidu's Apollo Go competes with WeRide, Pony.ai and Momenta Global[[1]](https://www.livemint.com/technology/chinas-baidu-launches-ai-model-simulating-road-environment-for-robotaxis-11793709678345.html). If simulated miles can stand in for years of road testing, the race shifts toward whoever has the most real operating data to seed those simulations. Baidu also says the same stack can extend to robots and other physical AI[[2]](https://www.cs.com.cn/ssgs/01/2026/11/04/detail_2026110410049653.html).
