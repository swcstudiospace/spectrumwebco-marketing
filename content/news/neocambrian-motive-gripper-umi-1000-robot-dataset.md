---
title: "Neocambrian releases 1,000-hour UMI robot dataset and Motive gripper"
seo_title: "Neocambrian releases 1,000-hour UMI robot dataset"
summary: "Neocambrian AI has released the full Neocambrian-UMI-1000 dataset, 1,002 hours of two-handed manipulation demonstrations recorded with handheld grippers, and introduced Motive, a wireless gripper for recording robot training data without a robot. The data is free for non-commercial use."
date: 2026-12-28T15:05:00+11:00
category: SI
tags: ["Neocambrian AI", "Robotics", "UMI", "Datasets", "LeRobot", "Hugging Face", "Physical AI", "Manipulation"]
sources:
  - title: "neocambrian-ai/Neocambrian-UMI-1000 dataset card (Hugging Face)"
    url: https://huggingface.co/datasets/neocambrian-ai/Neocambrian-UMI-1000
  - title: "Motive (Neocambrian)"
    url: https://neocambrian.ai/hardware/umi-wireless
  - title: "Neocambrian introduces Motive gripper and releases full UMI dataset (Robotics.world)"
    url: https://robotics.world/news/neocambrian-motive-wireless-gripper-umi-dataset
faq:
  - q: "What is in Neocambrian-UMI-1000?"
    a: "It holds 1,002 hours of two-handed manipulation demonstrations recorded with handheld grippers rather than a robot: 27,073 episodes, 256 tasks and about 108 million frames at 30 Hz, totalling 2.27TB in LeRobot dataset v3.0 format."
  - q: "Can I use it commercially?"
    a: "No, not by default. The dataset is licensed CC BY-NC 4.0 for non-commercial use with attribution, and the dataset card asks prospective commercial users to contact Neocambrian AI."
  - q: "What is the Motive gripper?"
    a: "Motive is an untethered pair of handheld grippers for recording demonstrations in the wild. Each has a wrist camera recording 960x720 at 30 fps, a 6-axis IMU at 200 Hz and a magnetic jaw encoder, with pose from visual-inertial SLAM and onboard storage, and no tether or PC required."
---

**Neocambrian AI** has released the rest of its **Neocambrian-UMI-1000** robot training dataset and introduced **Motive**, a wireless handheld gripper for recording demonstrations without a robot in the loop[[1]](https://huggingface.co/datasets/neocambrian-ai/Neocambrian-UMI-1000)[[2]](https://neocambrian.ai/hardware/umi-wireless).

In a 26 December post, the company said it had added 900 hours to the first 100 hours it released earlier, making the full collection free to download, Robotics.world reports[[3]](https://robotics.world/news/neocambrian-motive-wireless-gripper-umi-dataset).

## 1,000 hours of two-handed demos

The dataset contains bimanual manipulation demonstrations recorded with handheld grippers, in the style of Stanford's Universal Manipulation Interface (UMI). It totals **1,002 hours** across **27,073 episodes** and **256 tasks**, with 108,252,248 frames at 30 Hz and a size of **2.27TB**[[1]](https://huggingface.co/datasets/neocambrian-ai/Neocambrian-UMI-1000).

It uses the LeRobot dataset v3.0 format, so it loads directly with Hugging Face's LeRobot library. Each episode includes video from the left and right wrist cameras at 640x480, along with each gripper's position, orientation and jaw width. The first 2,665 episodes are the earlier 100-hour release, which covers every task, and their numbering is unchanged[[1]](https://huggingface.co/datasets/neocambrian-ai/Neocambrian-UMI-1000).

The embodiment is listed as two handheld grippers with no robot, which is what makes this kind of data cheap to collect at scale compared with teleoperating real arms[[1]](https://huggingface.co/datasets/neocambrian-ai/Neocambrian-UMI-1000).

## Non-commercial licence

The data is licensed **CC BY-NC 4.0**, so it is free for research and other non-commercial use with attribution. The dataset card directs anyone wanting commercial use to contact Neocambrian AI[[1]](https://huggingface.co/datasets/neocambrian-ai/Neocambrian-UMI-1000)[[3]](https://robotics.world/news/neocambrian-motive-wireless-gripper-umi-dataset).

## Motive: recording in the wild

Motive is the hardware Neocambrian uses to gather this kind of data. It is a bimanual left and right gripper pair, each with an onboard wrist camera recording **960x720 at 30 fps** in H.265, a 6-axis IMU sampling at **200 Hz** and a magnetic encoder for jaw width[[2]](https://neocambrian.ai/hardware/umi-wireless).

Pose comes from visual-inertial SLAM, with an optional VIVE Tracker 3.0, and the company quotes left-right synchronisation under **120 microseconds**. Episodes are stored onboard and survive power cuts, and the grippers pair over their own network or site Wi-Fi with no tether or PC, controlled by touchscreen and gestures[[2]](https://neocambrian.ai/hardware/umi-wireless).

Robotics.world also reports a 190-degree field of view and an 85mm gripper stroke from the company's materials. Neocambrian has not published pricing for Motive[[3]](https://robotics.world/news/neocambrian-motive-wireless-gripper-umi-dataset).
