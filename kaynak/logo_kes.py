"""Oyunun gerçek logosunu harflere ayırır (assets/logo). python logo_kes.py <teker_kacti.png>"""
import cv2, numpy as np, json, sys, os
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).copy(); H, W = im.shape[:2]; here = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(here, '../assets/logo')
renk = ((im[..., 0] > 105) & (im[..., 3] > 120)).astype(np.uint8); n, L, st, ce = cv2.connectedComponentsWithStats(renk, connectivity=8)
yy, xx = np.mgrid[0:H, 0:W]; big = [i for i in range(1, n) if st[i, 4] > 2500]
def bul(x, y): return min(big, key=lambda i: (ce[i][0]-x)**2+(ce[i][1]-y)**2)
KA = bul(439, 435); cizgi = 503-(yy-318)*(79/207)
et = {}; ad = [('T', 244, 204), ('E', 426, 209), ('K', 613, 188), ('E', 808, 169), ('R', 996, 145), ('K', 0, 0), ('A', 0, 0), ('Ç', 741, 411), ('T', 943, 360), ('I', 1089, 349), ('!', 1226, 295)]
M = []
for i, (h, x, y) in enumerate(ad): M.append((L == KA) & (xx < cizgi) if i == 5 else (L == KA) & (xx >= cizgi) if i == 6 else (L == bul(x, y)))
halka = L == bul(1170, 469); M[10] = M[10] | halka | ((L > 0) & (yy > 440) & (xx > 970) & ~M[9] & ~M[8])
J = {'w': W, 'h': H, 'harf': []}; k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))
for i, ((h, _, _), m) in enumerate(zip(ad, M)):
    d = cv2.GaussianBlur(cv2.dilate(m.astype(np.uint8)*255, k), (0, 0), 1.2); koyu = np.zeros((H, W, 4), np.uint8); koyu[..., :3] = (21, 18, 16); koyu[..., 3] = np.minimum(d, 255)
    yum = cv2.GaussianBlur(cv2.dilate(m.astype(np.uint8), np.ones((3, 3)))*1., (0, 0), .7)[..., None]; o = koyu.astype(float); o[..., :3] = o[..., :3]*(1-yum)+im[..., :3]*yum; o = o.clip(0, 255).astype(np.uint8)
    ys, xs = np.where(o[..., 3] > 3); x0, x1, y0, y1 = xs.min(), xs.max()+1, ys.min(), ys.max()+1; Image.fromarray(o[y0:y1, x0:x1]).save(f'{C}/h{i}.webp', quality=88, method=6); J['harf'].append([h, int(x0), int(y0), int(x1-x0), int(y1-y0)])
hep = cv2.dilate(np.any(M, 0).astype(np.uint8), np.ones((9, 9))) > 0; p = im.copy(); p[(hep | (renk > 0)) & (im[..., 3] > 10), :3] = (24, 21, 19); Image.fromarray(p).save(f'{C}/zemin.webp', quality=85, method=6)
Image.fromarray(im).save(f'{C}/tam.webp', quality=88, method=6); json.dump(J, open(f'{C}/logo.json', 'w', encoding='utf-8'), ensure_ascii=False); print(J)
if len(sys.argv) > 2:
    o = Image.new('RGBA', (W, H*2), (60, 60, 90, 255)); z = Image.open(f'{C}/zemin.webp').convert('RGBA'); o.alpha_composite(z, (0, 0)); o.alpha_composite(z, (0, H))
    for i, (h, x, y, w, q) in enumerate(J['harf']): g = Image.open(f'{C}/h{i}.webp').convert('RGBA'); o.alpha_composite(g, (x, y)); r = g.rotate(-14+i*5, expand=True); o.alpha_composite(r, (x, min(H*2-r.height, H+y+40)))
    o.save(sys.argv[2])
