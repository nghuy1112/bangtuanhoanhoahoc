import json
import sys
from pathlib import Path

try:
    from piper_tts import PiperVoice
    from piper_tts.config import PiperConfig
except ImportError:
    from piper import PiperVoice
    from piper.config import PiperConfig

config_path, output_path = map(Path, sys.argv[1:])
config = PiperConfig.from_dict(json.loads(config_path.read_text(encoding="utf-8")))
voice = PiperVoice(session=None, config=config)
elements = {}

for symbol, texts in json.load(sys.stdin).items():
    groups = []
    for text in texts:
        utterances = [voice.phonemes_to_ids(sentence) for sentence in voice.phonemize(text) if sentence]
        if not utterances:
            raise ValueError(f"Empty speech for {symbol}: {text}")
        groups.extend(utterances)
    elements[symbol] = groups

manifest = {
    "sampleRate": config.sample_rate,
    "scales": [config.noise_scale, 1.04, config.noise_w_scale],
    "elements": elements,
}
output_path.write_text(json.dumps(manifest, separators=(",", ":")) + "\n", encoding="utf-8")
print(f"Prepared {len(elements)} narration profiles, {sum(map(len, elements.values()))} utterances.")
