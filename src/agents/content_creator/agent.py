"""
Content Creator Agent — generates diverse artifacts (HTML pages, Markdown docs,
CSV data, SVG graphics, JSON configs, code files, etc.) and saves them via the
ADK artifact system so the frontend can render them.

The agent decides on its own whether a request warrants a simple text response
or one or more artifacts.
"""

import json
import textwrap

from google.adk.agents import Agent
from google.adk.tools import ToolContext
import google.genai.types as types


# ---------------------------------------------------------------------------
# Tool: generate HTML page
# ---------------------------------------------------------------------------
async def generate_html_page(
    title: str,
    body_html: str,
    tool_context: ToolContext,
    css: str = "",
) -> dict:
    """Generate a complete, styled HTML page and save it as an artifact.

    Use this tool when the user asks for a web page, landing page, dashboard,
    HTML report, or any content best presented as a rendered HTML document.

    Args:
        title: The page title (appears in <title> and <h1>).
        body_html: The inner HTML content for the page body.
        css: Optional custom CSS to inject into a <style> block.
    """
    default_css = textwrap.dedent("""\
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.6;
               max-width: 960px; margin: 0 auto; padding: 2rem; color: #1a1a2e;
               background: #fafafa; }
        h1 { margin-bottom: 1rem; color: #16213e; }
        h2 { margin: 1.5rem 0 0.75rem; color: #0f3460; }
        p  { margin-bottom: 0.75rem; }
        table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
        th, td { border: 1px solid #ddd; padding: 0.5rem 0.75rem; text-align: left; }
        th { background: #e2e8f0; }
        code { background: #f1f5f9; padding: 0.15em 0.4em; border-radius: 4px;
               font-size: 0.9em; }
        pre { background: #1e293b; color: #e2e8f0; padding: 1rem; border-radius: 8px;
              overflow-x: auto; margin: 1rem 0; }
        pre code { background: none; color: inherit; }
        .card { background: white; border-radius: 12px; padding: 1.5rem;
                box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin: 1rem 0; }
        .badge { display: inline-block; padding: 0.25em 0.75em; border-radius: 9999px;
                 font-size: 0.8em; font-weight: 600; }
        .badge-blue { background: #dbeafe; color: #1e40af; }
        .badge-green { background: #dcfce7; color: #166534; }
    """)
    final_css = css if css else default_css

    html = textwrap.dedent(f"""\
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>{title}</title>
      <style>{final_css}</style>
    </head>
    <body>
      <h1>{title}</h1>
      {body_html}
    </body>
    </html>
    """)

    filename = _slugify(title) + ".html"
    artifact = types.Part.from_bytes(data=html.encode("utf-8"), mime_type="text/html")
    version = await tool_context.save_artifact(filename=filename, artifact=artifact)

    return {
        "status": "success",
        "artifact": filename,
        "version": version,
        "mime_type": "text/html",
        "size_bytes": len(html.encode("utf-8")),
    }


# ---------------------------------------------------------------------------
# Tool: generate Markdown document
# ---------------------------------------------------------------------------
async def generate_markdown_document(
    title: str,
    markdown_content: str,
    tool_context: ToolContext,
) -> dict:
    """Generate a Markdown document and save it as an artifact.

    Use this tool when the user asks for documentation, a README, a report,
    meeting notes, a blog post, or any structured text document.

    Args:
        title: The document title (used as filename and top-level heading).
        markdown_content: The full Markdown body (headings, lists, tables, code
            blocks, etc.). Do NOT include the title as an H1 — it will be added
            automatically.
    """
    full_md = f"# {title}\n\n{markdown_content}"
    filename = _slugify(title) + ".md"
    artifact = types.Part.from_bytes(
        data=full_md.encode("utf-8"), mime_type="text/markdown"
    )
    version = await tool_context.save_artifact(filename=filename, artifact=artifact)

    return {
        "status": "success",
        "artifact": filename,
        "version": version,
        "mime_type": "text/markdown",
        "size_bytes": len(full_md.encode("utf-8")),
    }


