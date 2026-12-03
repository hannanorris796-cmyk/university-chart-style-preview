"""Source-value and browser smoke checks for the 22-chart report."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import openpyxl
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BOOK = ROOT / "数控技术专业（群）产业适配报告_22张图表数据整理_丰富展示版.xlsx"
SOURCE = json.loads((ROOT / "charts-data.js").read_text(encoding="utf-8").removeprefix("window.CHART_DATA = ").rstrip(";\n"))

assert len(SOURCE) == 22
book = openpyxl.load_workbook(BOOK, read_only=True, data_only=True)
for chart, sheet in zip(SOURCE, book.worksheets[1:]):
    assert int(re.search(r"\d+", sheet.title).group()) == chart["id"]
    numbered = [[v for v in row if isinstance(v, (int, float))] for i, row in enumerate(sheet.values, 1) if i >= 11]
    if chart["id"] <= 8:
        expected = [n for row in numbered for n in row[:3]]
    elif chart["id"] == 14:
        expected = numbered[0][:3]
    elif chart["id"] == 10:
        expected = [row[0] for row in numbered if row]
    else:
        expected = [round(row[0] * 100, 6) for row in numbered if row]
    actual = [r["value"] for r in chart["rows"]]
    assert len(expected) == len(actual), (chart["id"], len(expected), len(actual))
    assert all(abs(a - b) < 0.001 for a, b in zip(expected, actual)), (chart["id"], expected, actual)
print("SOURCE: 22 charts and all numeric values match workbook")

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/", wait_until="networkidle")
    assert page.locator(".comparison").count() == 22
    assert page.evaluate("window.__REPORT_QA.charts.size") == 22
    assert page.locator(".chart svg").count() == 22
    assert page.evaluate("[1,2].every(id => window.__REPORT_QA.templates.modes[id] === 'sectorCards')")
    assert page.evaluate("[3,4].every(id => window.__REPORT_QA.templates.modes[id] === 'pairedNodes')")
    assert page.evaluate("[6,8].every(id => window.__REPORT_QA.templates.modes[id] === 'nodeTrends')")
    assert page.evaluate("window.__REPORT_QA.templates.modes[11] === 'focusPie' && window.__REPORT_QA.templates.modes[14] === 'milestones'")
    assert page.evaluate("window.__REPORT_QA.templates.modes[9] === 'ranking' && window.__REPORT_QA.templates.modes[16] === 'halfDonut'")
    assert page.evaluate("[18,21].every(id => window.__REPORT_QA.templates.modes[id] === 'salaryBand')")
    assert page.evaluate("window.__REPORT_QA.templates.modes[17] === 'topThree' && window.__REPORT_QA.templates.modes[22] === 'editorialDonut' && window.__REPORT_QA.templates.modes[23] === 'experienceBand'")
    assert page.evaluate("[...window.__REPORT_QA.charts.values()].every(chart => chart.getDataURL({type:'svg'}).startsWith('data:image/svg+xml'))")
    assert page.evaluate("[...document.querySelectorAll('.original-wrap img')].every(img => img.complete && img.naturalWidth > 0)")
    with page.expect_download() as download:
        page.locator('.comparison[data-id="1"] .figure-actions button').nth(1).click()
    assert download.value.suggested_filename.endswith(".svg")
    page.screenshot(path=str(ROOT / "qa-desktop.png"), full_page=False)
    page.locator('.comparison[data-id="11"] .chart').screenshot(path=str(ROOT / "qa-composition.png"))
    page.locator('.comparison[data-id="15"] .chart').screenshot(path=str(ROOT / "qa-salary.png"))
    for number in (1, 3, 6, 8, 9, 10, 12, 14, 16, 17, 18, 19, 20, 21, 22, 23):
        page.locator(f'.comparison[data-id="{number}"] .chart').screenshot(path=str(ROOT / f"qa-chart-{number}.png"))
    page.locator('.comparison[data-id="1"] .figure-actions button').first.click()
    assert page.locator("#editor").is_visible()
    original = page.locator("#editor-table tbody tr").first.locator('input[data-field="value"]').input_value()
    page.locator("#editor-table tbody tr").first.locator('input[data-field="value"]').fill("123456")
    page.locator("#editor-save").click()
    assert page.evaluate("window.__REPORT_QA.data[0].rows[0].value") == 123456
    page.locator('.comparison[data-id="1"] .figure-actions button').first.click()
    page.locator("#editor-reset").click()
    assert page.locator("#editor-table tbody tr").first.locator('input[data-field="value"]').input_value() == original
    page.locator('#editor button[type="submit"]').click()
    page.get_by_role("button", name="薪资").click()
    assert page.locator(".comparison:visible").count() == 3
    page.set_viewport_size({"width": 390, "height": 844})
    page.get_by_role("button", name="全部 22 张").click()
    page.screenshot(path=str(ROOT / "qa-mobile.png"), full_page=False)
    page.locator('.comparison[data-id="1"] .chart').screenshot(path=str(ROOT / "qa-mobile-chart-1.png"))
    assert page.locator('.comparison[data-id="1"] .chart').evaluate("el => el.clientWidth <= el.closest('.after').clientWidth")
    assert not errors, errors
    browser.close()
print("BROWSER: 22 SVG charts; edit/reset/filter/mobile passed; no page errors")
