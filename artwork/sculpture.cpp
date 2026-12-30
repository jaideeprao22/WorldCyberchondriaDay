// "A question, held" — curve sculpture for World Cyberchondria Day
// C++17, Embree 4. Art master only. No dependencies in the site's player.
#include <embree4/rtcore.h>
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <chrono>
using namespace std;
constexpr float pi = 3.14159265359f, turn = pi * 2;
struct V {
    float x = 0, y = 0, z = 0;
    V operator+(V b) const { return {x + b.x, y + b.y, z + b.z}; }
    V operator-(V b) const { return {x - b.x, y - b.y, z - b.z}; }
    V operator-() const { return {-x, -y, -z}; }
    V operator*(V b) const { return {x * b.x, y * b.y, z * b.z}; }
    V operator*(float f) const { return {x * f, y * f, z * f}; }
    V operator/(float f) const { return *this * (1 / f); }
    V &operator+=(V b) { return *this = *this + b; }
    V &operator*=(float f) { return *this = *this * f; }
    float operator[](size_t i) const { return i == 0 ? x : (i == 1 ? y : z); }
};
constexpr V X{1, 0, 0}, Y{0, 1, 0}, Z{0, 0, 1}, White{1, 1, 1}, Black{0, 0, 0};
float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
V cross(V a, V b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
float sq(float x) { return x * x; }
float len(V a) { return sqrtf(dot(a, a)); }
V unit(V a) { return a / sqrtf(max(1e-14f, dot(a, a))); }
V rz(V p, float a) { return {cosf(a) * p.x - sinf(a) * p.y, sinf(a) * p.x + cosf(a) * p.y, p.z}; }
V ry(V p, float a) { return {cosf(a) * p.x + sinf(a) * p.z, p.y, -sinf(a) * p.x + cosf(a) * p.z}; }
V rx(V p, float a) { return {p.x, cosf(a) * p.y - sinf(a) * p.z, sinf(a) * p.y + cosf(a) * p.z}; }
float sat(float a) { return clamp(a, 0.f, 1.f); }
float ss(float a, float b, float x) {
    float f = sat((x - a) / (b - a));
    return f * f * (3 - 2 * f);
}
float fract(float x) { return x - floorf(x); }
template <typename T> T mix(T a, T b, float u) { return a + (b - a) * u; }
V bez(V a, V b, V c, V d, float u) {
    float v = 1 - u;
    return a * (v * v * v) + b * (3 * v * v * u) + c * (3 * v * u * u) + d * (u * u * u);
}
float noise01(unsigned i) {
    i ^= i >> 16;
    i *= 0x7feb352d;
    i ^= i >> 15;
    i *= 0x846ca68b;
    i ^= i >> 16;
    return (i >> 8) / 16777216.f;
}

// Each point keeps the same coordinates along and across its band throughout the film.
constexpr int bands = 12, cords = 11, steps = 260;
struct Strand {
    V p;
    float r;
};
struct Material {
    V body;
    float metal, light;
};
struct Segment {
    float s;
    int band, cord;
    float shine;
};
vector<Strand> nodes, pearls;
vector<unsigned> from;
vector<Segment> attrs;
vector<Material> pearlMat;
float timeAt;
V seed;
float seedRadius;
struct Light {
    V p;
    float radius, intensity;
};
vector<Light> fireflies;
const array<float, 7> key = {0, .16f, .32f, .49f, .64f, .82f, 1};
struct Line {
    V p;
    float width;
};
V question(float t) {
    V a{-.49f, .335f, -.06f}, b{.015f, .765f, .055f}, c{.49f, .365f, 0}, d{-.015f, -.35f, .08f};
    if (t < .32f)
        return bez(a, {-.44f, .65f, -.04f}, {-.255f, .777f, .03f}, b, t / .32f);
    if (t < .60f)
        return bez(b, {.307f, .755f, .075f}, {.507f, .595f, .075f}, c, (t - .32f) / .28f);
    return bez(c, {.46f, -.048f, -.10f}, {-.017f, .068f, -.08f}, d, (t - .60f) / .40f);
}

// s is distance along a strand in [0,1]. Each of the twelve bands (i)
// contains eleven cords (j). Every pose uses the same coordinates, so
// individual highlights can follow their strand across changes of shape.
Line shape(int index, float s, int i, int j) {
    float h = i / float(bands), ph = h * turn;
    float f = (j - 4.f) / 8.f;
    float w = ph + f * turn / bands;
    float u = pi - turn * s;
    float wisp = (j >= 9 ? j == 9 ? .036f : -.028f : 0.f);
    if (index == 0) { // Question mark
        float t = mix(-.013f + .025f * cosf(ph + .3f) + .002f * f, .995f + .026f * sinf(ph * 2) + .002f * f, s);
        V center = question(t);
        V normal = unit(cross(Z, question(t + .001f) - question(t - .001f)));
        float k = w + 5.9f * t + .49f * sinf(turn * t - 1.5f);
        float r = .129f + .045f * sinf(pi * s) + .026f * sinf(2 * ph + 5.7f * s) + wisp;
        r *= (.09f + .91f * sqrtf(ss(-.02f, .16f, s))) * (.10f + .9f * sqrtf(ss(1.02f, .79f, s)));
        return {center + (normal * cosf(k) + Z * sinf(k)) * r, .98f + .05f * sinf(s * pi)};
    }
    if (index == 1) { // Opening spiral
        float t = s * .98f + .015f;
        float a = pi + .18f - turn * t * 1.06f + .32f * sinf(ph + 1.8f) + .04f * f;
        float r = .592f + .322f * cosf(w + u * 1.25f + .66f) + .033f * sinf(3 * u + ph) + wisp;
        V p{cosf(a) * r, sinf(a) * r, .331f * sinf(w + 1.25f * u + .66f) + .08f * cosf(3 * u)};
        return {rx(ry(p, -.28f), .22f), 1.07f};
    }
    if (index == 2) { // Trefoil knot
        auto loop = [](float a) {
            return V{.28f * cosf(a) + .528f * cosf(2 * a), -.28f * sinf(a) + .528f * sinf(2 * a),
                     .38f * sinf(3 * a)};
        };
        float a = u + .83f;
        float k = w + 2 * u + .3f;
        V p = loop(a);
        V side = unit(cross(Z, loop(a + .001f) - loop(a - .001f)));
        p += (side * cosf(k) + Z * sinf(k)) * (.096f + wisp);
        return {rz(rx(ry(p, .10f), -.12f), .28f), .83f};
    }
    if (index == 3) { // Heart
        float v = u - pi / 2;
        auto point = [](float a) {
            float q = sinf(a);
            return V{-.716f * q * q * q - .032f * q,
                     .061f + .0505f * (13 * cosf(a) - 4.7f * cosf(2 * a) - 1.92f * cosf(3 * a) - cosf(4 * a)),
                     .125f * sinf(2 * a)};
        };
        float k = w + 2 * v + .3f;
        V middle = point(v);
        V side = unit(cross(Z, point(v + .001f) - point(v - .001f)));
        float r = (.124f + wisp + .022f * cosf(2 * v)) * (1 - .58f * powf(abs(cosf(v)), 18));
        return {ry(middle + (side * cosf(k) + Z * sinf(k)) * r, .13f), 1.13f};
    }
    if (index == 4) { // Figure eight
        float a = u, k = w - 2 * a;
        V axis{.773f * cosf(a), .419f * sinf(2 * a), .275f * sinf(a)};
        V side = unit(V{.838f * cosf(2 * a), .773f * sinf(a), 0});
        float r = .122f + .009f * sinf(ph) + wisp;
        return {rz(ry(axis + (side * cosf(k) + Z * sinf(k)) * r, .11f), .17f), .97f};
    }
    if (index == 5) { // Six-petal flower
        float a = u + .07f * sinf(ph * 2) + .035f * f;
        float k = w + 2 * u;
        float r = .555f + (.204f + wisp) * cosf(k) + .164f * cosf(6 * a + .23f);
        return {rx({r * cosf(a), r * sinf(a), .28f * sinf(k) + .12f * sinf(6 * a)}, -.12f), 1.04f};
    }
    // The twelve bands pair off as the six ellipses of the WCD mark.
    float a = ph;
    float inclination = 1.04f + .36f * f + .030f * sinf(2 * u + ph);
    float r = .802f + .012f * cosf(6 * u + ph) + wisp;
    V orbital = rz(rx({r * cosf(u - a), r * sinf(u - a), 0}, inclination), a);
    return {orbital, 1.07f};
}
void addPearl(V p, float r, Material mat) {
    pearls.push_back({p, r});
    pearlMat.push_back(mat);
}
void sculpture(float t) {
    timeAt = t;
    fireflies.clear();
    nodes.clear();
    pearls.clear();
    pearlMat.clear();
    attrs.clear();
    from.clear();
    int i = 0;
    while (i < 5 && key[i + 1] < t)
        ++i;
    float q = ss(key[i], key[i + 1], t);
    float breathe = sinf(pi * q);
    float roll = .145f * sinf(t * turn * 2.5f);
    float yaw = .39f * sinf(t * turn * 3.f);
    float pitch = .19f * sinf(t * turn * 2);
    auto rotate = [&](V p) { return rz(ry(rx(p, pitch), yaw), roll); };
    for (int b = 0; b < bands; b++)
        for (int j = 0; j < cords; j++) {
            float ph = b * turn / bands;
            for (int m = 0; m <= steps; m++) {
                float s = m / float(steps);
                Line a = shape(i, s, b, j), c = shape(i + 1, s, b, j);
                float l = sat(q + .15f * breathe * sinf(ph + s * turn) * breathe);
                V p = mix(a.p, c.p, l);
                p += V{cosf(ph + turn * s + .6f), sinf(ph + turn * s + .6f), sinf(ph - 2 * turn * s)} *
                     (.15f * breathe);
                float w = mix(a.width, c.width, l);
                float radius = .0069f;
                if (j == 0 || j == 8)
                    radius = .005f;
                if (j == 4)
                    radius = .0078f;
                if (j >= 9)
                    radius = .00143f;
                w *= 1 + .29f * ss(.84f, 1.f, t);
                float taper = .42f + .58f * ss(0, .09f, s) * ss(1, .90f, s);
                radius *= mix(taper, 1.f, ss(.19f, .31f, t));
                p = rotate(p);
                float shine = powf(max(0.f, cosf(turn * (s * .999f - 3.1f * t + .053f * b))), 19.f);
                if (m < steps) {
                    from.push_back(nodes.size());
                    attrs.push_back({s, b, j, shine});
                }
                nodes.push_back({p, radius * w});
                if (j == 8 && (b % 3 != 1)) {
                    float loc = fract(1.98f * t + .109f * b + .078f);
                    if (m == (int)(loc * steps)) {
                        float x = (loc * steps) - m;
                        auto getPoint = [&](int bidx) {
                            Line aa = shape(i, bidx / float(steps), b, j),
                                 cc = shape(i + 1, bidx / float(steps), b, j);
                            return rotate(mix(aa.p, cc.p, l) + V{cosf(ph + turn * s + .6f),
                                                                 sinf(ph + turn * s + .6f),
                                                                 sinf(ph - 2 * turn * s)} *
                                                                   (.15f * breathe));
                        };
                        V pt = mix(p, getPoint(m + 1), x);
                        float intensity = ss(0, .074f, loc) * ss(1, .926f, loc);
                        fireflies.push_back({pt, .012f, intensity});
                    }
                }
                if ((!m || m == steps) && i < 2 && j < 9 && j % 4 == 0) {
                    addPearl(p, (.0054f + w * .002f) * max(.01f, ss(.313f, .19f, t)),
                             {{.855f, .42f, .14f}, .88f, .30f + .6f * shine});
                }
            }
        }
    float rise = ss(0.f, .16f, t);
    seed = rotate(V{-.007f, .0f - .723f * (1 - rise),
                    .035f + .06f * (1 - rise) + .27f * (ss(.48f, .62f, t) * ss(.85f, .66f, t))});
    seedRadius = mix(.133f, .052f, rise) + .044f * ss(.8f, 1, t);
    addPearl(seed, seedRadius, {{.95f, .55f, .2f}, .91f, .34f});
    for (int k = 0; k < 6; k++) {
        float angle = k * pi / 6 + t * pi * 2;
        for (int m = 0; m <= 128; m++) {
            float s = m / 128.f;
            float a = s * turn;
            V p = seed + rz(ry({cosf(a), sinf(a), 0}, .82f + .33f * sinf(t * turn + k)), angle) * seedRadius *
                             (1.095f + .061f * k);
            if (m < 128) {
                from.push_back(nodes.size());
                attrs.push_back({s, k, 11, .5f});
            }
            nodes.push_back({p, .0031f});
        }
    }
}

RTCDevice device;
RTCScene scene;
void assemble() {
    scene = rtcNewScene(device);
    RTCGeometry g = rtcNewGeometry(device, RTC_GEOMETRY_TYPE_ROUND_LINEAR_CURVE);
    rtcSetSharedGeometryBuffer(g, RTC_BUFFER_TYPE_VERTEX, 0, RTC_FORMAT_FLOAT4, nodes.data(), 0, sizeof(Strand),
                               nodes.size());
    rtcSetSharedGeometryBuffer(g, RTC_BUFFER_TYPE_INDEX, 0, RTC_FORMAT_UINT, from.data(), 0, sizeof(unsigned),
                               from.size());
    rtcCommitGeometry(g);
    rtcAttachGeometryByID(scene, g, 0);
    rtcReleaseGeometry(g);
    g = rtcNewGeometry(device, RTC_GEOMETRY_TYPE_SPHERE_POINT);
    rtcSetSharedGeometryBuffer(g, RTC_BUFFER_TYPE_VERTEX, 0, RTC_FORMAT_FLOAT4, pearls.data(), 0,
                               sizeof(Strand), pearls.size());
    rtcCommitGeometry(g);
    rtcAttachGeometryByID(scene, g, 1);
    rtcReleaseGeometry(g);
    rtcCommitScene(scene);
}
struct Hit {
    V p, n;
    Material mat;
};
bool hit(V p, V d, Hit &out, float far = 100) {
    RTCRayHit rh;
    rh.ray = {p.x, p.y, p.z, .00014f, d.x, d.y, d.z, 0, far, ~0u, 0, 0};
    rh.hit.geomID = RTC_INVALID_GEOMETRY_ID;
    rtcIntersect1(scene, &rh);
    if (rh.hit.geomID == RTC_INVALID_GEOMETRY_ID)
        return false;
    out.p = p + d * rh.ray.tfar;
    out.n = unit(V{rh.hit.Ng_x, rh.hit.Ng_y, rh.hit.Ng_z});
    auto id = rh.hit.primID;
    if (rh.hit.geomID == 1)
        out.mat = pearlMat[id];
    else {
        auto [s, b, j, shine] = attrs[id];
        float wave = cosf(turn * (s * 2 - b / 12.f - timeAt * 2.f));
        bool trim = (j == 8 && b % 3 != 1) || (j == 0 && b % 2 == 0) || j == 11 || (j == 10 && b % 2 == 1);
        float k = .40f + .37f * sinf(b * 1.5f + s * turn) + .23f * wave;
        V enamel = mix(V{.035f, .244f, .261f}, V{.80f, .92f, .88f}, sat(k * 1.35f));
        if (j == 4 && b % 3 == 1)
            enamel = {.026f, .17f, .165f};
        if (trim)
            out.mat = {{1.f, .515f, .118f}, .91f, .008f + shine * .94f};
        else
            out.mat = {enamel, .32f, .003f + shine * .019f};
        if (j == 9)
            out.mat = {{.62f, .96f, 1.f}, .32f, .16f + shine * .78f};
        unsigned q = from[id];
        if (q > 0 && q + 2 < nodes.size() && (nodes[q + 2].r > .0005f) && s > .0039f && s < .993f && j < 11) {
            V tangent = unit(mix(nodes[q + 1].p - nodes[q - 1].p, nodes[q + 2].p - nodes[q].p, rh.hit.u));
            out.n = unit(out.n - tangent * dot(out.n, tangent));
        }
    }
    return true;
}
bool blocked(V p, V d, float far) {
    RTCRay r{p.x, p.y, p.z, .000075f, d.x, d.y, d.z, 0, far, ~0u, 0, 0};
    rtcOccluded1(scene, &r);
    return r.tfar < 0;
}
// A bright studio softbox, cool rim lights and a warm pool of light from the centre.
V sky(V d) {
    float ceiling = ss(.07f, 1.f, d.y);
    V c = mix(V{.045f, .081f, .111f}, V{.54f, .79f, .98f}, ceiling);
    auto strip = [](float x, float a, float b) {
        return ss(a - .048f, a + .045f, x) * ss(b + .035f, b - .04f, x);
    };
    c += V{3.9f, 4.37f, 4.49f} * (strip(d.y, .58f, .92f) * ss(.13f, -.46f, d.x));
    c += V{2.7f, 3.9f, 4.7f} * (strip(d.x - .24f * d.y, .58f, .85f) * ss(.28f, -.21f, d.z));
    c += V{4.7f, 2.45f, .89f} * (strip(d.y - .3f * d.x, -.91f, -.80f) * ss(.0f, .36f, d.x));
    c += V{.6f, 1.57f, 1.7f} * (strip(d.x + .11f * d.y, -.97f, -.82f) * ss(-.21f, .18f, d.z));
    c += V{5.f, 3.5f, 1.7f} * powf(max(0.f, dot(d, unit({-.37f, .02f, .91f}))), 78.f);
    c += V{.85f, .94f, .99f} * ss(-.65f, -.94f, d.z);
    return c;
}
int samples = 1, aoSamples = 3;
V light(const Hit &h, V eye, unsigned rand) {
    V n = h.n, p = h.p + n * .00008f;
    auto [base, metal, glow] = h.mat;
    V reflected = n * (2 * dot(n, eye)) - eye;
    V u = unit(cross(n, abs(n.y) < .9f ? Y : X)), v = cross(n, u);
    float ao = 0;
    float theta = turn * noise01(rand * 3);
    float ru = noise01(rand * 17 + 13666);
    for (int j = 0; j < aoSamples; j++) {
        float r = (j + ru) / aoSamples;
        float angle = theta + j * 2.399963f;
        V dir = n * sqrtf(1 - r) + (u * cosf(angle) + v * sinf(angle)) * sqrtf(r);
        if (!blocked(p, dir, .4f))
            ao += 1.f;
    }
    ao = ao / aoSamples;
    V diffuse = V{.168f, .264f, .28f} + V{1.2f, 1.25f, 1.25f} * max(.0f, dot(n, unit({-.54f, .84f, .4f}))) +
                V{.15f, .52f, .65f} * max(.0f, dot(n, unit({.82f, .16f, -.86f})));
    V toSeed = seed - p;
    V heat = V{1.f, .441f, .12f} * (.118f / (.034f + dot(toSeed, toSeed)));
    if (len(toSeed) > seedRadius * 1.01f)
        diffuse += heat * (.3f + max(.0f, dot(n, unit(toSeed))));
    V env = sky(reflected);
    Hit mirror;
    if (hit(p, reflected, mirror, 1.9f)) {
        env = (mirror.mat.body * (.26f + .23f * mirror.n.y + mirror.mat.light) +
               sky(mirror.n * (-2 * dot(mirror.n, reflected)) + reflected) * .21f) *
              (.23f + .57f * ao);
    } else if (len(toSeed) > seedRadius * 1.02f) {
        env += heat * (3.f * powf(max(0.f, dot(reflected, unit(toSeed))), 22.f));
    }
    float rim = powf(1.f - sat(dot(eye, n)), 3.4f);
    V f0 = mix(White * .074f, base, metal);
    V spec = mix(f0, White, rim);
    V color = base * diffuse * ((1 - metal) * (.033f + ao * .967f)) + spec * env * (.26f + .74f * ao);
    color += base * glow;
    if (len(toSeed) < seedRadius * 1.01f)
        color += V{5.f, 1.29f, .15f} * (rim + .12f);
    return color;
}
vector<V> blur(const vector<V> &a, int n, int r) {
    vector<V> b(a.size()), d(a.size());
    for (int i = 0; i < n; i++) {
        V s{};
        for (int j = -r; j < n; j++) {
            if (j + r < n)
                s += a[i * n + (j + r)];
            if (j - r - 1 >= 0)
                s += -a[i * n + (j - r - 1)];
            if (j >= 0)
                b[i * n + j] = s / (2 * r + 1);
        }
    }
    for (int i = 0; i < n; i++) {
        V s{};
        for (int j = -r; j < n; j++) {
            if (j + r < n)
                s += b[(j + r) * n + i];
            if (j - r - 1 >= 0)
                s += -b[(j - r - 1) * n + i];
            if (j >= 0)
                d[j * n + i] = s / (2 * r + 1);
        }
    }
    return d;
}
float film(float f) {
    f = max(0.f, f);
    return sat((f * (2.51f * f + .03f)) / (f * (2.43f * f + .59f) + .14f));
}
void render(int n, float t, const char *path) {
    auto start = chrono::steady_clock::now();
    sculpture(t);
    assemble();
    vector<V> image(n * n), bloom(n * n);
#pragma omp parallel for schedule(dynamic, 4)
    for (int j = 0; j < n; j++)
        for (int i = 0; i < n; i++) {
            int idx = j * n + i;
            V accum{};
            for (int k = 0; k < samples; k++) {
                unsigned rand = idx * samples + k;
                float dx = (k + .5f) / samples, dy = fract(.5f + (k - (samples - 1) * .5f) * .618034f);
                if (samples == 4) {
                    const float d[4] = {.625, .125, .875, .375};
                    dy = d[k];
                }
                float x = ((i + dx) / n - .5f) * 2.20f, y = (.5f - (j + dy) / n) * 2.20f;
                V eye{0, 0, 5.75f};
                V dir = unit({x, y, -eye.z});
                Hit h;
                bool found = hit(eye, dir, h);
                if (found)
                    accum += light(h, -dir, rand);
                if (!k) {
                    V c{};
                    for (auto glint : fireflies) {
                        V target = glint.p * (5.75f / (5.75f - glint.p.z));
                        float d2 = sq(x - target.x) + sq(y - target.y);
                        if (d2 > .18f)
                            continue;
                        float occlusion = found ? ss(-.016f, .036f, glint.p.z - h.p.z + .023f) : 1.f;
                        float power = glint.intensity * (.045f + .955f * occlusion);
                        c +=
                            V{1.f, .505f, .106f} * (power * (.50f * expf(-d2 * 474) + .081f * expf(-d2 * 112)));
                        c += V{1.f, .82f, .48f} * (power * (10.f * expf(-d2 * 6000) + 1.6f * expf(-d2 * 2400)));
                    }
                    float d =
                        sq(x - seed.x * 5.75f / (5.75f - seed.z)) + sq(y - seed.y * 5.75f / (5.75f - seed.z));
                    c += V{1.f, .43f, .116f} * (.099f * expf(-d / (seedRadius * 1.16f)) +
                                                .54f * expf(-d / (2.28f * seedRadius * seedRadius)));
                    accum += c * samples;
                }
            }
            V c = accum / samples;
            image[idx] = c;
            bloom[idx] = c * ss(.73f, 2.68f, max({c.x, c.y, c.z}));
        }
    rtcReleaseScene(scene);
    for (auto [radius, weight] :
         vector<pair<float, float>>{{.0045f, .16f}, {.019f, .086f}, {.052f, .077f}, {.127f, .044f}}) {
        int r = max(1, int(n * radius));
        auto haze = blur(blur(blur(bloom, n, r), n, r), n, r);
        for (int i = 0; i < n * n; i++)
            image[i] += haze[i] * weight;
    }
    vector<unsigned char> pixels(n * n * 3);
    for (int i = 0; i < n * n; i++) {
        V c = image[i];
        float edge = min({i % n, i / n, n - 1 - i % n, n - 1 - i / n}) / float(n);
        float veil = ss(0, .068f, edge);
        for (int l = 0; l < 3; l++)
            pixels[i * 3 + l] = int(powf(film(c[l] * .66f), .48f) * 255.f * veil + .5f);
    }
    FILE *f = fopen(path, "wb");
    if (!f) {
        perror(path);
        exit(1);
    }
    fprintf(f, "P6\n%d %d\n255\n", n, n);
    fwrite(pixels.data(), 1, n * n * 3, f);
    fclose(f);
    fprintf(stderr, "%s  %.4f  %.2fs\n", path, t,
            chrono::duration<double>(chrono::steady_clock::now() - start).count());
}

int main(int argc, char **argv) {
    if (argc < 7) {
        fprintf(stderr, "use: render pixels samples occlusion frames dir index ...\n");
        return 1;
    }
    device = rtcNewDevice("threads=4");
    if (!device) {
        fprintf(stderr, "Could not start Embree\n");
        return 1;
    }
    int n = atoi(argv[1]);
    samples = atoi(argv[2]);
    aoSamples = atoi(argv[3]);
    int last = atoi(argv[4]) - 1;
    if (n < 1 || n > 4096 || last < 1 || samples < 1 || aoSamples < 1)
        return 1;
    for (int k = 6; k < argc; k++) {
        int index = atoi(argv[k]);
        if (index < 0 || index > last)
            return 1;
        char path[256];
        snprintf(path, sizeof(path), "%s/%04d.ppm", argv[5], index);
        render(n, index / float(last), path);
    }
    rtcReleaseDevice(device);
    return 0;
}
