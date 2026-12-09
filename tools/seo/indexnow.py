"""Tell Bing, Yandex, Seznam, Naver and other IndexNow engines that every URL in
sitemap.xml has changed. Bing's index also feeds ChatGPT search and Copilot,
so this speeds up visibility in AI answers.

Run AFTER the site is live on https://themanufacturinghouse.com and the key
file (<key>.txt) is reachable at the site root:

  python tools/seo/indexnow.py
"""
import json
import os
import re
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
HOST = 'themanufacturinghouse.com'

key = open(os.path.join(HERE, 'indexnow_key.txt')).read().strip()
urls = re.findall(r'<loc>(https://[^<]+)</loc>', open(os.path.join(ROOT, 'sitemap.xml'), encoding='utf-8').read())
body = json.dumps({'host': HOST, 'key': key, 'keyLocation': 'https://%s/%s.txt' % (HOST, key),
                   'urlList': urls}).encode()
req = urllib.request.Request('https://api.indexnow.org/indexnow', data=body,
                             headers={'Content-Type': 'application/json; charset=utf-8'})
with urllib.request.urlopen(req, timeout=30) as r:
    print('IndexNow:', r.status, '-', len(urls), 'URLs submitted')
