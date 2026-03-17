import json
import os

def get_keys(d, prefix=''):
    keys = set()
    for k, v in d.items():
        new_prefix = f"{prefix}.{k}" if prefix else k
        keys.add(new_prefix)
        if isinstance(v, dict):
            keys.update(get_keys(v, new_prefix))
    return keys

directory = 'messages'
files = sorted([f for f in os.listdir(directory) if f.endswith('.json')])
print(f"Found files: {files}")

all_keys = {}
for file in files:
    with open(os.path.join(directory, file), 'r', encoding='utf-8') as f:
        data = json.load(f)
        all_keys[file] = get_keys(data)

master_keys = set()
for keys in all_keys.values():
    master_keys.update(keys)

for file in files:
    keys = all_keys[file]
    missing = master_keys - keys
    if missing:
        print(f"Missing keys in {file} ({len(missing)}):")
        # Just print the first 10 for now to avoid overwhelming
        for m in sorted(list(missing))[:10]:
            print(f"  - {m}")
        if len(missing) > 10:
            print(f"  ... and {len(missing) - 10} more")
    else:
        print(f"{file} matches all keys.")
