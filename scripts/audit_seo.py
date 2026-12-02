import os, re

base_dir = "public/live-site"
files = []
for root, dirs, fnames in os.walk(base_dir):
    for f in fnames:
        if f.endswith(".html"):
            files.append(os.path.join(root, f))

print("Total HTML files:", len(files))
for f in sorted(files):
    with open(f, "r", encoding="utf-8", errors="ignore") as fp:
        c = fp.read()
    
    title_m = re.search(r"<title>(.*?)</title>", c, re.IGNORECASE | re.DOTALL)
    title = title_m.group(1).strip() if title_m else "NO_TITLE"
    
    desc_m = re.search(r'<meta[^>]*name=["\']description["\'][^>]*content=["\'](.*?)["\']', c, re.IGNORECASE)
    if not desc_m:
        desc_m = re.search(r'<meta[^>]*content=["\'](.*?)["\'][^>]*name=["\']description["\']', c, re.IGNORECASE)
    desc = desc_m.group(1).strip() if desc_m else "NO_DESC"
    
    canon_m = re.search(r'<link[^>]*rel=["\']canonical["\'][^>]*href=["\'](.*?)["\']', c, re.IGNORECASE)
    canon = canon_m.group(1).strip() if canon_m else "NO_CANONICAL"
    
    h1s = re.findall(r'<h1[^>]*>(.*?)</h1>', c, re.IGNORECASE | re.DOTALL)
    
    rel_path = os.path.relpath(f, base_dir)
    print(f"\n--- {rel_path} ---")
    print(f"  Title: {title}")
    print(f"  Desc:  {desc[:90]}...")
    print(f"  Canon: {canon}")
    print(f"  H1 ({len(h1s)}): {[re.sub('<[^<]+?>', '', h).strip() for h in h1s]}")