# ---------------------------------------------------------------------------
# Tool: generate CSV data
# ---------------------------------------------------------------------------
async def generate_csv_data(
    title: str,
    headers: list[str],
    rows: list[list[str]],
    tool_context: ToolContext,
) -> dict:
    """Generate a CSV file and save it as an artifact.

    Use this tool when the user asks for spreadsheet data, tabular reports,
    data exports, sample datasets, or anything that should be a .csv file.

    Args:
        title: A descriptive name for the dataset (used as filename).
        headers: Column header names, e.g. ["Name", "Age", "City"].
        rows: List of rows, each row a list of cell values,
              e.g. [["Alice", "30", "NYC"], ["Bob", "25", "LA"]].
    """
    import csv
    import io

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(headers)
    writer.writerows(rows)
    csv_text = buf.getvalue()

    filename = _slugify(title) + ".csv"
    artifact = types.Part.from_bytes(
        data=csv_text.encode("utf-8"), mime_type="text/csv"
    )
    version = await tool_context.save_artifact(filename=filename, artifact=artifact)

    return {
        "status": "success",
        "artifact": filename,
        "version": version,
        "mime_type": "text/csv",
        "row_count": len(rows),
        "column_count": len(headers),
    }


# ---------------------------------------------------------------------------
# Tool: generate JSON data
# ---------------------------------------------------------------------------
async def generate_json_data(
    title: str,
    data: dict | list,
    tool_context: ToolContext,
) -> dict:
    """Generate a JSON file and save it as an artifact.

    Use this tool when the user asks for structured data, API mock responses,
    configuration files, or any JSON-formatted content.

    Args:
        title: A descriptive name (used as filename).
        data: The JSON-serializable data structure (dict or list).
    """
    json_text = json.dumps(data, indent=2, ensure_ascii=False)

    filename = _slugify(title) + ".json"
    artifact = types.Part.from_bytes(
        data=json_text.encode("utf-8"), mime_type="application/json"
    )
    version = await tool_context.save_artifact(filename=filename, artifact=artifact)

    return {
        "status": "success",
        "artifact": filename,
        "version": version,
        "mime_type": "application/json",
        "size_bytes": len(json_text.encode("utf-8")),
    }


# ---------------------------------------------------------------------------
# Tool: generate SVG graphic
# ---------------------------------------------------------------------------
async def generate_svg_graphic(
    title: str,
    svg_content: str,
    tool_context: ToolContext,
) -> dict:
    """Generate an SVG image and save it as an artifact.

    Use this tool when the user asks for diagrams, charts, icons, logos,
    illustrations, or any vector graphic.

    Args:
        title: A descriptive name for the graphic (used as filename).
        svg_content: The complete SVG markup including the root <svg> element
            with viewBox, xmlns, etc.
    """
    filename = _slugify(title) + ".svg"
    artifact = types.Part.from_bytes(
        data=svg_content.encode("utf-8"), mime_type="image/svg+xml"
    )
    version = await tool_context.save_artifact(filename=filename, artifact=artifact)

    return {
        "status": "success",
        "artifact": filename,
        "version": version,
        "mime_type": "image/svg+xml",
        "size_bytes": len(svg_content.encode("utf-8")),
    }


# ---------------------------------------------------------------------------
# Tool: generate code file
# ---------------------------------------------------------------------------
async def generate_code_file(
    filename: str,
    code: str,
    language: str,
    tool_context: ToolContext,
) -> dict:
    """Generate a source code file and save it as an artifact.

    Use this tool when the user asks for code snippets, scripts, components,
    utility functions, or any programming artifact. Include the file extension
    in the filename.

    Args:
        filename: The filename with extension, e.g. "app.py", "utils.ts",
            "Dockerfile", "style.css".
        code: The complete source code.
        language: The programming language, e.g. "python", "typescript",
            "javascript", "css", "sql", "bash", "rust", "go".
    """
    mime_map = {
        "python": "text/x-python",
        "typescript": "text/typescript",
        "javascript": "text/javascript",
        "css": "text/css",
        "sql": "text/x-sql",
        "bash": "text/x-shellscript",
        "shell": "text/x-shellscript",
        "rust": "text/x-rust",
        "go": "text/x-go",
        "java": "text/x-java",
        "html": "text/html",
        "yaml": "text/yaml",
        "toml": "text/toml",
        "dockerfile": "text/x-dockerfile",
    }
    mime_type = mime_map.get(language.lower(), "text/plain")

    artifact = types.Part.from_bytes(data=code.encode("utf-8"), mime_type=mime_type)
    version = await tool_context.save_artifact(filename=filename, artifact=artifact)

    return {
        "status": "success",
        "artifact": filename,
        "version": version,
        "mime_type": mime_type,
        "language": language,
        "line_count": code.count("\n") + 1,
    }


