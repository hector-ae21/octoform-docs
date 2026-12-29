"""MkDocs hook: one block that shows a diagram or its PlantUML source.

A ``site-diagram`` block followed by a paragraph that only links to its ``.puml``
file becomes a pair of radio buttons over the drawing and the code. The Markdown
stays as it is, so it keeps working where the hook does not run.
"""

import re
from pathlib import Path

from mkdocs.exceptions import PluginError
from pygments.lexers import get_lexer_by_name
from pygments.util import ClassNotFound

_DIAGRAM = re.compile(
    r'^(?P<drawing><div class="site-diagram[ "][^\n]*\n(?:(?!</div>)[^\n]*\n)*?</div>)[ \t]*\n'
    r"(?:[ \t]*\n)*"
    r"(?P<link>\[[^\]\n]*\]\((?P<target>[^)\s:]+\.puml)\))[ \t]*$",
    re.MULTILINE,
)

_LABELS = {
    "en": ("Diagram view", "Diagram", "UML code"),
    "es": ("Vista del diagrama", "Diagrama", "Código UML"),
}


def _language() -> str:
    try:
        get_lexer_by_name("plantuml")
    except ClassNotFound:
        return "text"
    return "plantuml"


def _option(name: str, value: str, label: str, state: str = "") -> str:
    return f'<label><input type="radio" name="{name}" value="{value}"{state}><span>{label}</span></label>'


def on_page_markdown(markdown: str, *, page, config, files) -> str:
    """Wraps every diagram that links to its source; a missing source fails the build."""
    group, drawing, code = _LABELS.get(config.theme["language"], _LABELS["en"])
    language = _language()
    count = 0

    def switch(match: re.Match) -> str:
        nonlocal count
        count += 1
        path = Path(page.file.abs_src_path).parent / match["target"]
        if not path.is_file():
            raise PluginError(f"{page.file.src_uri}: diagram source not found: {match['target']}")
        source = path.read_text(encoding="utf-8-sig").rstrip()
        longest = max((len(ticks) for ticks in re.findall(r"^ {0,3}(`{3,})", source, re.MULTILINE)), default=2)
        fence = "`" * (longest + 1)
        name = f"site-switch-{count}"
        return "\n".join(
            [
                '<div class="site-switch" markdown>',
                f'<div class="site-switch__bar" role="radiogroup" aria-label="{group}">',
                _option(name, "drawing", drawing, " checked"),
                _option(name, "source", code),
                "</div>",
                '<div class="site-switch__views" markdown>',
                "",
                match["drawing"],
                "",
                '<div class="site-switch__source" data-search-exclude markdown>',
                f'<div class="site-switch__scroll" role="group" aria-label="{code}" tabindex="0" markdown>',
                "",
                f"{fence}{language}",
                source,
                fence,
                "",
                "</div>",
                "",
                match["link"],
                "",
                "</div>",
                "</div>",
                "</div>",
            ]
        )

    return _DIAGRAM.sub(switch, markdown)
