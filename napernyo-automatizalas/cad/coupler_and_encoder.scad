// =============================================================================
// Gyorsstiftes tengelykapcsolo + 6 magneses Hall enkoder tarcsa (Node B)
// =============================================================================
// Biztonsagi elv 10-25 Nm nyomateknal:
//   - A forgatonyomatekot NE muanyag fogadja kozvetlenul!
//   - USE_METAL_INSERT = true eseten a 3D nyomtatott enkoder-tarcsa korulvesz
//     egy fem huvelyt / olcso dugokulcsfejet, es egy atmeno 5 mm-es acel
//     gyorsstift (R-csapszeg) zarja ossze a motor es a napernyo tengelyet.
//   - A 6 db peremre sullyesztett neodimium magnes (60 fokonkent) az A3144
//     Hall szenzorral pontos poziciot es elakadas-figyelest ad.
// =============================================================================

include <params.scad>

// Valaszthato elemek: "assembly", "encoder_coupler", "hall_pickup"
render_part = "assembly";

HUB_LEN = max(METAL_INSERT_LEN + 14, 38);
HUB_OD = max(METAL_INSERT_OD + 12, 34);
WHEEL_THICK = MAGNET_DIA + 4.0;

module shaft_cutout(h = 60) {
    if (SHAFT_PROFILE == "hex") {
        // Laptavolsagbol korulirt kor atmero: d = AF / cos(30)
        cylinder(d = (SHAFT_AF + TOL) / cos(30), h = h, center = true, $fn = 6);
    } else if (SHAFT_PROFILE == "square") {
        cube([SHAFT_AF + TOL, SHAFT_AF + TOL, h], center = true);
    } else {
        cylinder(d = SHAFT_AF + TOL, h = h, center = true);
    }
}

module motor_d_shaft(h = 40) {
    intersection() {
        cylinder(d = MOTOR_SHAFT_DIA + TOL, h = h, center = true);
        translate([0, -(MOTOR_SHAFT_DIA - MOTOR_SHAFT_FLAT)/2, 0])
            cube([MOTOR_SHAFT_DIA + 2, MOTOR_SHAFT_FLAT + TOL, h], center = true);
    }
}

// 1. Kuplung haz + integralt 6 magneses enkoder tarcsa
module encoder_coupler() {
    difference() {
        union() {
            // Fo tengelykapcsolo agy
            cylinder(d = HUB_OD, h = HUB_LEN, center = true);

            // Enkoder magnes-tarcsa a kozepen
            cylinder(d = ENCODER_WHEEL_OD, h = WHEEL_THICK, center = true);
        }

        // Napernyo tengely oldala (also fel)
        if (USE_METAL_INSERT) {
            translate([0, 0, -HUB_LEN/4 - 2])
                cylinder(d = METAL_INSERT_OD + PRESS_TOL, h = METAL_INSERT_LEN, center = true);
        } else {
            translate([0, 0, -HUB_LEN/4 - 2])
                shaft_cutout(HUB_LEN/2 + 6);
        }

        // Motor tengely oldala (felso fel)
        translate([0, 0, HUB_LEN/4 + 2])
            motor_d_shaft(HUB_LEN/2 + 6);

        // Gyorsan kihuzhato atmeno acel csapszeg furata (napernyo tengely oldalon)
        translate([0, 0, -HUB_LEN/2 + 8])
            rotate([90, 0, 0])
                cylinder(d = QUICK_PIN_DIA + TOL, h = HUB_OD + 20, center = true);

        // Motor oldali M5 hernyocsavar / stift furat (2 db 90 fokra)
        for (a = [0, 90]) {
            translate([0, 0, HUB_LEN/2 - 7])
                rotate([90, 0, a])
                    cylinder(d = 4.5, h = HUB_OD + 10, center = true);
        }

        // 6 db neodimium magnes feszek a tarcsa palastjan (radialis iranyban!)
        for (i = [0 : ENCODER_MAGNET_COUNT - 1]) {
            ang = i * (360 / ENCODER_MAGNET_COUNT);
            rotate([0, 0, ang])
                translate([ENCODER_WHEEL_OD/2 - MAGNET_THICK/2 + 0.4, 0, 0])
                    rotate([0, 90, 0])
                        cylinder(d = MAGNET_DIA + PRESS_TOL, h = MAGNET_THICK + 1.0, center = true);
        }
    }
}

// 2. A3144 Hall enkoder szenzor-tarto konzol (a motorbolcso oldalarol belogva)
//    2 db A3144 hely (ENC_A es opcionális ENC_B kvadraturahoz, 15 fokra eltolva)
module hall_pickup() {
    sensor_r = ENCODER_WHEEL_OD/2 + 2.5;
    difference() {
        union() {
            // Rogzitotalp (2 db M4 furattal a motorbolcso belsore)
            translate([sensor_r + 14, 0, 0])
                cube([8, 34, 14], center = true);
            // Kar a tarcsa fele
            translate([sensor_r + 6, 0, 0])
                cube([16, 22, 10], center = true);
        }

        // 2 db A3144 szenzorfeszek (szilikonnal/epoxival beragaszthato)
        for (dy = [-5.5, 5.5]) {
            translate([sensor_r + 1.5, dy, 0])
                cube([HALL_T + 0.6, HALL_W + 0.6, 12], center = true);
        }

        // M4 csavarhelyek hosszu allithato horonnyal (tavolsag finomhangolashoz)
        for (dy = [-11, 11]) {
            hull() {
                translate([sensor_r + 14, dy, -2])
                    rotate([0, 90, 0]) cylinder(d = 4.3, h = 14, center = true);
                translate([sensor_r + 14, dy, 2])
                    rotate([0, 90, 0]) cylinder(d = 4.3, h = 14, center = true);
            }
        }
    }
}

// --- Render valaszto ---
if (render_part == "encoder_coupler") {
    encoder_coupler();
} else if (render_part == "hall_pickup") {
    rotate([0, 90, 0]) hall_pickup();
} else {
    color("DarkOrange") encoder_coupler();
    color("DimGray") hall_pickup();
}
