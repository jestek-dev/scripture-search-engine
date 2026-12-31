"""What every reading-list script shares: how a file is read and written, and what a self-test must do.

  open       the built-in open, always UTF-8 and always '\\n' (the text files hold curly quotes; the outputs are
             compared byte for byte, so a machine's own encoding or line ending may not reach them)
  load_yaml  YAML with every key given once. PyYAML keeps the last of two equal keys and says nothing, which
             silently drops rulings (the preparation critic's PC-3: a second `ranges:` key left a held subject
             with 3 of its 12 ranges, and the check passed)
"""
import builtins, tempfile, os
import yaml


def open(path, mode='r', **kw):
    if 'b' not in mode:
        kw.setdefault('encoding', 'utf-8')
        if any(m in mode for m in 'wax'): kw.setdefault('newline', '\n')
    return builtins.open(path, mode, **kw)


class DuplicateKey(SystemExit):
    """stops the run with exit 1 and the message (SystemExit with a string)"""


class UniqueKeys(yaml.SafeLoader):
    def construct_mapping(self, node, deep=False):
        seen = set()
        for k, _ in node.value:
            key = self.construct_object(k, deep=True)
            if key in seen:
                raise DuplicateKey(f'PROBLEM {self.name}: the key "{key}" is given twice in one mapping (line {k.start_mark.line + 1})')
            seen.add(key)
        return super().construct_mapping(node, deep)


def load_yaml(path):
    with open(path) as f:
        return yaml.load(f, Loader=UniqueKeys)


def duplicate_key_problems(loader, path):
    """The planted fault: the file with its first top-level key written a second time must stop `loader`.
    `loader` is the function the calling script itself reads its files with. -> list of problems (empty = refused)"""
    text = open(path).read()
    first = next(l for l in text.splitlines() if l and l[0] not in '#- \t' and ':' in l)
    with tempfile.TemporaryDirectory() as d:
        bad = os.path.join(d, os.path.basename(path))
        with open(bad, 'w') as f: f.write(text.rstrip('\n') + '\n' + first.split(':')[0] + ': []\n')
        try: loader(bad)
        except DuplicateKey: return []
    return [f'self-test: {os.path.basename(path)} with the key "{first.split(":")[0]}" given twice was not refused']


def plant(problems, what, fault, *args):
    """run one planting function; a fault that cannot be planted is a problem, never a crash and never a refusal"""
    try: fault(*args)
    except (StopIteration, KeyError, IndexError, ValueError) as e:
        problems.append(f'self-test: the fault "{what}" could not be planted ({type(e).__name__}: {e}): the row it uses has changed; choose another')
        return False
    return True
