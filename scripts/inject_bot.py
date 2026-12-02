import os

site_dir = 'public/live-site'
updated_count = 0

for root, dirs, files in os.walk(site_dir):
    for f in files:
        if not f.endswith('.html'):
            continue
        filepath = os.path.join(root, f)
        with open(filepath, 'r', encoding='utf-8') as fh:
            content = fh.read()

        if 'wealth-bot.js' in content:
            continue

        rel_depth = os.path.relpath(root, site_dir)
        prefix = '../' if rel_depth in ['profiles', 'insights'] else ''

        tags = f'''
    <!-- 48-Hour Automated Net Worth Engine & Interactive Wealth AI Assistant -->
    <script src="{prefix}assets/js/networth-updater.js" defer></script>
    <script src="{prefix}assets/js/wealth-bot.js" defer></script>
'''

        if '</body>' in content:
            content = content.replace('</body>', tags + '</body>')
            with open(filepath, 'w', encoding='utf-8') as fh:
                fh.write(content)
            updated_count += 1
            print(f'Updated: {filepath}')

print(f'Total HTML files updated with Wealth AI & 48H Engine: {updated_count}')
