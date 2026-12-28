#!/bin/bash
# Speaks a list of words, one to a line: make-voice.sh words.txt clips.js
# Needs pico2wave (libttspico-utils) and ffmpeg. The voice is SVOX Pico, Spanish of Spain, free to use (Apache licence).
set -e
dir=$(mktemp -d); export dir
one() { n=$1; shift; pico2wave -l es-ES -w "$dir/$n.wav" "$*"; ffmpeg -v error -y -i "$dir/$n.wav" -af "silenceremove=1:0:-45dB,areverse,silenceremove=1:0:-45dB,areverse,dynaudnorm=p=0.9" -ar 16000 -ac 1 -b:a 24k -write_xing 0 -id3v2_version 0 "$dir/$n.mp3"; rm "$dir/$n.wav"; }
export -f one
nl -ba -w1 -s$'\t' "$1" | xargs -P 4 -d '\n' -I{} bash -c 'IFS=$'"'\t'"' read -r n w <<< "$1"; one "$n" "$w"' _ {}
{ echo '// Made by make-voice.sh: words spoken by SVOX Pico, mp3 as base64.'; echo 'export const CLIPS = {'; n=0; while IFS= read -r w; do n=$((n+1)); printf "  '%s': '%s',\n" "$w" "$(base64 -w0 "$dir/$n.mp3")"; done < "$1"; echo '};'; } > "$2"
rm -r "$dir"
