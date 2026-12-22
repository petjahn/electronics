#pragma once
#include <math.h>
#include <time.h>

// =============================================================================
// Egyszeru, internetmentes csillagaszati naplemente-szamitas (NOAA kozelites)
// =============================================================================
// Visszaadja a helyi naplemente idopontjat ejfeltol szamitott percekben
// (pl. 20:30 -> 1230). Pontossag: ~1-2 perc, nyari/teli idoszamitast kezeli.
// =============================================================================

inline int getLocalUtcOffsetMinutes(time_t nowUtc) {
    struct tm localTm{};
    struct tm utcTm{};
    localtime_r(&nowUtc, &localTm);
    gmtime_r(&nowUtc, &utcTm);

    int localMin = localTm.tm_hour * 60 + localTm.tm_min;
    int utcMin   = utcTm.tm_hour * 60 + utcTm.tm_min;
    int diff = localMin - utcMin;
    if (diff > 720)  diff -= 1440;
    if (diff < -720) diff += 1440;
    return diff;
}

inline int calcSunsetMinutesLocal(const struct tm& localTm, float latDeg, float lonDeg, int utcOffsetMin) {
    // Ev napja (1..366)
    int dayOfYear = localTm.tm_yday + 1;

    // Frakcionalt ev (radianban, del korul)
    const double gamma = (2.0 * M_PI / 365.0) * (dayOfYear - 1 + (18.0 - 12.0) / 24.0);

    // Idokiegyenlites (percben)
    const double eqTime = 229.18 * (
        0.000075
        + 0.001868 * cos(gamma)
        - 0.032077 * sin(gamma)
        - 0.014615 * cos(2.0 * gamma)
        - 0.040849 * sin(2.0 * gamma)
    );

    // Nap deklinacio (radianban)
    const double decl =
        0.006918
        - 0.399912 * cos(gamma)
        + 0.070257 * sin(gamma)
        - 0.006758 * cos(2.0 * gamma)
        + 0.000907 * sin(2.0 * gamma)
        - 0.002697 * cos(3.0 * gamma)
        + 0.001480 * sin(3.0 * gamma);

    const double latRad = latDeg * M_PI / 180.0;
    const double zenithRad = 90.833 * M_PI / 180.0; // legkori toréssel egyutt

    double cosHa = (cos(zenithRad) / (cos(latRad) * cos(decl))) - tan(latRad) * tan(decl);
    if (cosHa > 1.0)  cosHa = 1.0;
    if (cosHa < -1.0) cosHa = -1.0;

    // Oraszog fokban (naplemente = pozitiv)
    const double haDeg = acos(cosHa) * 180.0 / M_PI;

    // Naplemente UTC percben
    const double sunsetUtcMin = 720.0 - 4.0 * (lonDeg - haDeg) - eqTime;

    int localMin = (int)lround(sunsetUtcMin) + utcOffsetMin;
    while (localMin < 0)     localMin += 1440;
    while (localMin >= 1440) localMin -= 1440;
    return localMin;
}
