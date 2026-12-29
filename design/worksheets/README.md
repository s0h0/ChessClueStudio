# Worksheet sources

The canonical public content is `mini-01.json`; the separate `src/cardSets.json` remains authoritative for the catalogue's ten printed topic identities. This source does not alter Studio cards, Academy exercises or mastery.

```sh
python -m pip install -r design/worksheets/requirements.txt
python design/worksheets/build.py
python design/worksheets/validate.py
python -m unittest discover -s design/worksheets -p 'test_*.py'
```

Poppler's `pdftoppm` is also required for page previews. Generation is deterministic. Review PDFs at actual size, all learner previews, answers, the topic guide and certificate before publication. Update the source revision for meaningful content changes. Generated PDFs, PNGs and `src/worksheets/catalogue.json` must be committed together.

Empty training boards use a worksheet-specific colour adapter; they are not FEN chess positions and do not require kings. The adapter does not support piece-move or mate exercises. Extend capabilities and independent rule checking explicitly before adding those types.

Follow the [concept and authoring guidelines](../../docs/WORKSHEET_GUIDELINES.md) and [coverage/research record](../../docs/worksheets/README.md). Trainer/learner validation and physical photocopier proof remain separate from automated checks.

Revision 2 uses colourful brand panels and three whole-line colouring tasks. The parent/teacher guide is one A4 page. PDF fingerprints include the unchanged logo and icon. The page sandbox has no persistence or mastery/scoring effects.
