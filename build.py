"""Rebuild the shared app from the numbered source sections."""
from pathlib import Path
base=Path(__file__).resolve().parent
parts=sorted((base/'src').glob('*.js.part'))
assert len(parts)==26
(base/'core/app.js').write_text(''.join(p.read_text(encoding='utf8') for p in parts),encoding='utf8')
