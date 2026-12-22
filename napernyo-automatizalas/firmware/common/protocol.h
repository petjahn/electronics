#pragma once
#include <stdint.h>

// =============================================================================
// Kozos UDP kommunikacios protokoll (Node A szelmero -> Node B napernyo)
// =============================================================================
// Csomag formatum (UTF-8 JSON, UDP port 4210):
// {
//   "tok": "napernyo2026",
//   "seq": 142,
//   "avg": 12.4,
//   "gust": 18.7,
//   "hz": 3.0,
//   "rssi": -62,
//   "up": 3600
// }
// =============================================================================

static constexpr uint16_t WIND_UDP_PORT = 4210;
static constexpr uint32_t WIND_TX_INTERVAL_MS = 2000;   // Normal eletjel periodus (2 mp)
static constexpr float    WIND_FAST_TX_GUST_KMH = 22.0f; // E felett 1 mp-enkent kuld azonnali riasztast
