"""Resolve Wordhoard's card template against the compiled ODD at build time."""
import re

TAGS = {
    "heading": {"h1", "h2", "h3", "h4", "h5", "h6"},
    "block": {"article", "section", "div", "p"},
    "inline": {"span", "cite", "strong", "em", "time"},
    "note": {"p", "aside", "div"},
    "cit": {"blockquote"},
    "link": {"button"},
}


def compile_cards(source, models):
    """Replace paired <odd-…> tags. Only form/@type predicates are supported."""
    def replace(match):
        closing, name, form_type = match.groups()
        predicate = f"@type='{form_type}'" if form_type else ""
        rules = [m for m in models.get(name, []) if m["predicate"] == predicate]
        if len(rules) != 1:
            raise ValueError(f"Expected one ODD model for {name} {predicate}")
        rule = rules[0]
        tag, dot, cls = rule["rendition"].partition(".")
        if tag not in TAGS.get(rule["behaviour"], ()) or (
            dot and not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_-]*", cls)
        ):
            raise ValueError(f"Unsupported ODD rendition for {name}: {rule}")
        attr = f' class="{cls}"' if cls and not closing else ""
        return f"<{closing}{tag}{attr}"

    return re.sub(r"<(/?)odd-([a-zA-Z]+)(?:-([a-z]+))?(?=[ >])", replace, source)
