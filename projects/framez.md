---
layout: page
title: Framez
permalink: /projects/framez/
---

Framez is a small Python experiment from 2020 that turns a movie into one long image. Instead of choosing a representative still, it samples the whole film and keeps the frames in chronological order. The result is a visual timeline: color changes, cuts, and the overall rhythm of the movie become visible at a glance.

## How it works

The script reads a local video with FFprobe and OpenCV, takes a frame every five seconds, and reduces each sample to a two-pixel-wide vertical strip. Pillow joins those strips from left to right and writes the finished composition as a JPEG beside the source video.

The repository includes outputs made from *2001: A Space Odyssey*, *Blow-Up*, *Boyhood*, *Eyes Wide Shut*, and several other films. It is an early GNU/Linux and Python 3 experiment, with its original dependencies and command-line workflow preserved.

[View the source and sample images on GitHub](https://github.com/adelbordbari/framez).
