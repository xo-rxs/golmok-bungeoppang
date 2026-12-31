# 붕어빵 조각: 게임(src/three/fish.js)의 외곽선과 같은 식을 쓴다.
import numpy as np
FL = 1.2
FU = np.array([0, .04, .12, .26, .42, .58, .72, .8, .88, 1]); FH = np.array([.05, .17, .285, .375, .39, .32, .185, .15, .27, .41]); FT = np.array([.09, .13, .17, .21, .21, .18, .125, .1, .095, .08])
def sm(a, b, v): v = np.clip((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v)
def curve(ys, u):
    i = np.clip(np.searchsorted(FU, u, side='left') - 1, 0, len(FU) - 2); s = np.zeros(len(FU)); s[1:-1] = (ys[2:] - ys[:-2]) / (FU[2:] - FU[:-2])
    h = FU[i+1] - FU[i]; t = (u - FU[i]) / h; t2 = t*t; t3 = t2*t
    return (2*t3-3*t2+1)*ys[i] + (t3-2*t2+t)*h*s[i] + (3*t2-2*t3)*ys[i+1] + (t3-t2)*h*s[i+1]
def xy(u, w): return (u - .5) * FL - .2 * sm(.82, 1, u) * (1 - np.abs(w)) ** 1.4, curve(FH, u) * w
def ln(d, w): return np.exp(-(d / w) ** 2)
def half(nu, nv, detail):
    """(높이가 있는 윗면) 정점, 색조. detail=0 이면 매끈한 저해상도"""
    U, J = np.meshgrid(np.linspace(0, 1, nu + 1), np.arange(nv + 1), indexing='ij'); W = -np.cos(J / nv * np.pi); X, Y = xy(U, W); A = np.abs(W)
    end = np.sqrt(np.clip(U / .05, 0, 1) * np.clip((1 - U) / .05, 0, 1)); H = curve(FT, U) * end * np.sqrt(np.maximum(0, 1 - A ** 2.8)); base = H.copy()
    tint = np.ones_like(H); D = np.zeros_like(H); G = np.zeros_like(H)
    if detail:
        body = sm(.33, .37, U) * (1 - sm(.7, .76, U)) * (1 - A ** 10)
        fx, fy, fa = -.1, -.1, -.45                                   # 가슴지느러미
        px, py = (X - fx) * np.cos(fa) + (Y - fy) * np.sin(fa), -(X - fx) * np.sin(fa) + (Y - fy) * np.cos(fa)
        fin = 1 - sm(.82, 1.05, np.sqrt((px / .15) ** 2 + (py / (.045 + .035 * np.clip(px / .15 + 1, 0, 2))) ** 2))
        sx, sy, r = .092, .155, .094; lift = np.zeros_like(H); own = np.zeros(H.shape, bool); i0 = np.floor(X / sx).astype(int)
        for k in (-2, -1, 0):                                         # 머리 쪽 비늘이 꼬리 쪽 비늘을 덮는다
            i = i0 + k; off = np.where(i % 2 == 1, sy / 2, 0); d = np.hypot(X - i * sx, Y - (np.round((Y - off) / sy) * sy + off)); hit = (d < r) & (X - i * sx > 0) & ~own
            lift = np.where(hit, (d / r) ** 2.2, lift); own |= hit
        D += body * (1 - fin) * (.024 * lift - .012); G += body * (1 - fin) * (1 - sm(.0, .45, lift)) * .8
        D += fin * (.03 + .008 * np.cos(py * 190)) * sm(0, .1, base); G += ln(fin - .5, .28) * .8 + fin * (.5 - .5 * np.cos(py * 190)) * .4
        gill = ln(np.hypot(X + .5, Y) - .3, .016) * (X > -.46) * (1 - sm(.25, .31, np.abs(Y))); gill2 = ln(np.hypot(X + .5, Y) - .245, .01) * (X > -.44) * (1 - sm(.15, .2, np.abs(Y)))
        mouth = ln(Y + .02 + .5 * (U - .03) ** 1 * .5, .012) * (1 - sm(.085, .12, U))
        e = np.hypot(X + .4, Y - .1); eye = ln(e - .066, .012)
        D += -.03 * gill - .012 * gill2 - .035 * mouth - .02 * eye + np.where(e < .05, .03 * np.sqrt(np.maximum(0, 1 - (e / .05) ** 2)), 0)
        ray = .5 + .5 * np.cos(W * np.pi * 8); tail = sm(.82, .88, U); D -= tail * ray * .018
        seam = ln(U - .8, .012) * .6; D -= seam * .012
        G += gill + .5 * gill2 + mouth + eye + tail * ray * .7 + seam
        n1 = np.sin(X * 17 + Y * 9) * np.sin(Y * 21 - X * 6); rng = np.random.default_rng(3); pores = np.zeros_like(H)
        for _ in range(110): cx, cy, q = rng.uniform(-.55, .4), rng.uniform(-.35, .35), rng.uniform(.004, .011); pores += ln(np.hypot(X - cx, Y - cy), q)
        D -= pores * .008; G += pores * .2; G = np.clip(G, 0, 1.2)
        tint = (1 - .38 * G) * (.95 + .07 * n1) * (1 - .2 * A ** 6) * np.where(e < .046, .5, 1)
        H = np.maximum(0, H + D * sm(0, .05, base))
    return X, Y, H, np.clip(tint, 0, 1)
def outline(grow=0., k=1., n=70):
    t = (np.arange(n + 1) / n) ** 1.5; a = [np.stack(xy(t, np.ones_like(t)), 1)]
    w = 1 - np.arange(1, 14) / 7; a.append(np.stack(xy(np.ones_like(w), w), 1)); a.append(np.stack(xy(t[::-1], -np.ones_like(t)), 1)); p = np.concatenate(a) * k
    d = np.roll(p, -1, 0) - np.roll(p, 1, 0); nrm = np.stack([-d[:, 1], d[:, 0]], 1); nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-9
    return p + nrm * grow
