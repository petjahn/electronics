// =============================================================================
// Gyorsstiftes tengelykapcsolo + 6 magneses Hall enkoder tarcsa (Node B)
// Bambu Lab X1C / FDM-re optimalizalva: 100% TAMASZMENTES!
// =============================================================================
// Biztonsagi elv 10-25 Nm nyomateknal:
//   - A forgatonyomatekot NE muanyag fogadja kozvetlenul!
//   - USE_METAL_INSERT = true eseten a 3D nyomtatott enkoder-tarcsa korulvesz
//     egy fem huvelyt / olcso dugokulcsfejet, es egy atmeno 5 mm-es acel
//     gyorsstift (R-csapszeg) zarja ossze a motor es a napernyo tengelyet.
//   - Az enkoder tarcsa alatt 45 fokos kupos letorest kapott, belul pedig
//     45 fokos atmenetet a ket tengelymeret kozott -> 0 tamasz!
// =============================================================================

include <params.scad>

// Valaszthato elemek: "assembly", "encoder_coupler", "hall_pickup"
render_part = "assembly";

HUB_OD = max(METAL_INSERT_OD + 12, 34);
WHEEL_THICK = MAGNET_DIA + 4.0;
BEVEL_H = (ENCODER_WHEEL_OD - HUB_OD) / 2.0;        // 45 fokos kulso letorese a tarcsanak
HUB_LEN = max(METAL_INSERT_LEN + 20, WHEEL_THICK + BEVEL_H + 25);

module shaft_cutout(h = 60) {
    if (SHAFT_PROFILE == "hex") {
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

// 1. Kuplung haz + integralt 6 magneses enkoder tarcsa (allo helyzetben 0 tamasz!)
module encoder_coupler() {
    wheel_z_bot = HUB_LEN - WHEEL_THICK - 11.0;     // Tarcsa a gyorsstift felett, a hernyocsavar alatt
    lower_d = USE_METAL_INSERT ? (METAL_INSERT_OD + PRESS_TOL) : (SHAFT_AF + TOL);
    inner_cone_h = max((lower_d - MOTOR_SHAFT_DIA) / 2.0, 2.0);

    difference() {
        union() {
            // Fo tengelykapcsolo agy (z = 0..HUB_LEN)
            cylinder(d = HUB_OD, h = HUB_LEN);

            // 45 fokos tamaszmentes kupos atmenet a tarcsa alatt
            translate([0, 0, wheel_z_bot - BEVEL_H])
                cylinder(d1 = HUB_OD, d2 = ENCODER_WHEEL_OD, h = BEVEL_H + 0.05);

            // Enkoder magnes-tarcsa
            translate([0, 0, wheel_z_bot])
                cylinder(d = ENCODER_WHEEL_OD, h = WHEEL_THICK);
        }

        // Napernyo tengely oldala (also resz, z = 0..METAL_INSERT_LEN)
        if (USE_METAL_INSERT) {
            translate([0, 0, -0.5])
                cylinder(d = METAL_INSERT_OD + PRESS_TOL, h = METAL_INSERT_LEN + 0.5);
            // 45 fokos belso kupos atmenet a kisebb motor-tengely fele (0 tamasz!)
            translate([0, 0, METAL_INSERT_LEN - 0.05])
                cylinder(d1 = METAL_INSERT_OD + PRESS_TOL, d2 = MOTOR_SHAFT_DIA + TOL, h = inner_cone_h);
        } else {
            translate([0, 0, METAL_INSERT_LEN/2 - 0.5])
                shaft_cutout(METAL_INSERT_LEN + 1.0);
        }

        // Motor tengely oldala (felso resz)
        translate([0, 0, HUB_LEN/2 + METAL_INSERT_LEN/2])
            motor_d_shaft(HUB_LEN);

        // Gyorsan kihuzhato atmeno acel csapszeg furata (also fel, a 45 fokos kup alatt)
        translate([0, 0, 8.0])
            rotate([90, 0, 0])
                cylinder(d = QUICK_PIN_DIA + TOL, h = HUB_OD + 20, center = true);

        // Motor oldali M5 hernyocsavar / stift furat (2 db 90 fokra, a tarcsa felett)
        for (a = [0, 90]) {
            translate([0, 0, HUB_LEN - 5.5])
                rotate([90, 0, a])
                    cylinder(d = 4.5, h = HUB_OD + 10, center = true);
        }

        // 6 db neodimium magnes feszek a tarcsa palastjan (radialis iranyban)
        for (i = [0 : ENCODER_MAGNET_COUNT - 1]) {
            ang = i * (360 / ENCODER_MAGNET_COUNT);
            rotate([0, 0, ang])
                translate([ENCODER_WHEEL_OD/2 - MAGNET_THICK/2 + 0.4, 0, wheel_z_bot + WHEEL_THICK/2])
                    rotate([0, 90, 0])
                        cylinder(d = MAGNET_DIA + PRESS_TOL, h = MAGNET_THICK + 1.0, center = true);
        }
    }
}

// 2. A3144 Hall enkoder szenzor-tarto konzol (szeles talpan fekve nyomtatva -> 0 tamasz!)
module hall_pickup() {
    sensor_r = ENCODER_WHEEL_OD/2 + 2.5;
    difference() {
        union() {
            // Rogzitotalp (x = [sensor_r+10 .. sensor_r+18])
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

        // M4 csavarhelyek hosszu allithato horonnyal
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

// --- Render valaszto (MINDEN elem pontosan z = 0-n fekszik, 0 tamasz!) ---
if (render_part == "encoder_coupler") {
    encoder_coupler();
} else if (render_part == "hall_pickup") {
    // Szeles rogzitotalp fekszik z = 0-n, szenzorkar felfele no -> 0 tamasz!
    sensor_r = ENCODER_WHEEL_OD/2 + 2.5;
    translate([0, 0, sensor_r + 18])
        rotate([0, 90, 0])
            hall_pickup();
} else {
    color("DarkOrange") encoder_coupler();
    color("DimGray") translate([0, 0, HUB_LEN - WHEEL_THICK/2 - 11.0]) hall_pickup();
}