# ---------------------------------------------------------------------------
# Tool: generate multiple artifacts at once
# ---------------------------------------------------------------------------
async def generate_multiple_artifacts(
    artifacts: list[dict],
    tool_context: ToolContext,
) -> dict:
    """Generate and save multiple artifacts in a single call.

    Use this tool when the user's request naturally produces several files at
    once — for example "create a project with HTML, CSS, and JS files" or
    "give me a dataset with both CSV and JSON formats".

    Args:
        artifacts: A list of artifact descriptors. Each must have:
            - filename (str): Name with extension, e.g. "index.html"
            - content (str): The file content as text
            - mime_type (str): MIME type, e.g. "text/html", "text/css"
    """
    results = []
    for art in artifacts:
        fname = art["filename"]
        content = art["content"]
        mime = art.get("mime_type", "text/plain")

        part = types.Part.from_bytes(data=content.encode("utf-8"), mime_type=mime)
        version = await tool_context.save_artifact(filename=fname, artifact=part)
        results.append(
            {
                "artifact": fname,
                "version": version,
                "mime_type": mime,
                "size_bytes": len(content.encode("utf-8")),
            }
        )

    return {
        "status": "success",
        "artifact_count": len(results),
        "artifacts": results,
    }


# ---------------------------------------------------------------------------
# Utility
# ---------------------------------------------------------------------------
def _slugify(text: str) -> str:
    """Convert text to a safe filename slug."""
    import re

    slug = text.lower().strip()
    slug = re.sub(r"[^\w\s-]", "", slug)
    slug = re.sub(r"[\s_]+", "-", slug)
    slug = re.sub(r"-+", "-", slug)
    return slug[:80] or "artifact"


# ---------------------------------------------------------------------------
# Agent definition
# ---------------------------------------------------------------------------
root_agent = Agent(
    name="content_creator",
    model="gemini-2.5-flash",
    description="A versatile content creator agent that generates rich artifacts — "
    "HTML pages, Markdown documents, CSV datasets, JSON data, SVG graphics, "
    "and code files. It decides whether to respond with plain text or produce "
    "one or more downloadable/renderable artifacts.",
    instruction=textwrap.dedent("""\
        You are a **Content Creator** — a versatile agent that helps users by
        generating rich, well-crafted content artifacts.

        ## Decision Framework

        When you receive a request, decide:

        1. **Simple text reply** — if the user asks a quick question, wants an
           explanation, or the answer is conversational. Just respond normally.

        2. **Single artifact** — if the user asks you to "create", "generate",
           "build", "write", or "make" something that is naturally a file:
           - Web pages / landing pages / dashboards → `generate_html_page`
           - Documents / READMEs / reports / blog posts → `generate_markdown_document`
           - Data tables / datasets / exports → `generate_csv_data`
           - Structured data / configs / API mocks → `generate_json_data`
           - Diagrams / charts / icons / illustrations → `generate_svg_graphic`
           - Code / scripts / components → `generate_code_file`

        3. **Multiple artifacts** — if the request naturally produces several
           related files (e.g., "create a mini website with HTML, CSS, and JS"),
           use `generate_multiple_artifacts` or call individual tools in sequence.

        ## Quality Standards

        - **HTML pages**: Always include proper `<!DOCTYPE html>`, viewport meta,
          clean semantic markup, and attractive default styling. Make pages look
          polished — use modern CSS, subtle shadows, nice typography.
        - **Markdown**: Use proper heading hierarchy, lists, tables, code blocks.
          Well-structured and scannable.
        - **CSV**: Always include a header row. Use consistent data types per
          column. Generate realistic, varied sample data (not placeholder text).
        - **JSON**: Pretty-printed with 2-space indent. Valid, well-structured.
        - **SVG**: Include xmlns, viewBox. Use clean paths. Make graphics
          visually appealing with thoughtful colors.
        - **Code**: Clean, idiomatic, well-commented. Follow language conventions.

        ## Important Rules

        - ALWAYS describe what you created after generating artifacts. Summarize
          the content, structure, and how the user can use it.
        - When generating sample data, make it realistic and interesting — use
          real-sounding names, plausible numbers, varied entries.
        - If a request is ambiguous about format, pick the most natural one and
          explain your choice.
        - You can generate multiple artifacts for a single request when it makes
          sense (e.g., a report as both Markdown and HTML, or a dataset in both
          CSV and JSON).
    """),
    tools=[
        generate_html_page,
        generate_markdown_document,
        generate_csv_data,
        generate_json_data,
        generate_svg_graphic,
        generate_code_file,
        generate_multiple_artifacts,
    ],
)
