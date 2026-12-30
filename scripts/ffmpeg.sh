#!/usr/bin/env bash
# ffmpeg on a machine of GitHub's. Its own installer hangs now and then (27, 28 and 30 December 2026: five minutes and more), so the one that comes
# with a Python package is taken first, and each try has its limit.
command -v ffmpeg >/dev/null && exit 0
if timeout -k 5 60 python3 -m pip install -q --break-system-packages imageio-ffmpeg; then
  f=$(python3 -c "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())") && sudo ln -sf "$f" /usr/local/bin/ffmpeg && ffmpeg -version >/dev/null 2>&1 && exit 0
  sudo rm -f /usr/local/bin/ffmpeg
fi
for i in 1 2; do
  command -v ffmpeg >/dev/null && exit 0
  sudo timeout -k 5 40 apt-get update -qq
  sudo timeout -k 5 80 apt-get install -y -qq ffmpeg >/dev/null && exit 0
  sudo timeout -k 5 20 dpkg --configure -a
done
command -v ffmpeg >/dev/null
