#!/usr/bin/env bash
# ffmpeg on a machine of GitHub's. Now and then the install hangs (27 December 2026: 7 minutes and more, twice in one morning), so each try has its limit.
for i in 1 2 3; do
  command -v ffmpeg >/dev/null && exit 0
  sudo timeout -k 5 40 apt-get update -qq
  sudo timeout -k 5 80 apt-get install -y -qq ffmpeg >/dev/null && exit 0
  sudo timeout -k 5 20 dpkg --configure -a
done
command -v ffmpeg >/dev/null
