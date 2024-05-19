from pathlib import Path
import re

icon_regex = re.compile('<Icon [^>]*?(:?)v="([^>"]+)"[^>]*>')

dynamic_icons = {}
static_icons = set()

if __name__ == '__main__':
    for file in Path(__file__).parent.rglob('*.vue'):
        with open(file, 'r') as f:
            content = f.read()
            for is_dynamic, value in icon_regex.findall(content):
                if is_dynamic:
                    if file not in dynamic_icons:
                        dynamic_icons[file] = set()
                    dynamic_icons[file].add(value)
                else:
                    static_icons.add(value)

    print(dynamic_icons)
    print(static_icons)
