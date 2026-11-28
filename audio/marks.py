# Find narration lines by their {tag} from voice/<film>/script.json (stored in voice/<film>/words.json), so music and
# sound code never depend on sentence numbers.  Usage:  S, T = marks.load("airpocket");  T["flip"]["s"]
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))


class Tags(dict):
    def __missing__(self, key):
        raise KeyError(f"no line tagged {{{key}}} in voice/<film>/script.json")


def load(film):
    words = json.load(open(os.path.join(HERE, "..", "voice", film, "words.json")))
    S = words["sentences"]
    return S, Tags({s["tag"]: s for s in S if "tag" in s})
