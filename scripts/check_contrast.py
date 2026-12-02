#!/usr/bin/env python3
"""
Calculate relative luminance and contrast ratio according to WCAG 2.1 specifications.
Verify that:
1. On dark backgrounds (#0f0f1a, #16213e, #1a1a2e), text colors (#ffffff, #f9c74f, #4ade80) exceed WCAG AAA standards (7:1 for normal text, 4.5:1 for large text).
2. On light backgrounds (#ffffff, #f8fafc, #f1f5f9, #ffeb3b, #f9c74f), text colors (#1a1a2e) exceed WCAG AAA standards.
"""

def hex_to_rgb(hex_str):
    hex_str = hex_str.lstrip('#')
    return tuple(int(hex_str[i:i+2], 16) / 255.0 for i in (0, 2, 4))

def get_luminance(rgb):
    def channel_lum(c):
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = [channel_lum(c) for c in rgb]
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def get_contrast(hex1, hex2):
    lum1 = get_luminance(hex_to_rgb(hex1))
    lum2 = get_luminance(hex_to_rgb(hex2))
    lighter = max(lum1, lum2)
    darker = min(lum1, lum2)
    return (lighter + 0.05) / (darker + 0.05)

dark_bgs = ["#0f0f1a", "#16213e", "#1a1a2e", "#1e293b"]
dark_texts = ["#ffffff", "#f9c74f", "#4ade80", "#f1f5f9", "#e2e8f0"]

light_bgs = ["#ffffff", "#f8fafc", "#f1f5f9", "#e9ecef", "#ffeb3b", "#f9c74f"]
light_texts = ["#1a1a2e", "#0f172a", "#1e293b", "#334155", "#92400e"]

print("=== DARK BACKGROUNDS CONTRAST AUDIT ===")
for bg in dark_bgs:
    for txt in dark_texts:
        cr = get_contrast(bg, txt)
        status = "AAA (Pass)" if cr >= 7.0 else ("AA (Pass)" if cr >= 4.5 else "Fail")
        print(f"BG {bg} vs Text {txt} -> Contrast: {cr:.2f}:1 [{status}]")

print("\n=== LIGHT BACKGROUNDS CONTRAST AUDIT ===")
for bg in light_bgs:
    for txt in light_texts:
        cr = get_contrast(bg, txt)
        status = "AAA (Pass)" if cr >= 7.0 else ("AA (Pass)" if cr >= 4.5 else "Fail")
        print(f"BG {bg} vs Text {txt} -> Contrast: {cr:.2f}:1 [{status}]")
