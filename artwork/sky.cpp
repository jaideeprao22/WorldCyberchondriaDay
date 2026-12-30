// Quiet depth behind the sculpture. No network or runtime renderer needed.
#include <cmath>
#include <vector>
#include <algorithm>
#include <cstdio>
using namespace std;
using uint = unsigned int;
struct Color {
    double r, g, b;
    Color operator+(Color c) const { return {r + c.r, g + c.g, b + c.b}; }
    Color operator*(double x) const { return {r * x, g * x, b * x}; }
};
double noise01(uint n) {
    n ^= n >> 16;
    n *= 0x27d4eb2d;
    n ^= n >> 15;
    n *= 0x85ebca6b;
    n ^= n >> 16;
    return (n >> 8) / 16777216.;
}
double N(int i, int j) { return noise01(23541237u * i + 279470273u * j); }
double blend(double x) { return x * x * x * (x * (x * 6. - 15.) + 10.); }
double noise(double x, double y) {
    int i = floor(x), j = floor(y);
    double a = blend(x - i), b = blend(y - j);
    return ((1 - a) * N(i, j) + a * N(i + 1, j)) * (1 - b) + ((1 - a) * N(i, j + 1) + a * N(i + 1, j + 1)) * b;
}
double fractal(double x, double y) {
    double total = 0, amp = .50;
    for (int i = 0; i < 8; i++) {
        total += amp * noise(x, y);
        double u = 1.8 * x + 1.03 * y + 3;
        y = -1.03 * x + 1.8 * y + 21;
        x = u;
        amp *= .50;
    }
    return total;
}
double sq(double x) { return x * x; }
int main() {
    constexpr int w = 1920, h = 1320;
    vector<Color> field(w * h);
#pragma omp parallel for
    for (int i = 0; i < w * h; i++) {
        double x = ((i % w) - w * .51) / h, y = ((i / w) - h * .46) / h;
        double n = fractal(x * 2. + 10, y * 2.4 - 14);
        double m = fractal(x * 4. + n * 2., y * 4.6 - 12 + n * 1.45);
        double d = fractal(x * 13.6 + y * 5 + 73 + m * 2., y * 8 + n * 1.6);
        double soft = exp(-2.1 * sq(x - .08) - 1.6 * sq(y + .045));
        double glow = exp(-5 * sq(x + .1) - 7.6 * sq(y + .12));
        double nova =
            exp(-3.9 * sq(x + .17) - 5.9 * sq(y + .01) - 24. * sq(y * .81 + x * .44 - .07 + .46 * (m - .5)));
        double mist = (.12 + 1.36 * sq(.52 * m + .31 * n + .17 * d)) * soft;
        double shade = exp(-6 * sq(x - .12) - 11 * sq(y - .3));
        Color color = Color{2.5, 10, 16} + Color{13, 48, 58} * mist +
                      Color{14, 49, 53} * (glow * (.16 + .57 * m + .14 * d)) +
                      Color{17, 50, 44} * (nova * (.09 + .65 * n + .44 * m * m + .11 * d)) +
                      Color{24, 13, 1} * (shade * .34 * m);
        double grain = 1.48 * (noise01(i) - .5);
        field[i] = color + Color{1., 1., 1.} * grain;
    }
    for (int i = 1; i <= 590; i++) {
        double cx = w * noise01(i * 31), cy = h * noise01(i * 13);
        double r = noise01(i * 71);
        double spread = .56 + pow(r, 6) * 5.;
        if (i < 21)
            spread = 4.2 + noise01(i * 39) * 7.9;
        double power = (.17 + .83 * sq(noise01(1927 * i))) * (spread < 1.9 ? .79 : .26);
        if (i < 21)
            power *= .29;
        Color tint = noise01(i * 23) < .18 ? Color{253, 205, 124} : Color{209, 242, 244};
        int ext = (int)(spread * 6);
        for (int j = max(0, int(cy) - ext); j <= min(h - 1, int(cy) + ext); j++)
            for (int k = max(0, int(cx) - ext); k <= min(w - 1, int(cx) + ext); k++) {
                double u = (sq(cx - k) + sq(cy - j)) / sq(spread);
                double intensity = (exp(-u * .87) + .116 * exp(-u * .13)) * power;
                if (i < 21)
                    intensity = (exp(-u * u * .78) + .2 * exp(-u * .11)) * power;
                field[j * w + k] = field[j * w + k] + tint * intensity;
            }
    }
    printf("P6\n%d %d\n255\n", w, h);
    for (auto c : field)
        for (double v : {c.r, c.g, c.b})
            putchar((unsigned char)clamp(v + .5, 0., 255.));
}
